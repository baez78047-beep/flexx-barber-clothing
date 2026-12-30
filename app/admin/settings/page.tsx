
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  LayoutDashboard,
  Shirt,
  Scissors,
  CalendarDays,
  Settings,
  Save,
  Store,
  Phone,
  MapPin,
  Camera,
  Clock,

} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type SettingsFields = {
  business_name: string;
  business_description: string;
  whatsapp: string;
  instagram: string;
  address: string;
  business_hours: string;
};

const initialSettings: SettingsFields = {
  business_name: "FLEXX — Barber & Clothing",
  business_description: "Wear your identity. Barber & Clothing.",
  whatsapp: "0994719444",
  instagram: "@flexx",
  address: "Paraguay",
  business_hours:
    "Lunes: 08:00 - 19:00\nMartes: 08:00 - 19:00\nMiércoles: 08:00 - 19:00\nJueves: 08:00 - 19:00\nViernes: 08:00 - 19:00\nSábado: 08:00 - 17:00\nDomingo: Cerrado",
};

export default function SettingsPage() {
  const supabase = createClient();

  const [settings, setSettings] =
    useState<SettingsFields>(initialSettings);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function loadSettings() {
      const { data, error } = await supabase
        .from("site_content")
        .select("id, content");

      if (error) {
        setMessage("Error al cargar: " + error.message);
        setLoading(false);
        return;
      }

      const updated = { ...initialSettings };

      for (const item of data ?? []) {
        if (item.id in updated) {
          updated[item.id as keyof SettingsFields] = item.content;
        }
      }

      setSettings(updated);
      setLoading(false);
    }

    loadSettings();
  }, []);

  function updateField(field: keyof SettingsFields, value: string) {
    setSettings((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  async function saveSettings() {
    setSaving(true);
    setMessage("");

    const rows = Object.entries(settings).map(([id, value]) => ({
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
      setMessage("¡Configuración guardada correctamente!");
    }

    setSaving(false);
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f4f2ec] text-[#171713]">
        Cargando configuración...
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f4f2ec] text-[#171713] md:flex">
      {/* SIDEBAR */}
      <aside className="w-full bg-[#171713] p-6 text-white md:min-h-screen md:w-64">
        <h1 className="text-3xl font-bold tracking-widest">FLEXX</h1>

        <p className="mt-1 text-xs tracking-[0.3em] text-[#a9ef35]">
          ADMIN PANEL
        </p>

        <nav className="mt-10 space-y-2 text-sm">
          <Link
            href="/admin/dashboard"
            className="flex items-center gap-3 rounded-xl p-3 hover:bg-white/10"
          >
            <LayoutDashboard size={18} /> Dashboard
          </Link>

          <Link
            href="/admin/clothing"
            className="flex items-center gap-3 rounded-xl p-3 hover:bg-white/10"
          >
            <Shirt size={18} /> Clothing
          </Link>

          <Link
            href="/admin/barber"
            className="flex items-center gap-3 rounded-xl p-3 hover:bg-white/10"
          >
            <Scissors size={18} /> Barber
          </Link>

          <Link
            href="/admin/reservations"
            className="flex items-center gap-3 rounded-xl p-3 hover:bg-white/10"
          >
            <CalendarDays size={18} /> Reservas
          </Link>

          <Link
            href="/admin/settings"
            className="flex items-center gap-3 rounded-xl bg-[#a9ef35] p-3 font-semibold text-black"
          >
            <Settings size={18} /> Configuración
          </Link>
        </nav>
      </aside>

      {/* MAIN CONTENT */}
      <section className="flex-1 p-5 md:p-10">
        <div>
          <p className="text-xs tracking-[0.25em] text-gray-500">
            ADMINISTRACIÓN
          </p>

          <h2 className="mt-2 text-4xl font-semibold">
            Configuración
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            Administrá toda la información pública de tu negocio.
          </p>
        </div>

        <div className="mt-8 max-w-3xl space-y-6">

          {/* BUSINESS INFORMATION */}
          <div className="rounded-2xl border border-black/5 bg-white p-6">
            <div className="mb-6 flex items-center gap-3">
              <Store size={21} />
              <h3 className="text-xl font-semibold">
                Información del negocio
              </h3>
            </div>

            <label className="mb-2 block text-sm font-medium">
              Nombre del negocio
            </label>

            <input
              value={settings.business_name}
              onChange={(e) =>
                updateField("business_name", e.target.value)
              }
              placeholder="Ejemplo: BLEZZ Barbería"
              className="mb-5 w-full rounded-xl border border-gray-200 p-3 text-sm outline-none focus:border-black"
            />

            <label className="mb-2 block text-sm font-medium">
              Descripción
            </label>

            <textarea
              value={settings.business_description}
              onChange={(e) =>
                updateField("business_description", e.target.value)
              }
              rows={3}
              className="w-full rounded-xl border border-gray-200 p-3 text-sm outline-none focus:border-black"
            />
          </div>

          {/* CONTACT */}
          <div className="rounded-2xl border border-black/5 bg-white p-6">
            <div className="mb-6 flex items-center gap-3">
              <Phone size={21} />
              <h3 className="text-xl font-semibold">
                Contacto
              </h3>
            </div>

            <label className="mb-2 block text-sm font-medium">
              WhatsApp
            </label>

            <input
              value={settings.whatsapp}
              onChange={(e) =>
                updateField("whatsapp", e.target.value)
              }
              placeholder="0994719444"
              className="mb-5 w-full rounded-xl border border-gray-200 p-3 text-sm outline-none focus:border-black"
            />

            <label className="mb-2 flex items-center gap-2 text-sm font-medium">
              <Camera size={17} />
              Instagram
            </label>

            <input
              value={settings.instagram}
              onChange={(e) =>
                updateField("instagram", e.target.value)
              }
              placeholder="@nombre_del_negocio"
              className="w-full rounded-xl border border-gray-200 p-3 text-sm outline-none focus:border-black"
            />

            <p className="mt-2 text-xs text-gray-400">
              Escribí el usuario de Instagram, con o sin @.
            </p>
          </div>

          {/* LOCATION */}
          <div className="rounded-2xl border border-black/5 bg-white p-6">
            <div className="mb-6 flex items-center gap-3">
              <MapPin size={21} />
              <h3 className="text-xl font-semibold">
                Ubicación
              </h3>
            </div>

            <label className="mb-2 block text-sm font-medium">
              Dirección del negocio
            </label>

            <input
              value={settings.address}
              onChange={(e) =>
                updateField("address", e.target.value)
              }
              placeholder="Ejemplo: Avenida Cacique Lambaré, Paraguay"
              className="w-full rounded-xl border border-gray-200 p-3 text-sm outline-none focus:border-black"
            />

            <p className="mt-2 text-xs text-gray-400">
              Esta dirección se utilizará para mostrar el mapa en la web pública.
            </p>
          </div>

          {/* BUSINESS HOURS */}
          <div className="rounded-2xl border border-black/5 bg-white p-6">
            <div className="mb-6 flex items-center gap-3">
              <Clock size={21} />
              <h3 className="text-xl font-semibold">
                Horarios de atención
              </h3>
            </div>

            <p className="mb-4 text-sm text-gray-500">
              Escribí los horarios que querés mostrar en tu página pública.
              Podés indicar los días cerrados.
            </p>

            <textarea
              value={settings.business_hours}
              onChange={(e) =>
                updateField("business_hours", e.target.value)
              }
              rows={9}
              placeholder={
                "Lunes: 08:00 - 19:00\nMartes: 08:00 - 19:00\nMiércoles: 08:00 - 19:00\nJueves: 08:00 - 19:00\nViernes: 08:00 - 19:00\nSábado: 08:00 - 17:00\nDomingo: Cerrado"
              }
              className="w-full rounded-xl border border-gray-200 p-4 text-sm leading-7 outline-none focus:border-black"
            />

            <p className="mt-3 text-xs text-gray-400">
              Consejo: escribí cada día en una línea diferente para que se vea ordenado.
            </p>
          </div>

          {/* SAVE */}
          <div>
            <button
              onClick={saveSettings}
              disabled={saving}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-[#171713] px-7 py-4 text-sm font-semibold text-white transition hover:bg-[#333] disabled:opacity-60 md:w-auto"
            >
              <Save size={18} />
              {saving ? "GUARDANDO..." : "GUARDAR CONFIGURACIÓN"}
            </button>

            {message && (
              <p className="mt-4 text-sm text-gray-600">
                {message}
              </p>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
