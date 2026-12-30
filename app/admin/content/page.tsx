
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Save,
  FileText,
  ImagePlus,
  Upload,
  X,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type ContentFields = {
  hero_title: string;
  hero_description: string;
  barber_title: string;
  barber_description: string;
  barber_image: string;
  about_title: string;
  about_description: string;
};

const initialContent: ContentFields = {
  hero_title: "WEAR YOUR IDENTITY.",
  hero_description:
    "Clothing and barber culture. Two worlds connected by one identity. Discover the FLEXX experience.",
  barber_title: "MÁS QUE UN CORTE DE PELO.",
  barber_description:
    "Un espacio donde el estilo, la precisión y la identidad se unen. Descubrí la experiencia de la barbería FLEXX.",
  barber_image: "",
  about_title: "STYLE IS PERSONAL.",
  about_description:
    "FLEXX connects clothing and barber culture through one idea: your identity is yours to define. Wear it. Live it. Make it yours.",
};

export default function ContentPage() {
  const supabase = createClient();

  const [content, setContent] = useState<ContentFields>(initialContent);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function loadContent() {
      const { data, error } = await supabase
        .from("site_content")
        .select("id, content");

      if (error) {
        setMessage("Error al cargar el contenido: " + error.message);
        setLoading(false);
        return;
      }

      const updated = { ...initialContent };

      for (const item of data ?? []) {
        if (item.id in updated) {
          updated[item.id as keyof ContentFields] = item.content;
        }
      }

      setContent(updated);
      setLoading(false);
    }

    loadContent();
  }, []);

  function updateField(field: keyof ContentFields, value: string) {
    setContent((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  async function uploadBarberImage(file: File) {
    setMessage("");

    if (!file.type.startsWith("image/")) {
      setMessage("Seleccioná un archivo de imagen válido.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setMessage("La imagen no puede superar los 5 MB.");
      return;
    }

    setUploading(true);

    const safeName = file.name
      .toLowerCase()
      .replace(/[^a-z0-9.-]/g, "-");

    const filePath = `${Date.now()}-${safeName}`;

    const { error } = await supabase.storage
      .from("barber")
      .upload(filePath, file, {
        cacheControl: "3600",
        upsert: false,
      });

    if (error) {
      setMessage("No se pudo subir la imagen: " + error.message);
      setUploading(false);
      return;
    }

    const { data } = supabase.storage
      .from("barber")
      .getPublicUrl(filePath);

    updateField("barber_image", data.publicUrl);
    setMessage("Imagen subida correctamente. Recordá guardar los cambios.");
    setUploading(false);
  }

  async function saveContent() {
    setSaving(true);
    setMessage("");

    const rows = Object.entries(content).map(([id, value]) => ({
      id,
      content: value,
      updated_at: new Date().toISOString(),
    }));

    const { error } = await supabase
      .from("site_content")
      .upsert(rows, { onConflict: "id" });

    if (error) {
      setMessage("No se pudo guardar: " + error.message);
    } else {
      setMessage("¡Contenido guardado correctamente!");
    }

    setSaving(false);
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-[#10110e] text-white flex items-center justify-center">
        Cargando contenido...
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#10110e] text-white p-5 md:p-10">
      <div className="max-w-4xl mx-auto">
        <Link
          href="/admin/dashboard"
          className="inline-flex items-center gap-2 text-sm text-gray-400 hover:text-white mb-8"
        >
          <ArrowLeft size={17} />
          Volver al Dashboard
        </Link>

        <header className="mb-10">
          <div className="flex items-center gap-3 text-[#a9ef35] mb-4">
            <FileText size={23} />
            <span className="text-xs tracking-[0.25em]">
              WEBSITE MANAGEMENT
            </span>
          </div>

          <h1 className="text-4xl font-semibold">
            Contenido web
          </h1>

          <p className="text-gray-400 mt-3">
            Editá los textos y las imágenes de tu página pública.
          </p>
        </header>

        <div className="space-y-7">
          {/* INICIO */}
          <section className="bg-[#191a16] border border-white/10 rounded-2xl p-6 md:p-8">
            <h2 className="text-xl font-semibold mb-6">
              01 — Inicio
            </h2>

            <label className="block text-sm text-gray-400 mb-2">
              Título principal
            </label>
            <input
              value={content.hero_title}
              onChange={(e) =>
                updateField("hero_title", e.target.value)
              }
              className="w-full bg-[#10110e] border border-white/10 rounded-xl p-4 mb-5 outline-none focus:border-[#a9ef35]"
            />

            <label className="block text-sm text-gray-400 mb-2">
              Descripción
            </label>
            <textarea
              rows={3}
              value={content.hero_description}
              onChange={(e) =>
                updateField("hero_description", e.target.value)
              }
              className="w-full bg-[#10110e] border border-white/10 rounded-xl p-4 outline-none focus:border-[#a9ef35]"
            />
          </section>

          {/* BARBER */}
          <section className="bg-[#191a16] border border-white/10 rounded-2xl p-6 md:p-8">
            <h2 className="text-xl font-semibold mb-6">
              02 — Barber
            </h2>

            <label className="block text-sm text-gray-400 mb-2">
              Título
            </label>
            <input
              value={content.barber_title}
              onChange={(e) =>
                updateField("barber_title", e.target.value)
              }
              className="w-full bg-[#10110e] border border-white/10 rounded-xl p-4 mb-5 outline-none focus:border-[#a9ef35]"
            />

            <label className="block text-sm text-gray-400 mb-2">
              Descripción
            </label>
            <textarea
              rows={3}
              value={content.barber_description}
              onChange={(e) =>
                updateField("barber_description", e.target.value)
              }
              className="w-full bg-[#10110e] border border-white/10 rounded-xl p-4 mb-6 outline-none focus:border-[#a9ef35]"
            />

            <label className="block text-sm text-gray-400 mb-3">
              Imagen de Barber
            </label>

            {content.barber_image && (
              <div className="relative mb-4 overflow-hidden rounded-xl border border-white/10">
                <img
                  src={content.barber_image}
                  alt="Imagen actual de Barber"
                  className="h-64 w-full object-cover"
                />

                <button
                  type="button"
                  onClick={() => updateField("barber_image", "")}
                  className="absolute right-3 top-3 flex items-center gap-2 rounded-lg bg-black/70 px-3 py-2 text-xs text-white hover:bg-red-600"
                >
                  <X size={15} />
                  Quitar imagen
                </button>
              </div>
            )}

            <label className="flex cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-white/20 bg-[#10110e] p-8 text-center transition hover:border-[#a9ef35]">
              {uploading ? (
                <>
                  <Upload size={30} className="animate-pulse text-[#a9ef35]" />
                  <span className="text-sm">Subiendo imagen...</span>
                </>
              ) : (
                <>
                  <ImagePlus size={35} className="text-[#a9ef35]" />
                  <span className="text-sm font-medium">
                    Elegir imagen desde mi computadora
                  </span>
                  <span className="text-xs text-gray-500">
                    JPG, PNG o WEBP · Máximo 5 MB
                  </span>
                </>
              )}

              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                disabled={uploading}
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) uploadBarberImage(file);
                  e.currentTarget.value = "";
                }}
              />
            </label>
          </section>

          {/* ABOUT */}
          <section className="bg-[#191a16] border border-white/10 rounded-2xl p-6 md:p-8">
            <h2 className="text-xl font-semibold mb-6">
              03 — About
            </h2>

            <label className="block text-sm text-gray-400 mb-2">
              Título
            </label>
            <input
              value={content.about_title}
              onChange={(e) =>
                updateField("about_title", e.target.value)
              }
              className="w-full bg-[#10110e] border border-white/10 rounded-xl p-4 mb-5 outline-none focus:border-[#a9ef35]"
            />

            <label className="block text-sm text-gray-400 mb-2">
              Descripción
            </label>
            <textarea
              rows={4}
              value={content.about_description}
              onChange={(e) =>
                updateField("about_description", e.target.value)
              }
              className="w-full bg-[#10110e] border border-white/10 rounded-xl p-4 outline-none focus:border-[#a9ef35]"
            />
          </section>
        </div>

        {/* GUARDAR */}
        <div className="mt-8">
          <button
            onClick={saveContent}
            disabled={saving || uploading}
            className="w-full md:w-auto bg-[#a9ef35] text-black font-bold rounded-xl px-8 py-4 flex items-center justify-center gap-3 hover:bg-[#baff52] transition disabled:opacity-60"
          >
            <Save size={19} />
            {saving ? "GUARDANDO..." : "GUARDAR CAMBIOS"}
          </button>

          {message && (
            <p className="mt-4 text-sm text-gray-300">
              {message}
            </p>
          )}
        </div>
      </div>
    </main>
  );
}
