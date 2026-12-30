
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  LayoutDashboard,
  Shirt,
  Scissors,
  CalendarDays,
  Settings,
  Plus,
  Pencil,
  Trash2,
  ArrowLeft,
  Clock,
  X,
  ImagePlus,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type Service = {
  id: number;
  name: string;
  description: string;
  price: number;
  duration: number;
};

type Photo = {
  id: number;
  title: string;
  image_url: string;
  storage_path: string;
};

const money = (value: number) =>
  "Gs. " + value.toLocaleString("es-PY");

export default function BarberAdmin() {
  const supabase = createClient();

  const [services, setServices] = useState<Service[]>([]);
  const [gallery, setGallery] = useState<Photo[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [duration, setDuration] = useState("");

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setLoading(true);

    const [servicesResult, galleryResult] = await Promise.all([
      supabase
        .from("barber_services")
        .select("*")
        .order("id", { ascending: true }),

      supabase
        .from("barber_gallery")
        .select("*")
        .order("id", { ascending: true }),
    ]);

    if (servicesResult.error) {
      alert("Error cargando servicios: " + servicesResult.error.message);
    } else {
      setServices(servicesResult.data ?? []);
    }

    if (galleryResult.error) {
      alert("Error cargando galería: " + galleryResult.error.message);
    } else {
      setGallery(galleryResult.data ?? []);
    }

    setLoading(false);
  }

  function resetForm() {
    setName("");
    setDescription("");
    setPrice("");
    setDuration("");
    setEditingId(null);
    setShowForm(false);
  }

  function editService(service: Service) {
    setEditingId(service.id);
    setName(service.name);
    setDescription(service.description);
    setPrice(String(service.price));
    setDuration(String(service.duration));
    setShowForm(true);
  }

  async function saveService() {
    if (!name.trim() || !description.trim() || !price || !duration) {
      alert("Completá todos los campos.");
      return;
    }

    const parsedPrice = Number(price);
    const parsedDuration = Number(duration);

    if (
      !Number.isFinite(parsedPrice) ||
      !Number.isFinite(parsedDuration) ||
      parsedPrice <= 0 ||
      parsedDuration <= 0
    ) {
      alert("Ingresá un precio y una duración válidos.");
      return;
    }

    setSaving(true);

    const service = {
      name: name.trim(),
      description: description.trim(),
      price: parsedPrice,
      duration: parsedDuration,
    };

    const result =
      editingId !== null
        ? await supabase
            .from("barber_services")
            .update(service)
            .eq("id", editingId)
        : await supabase
            .from("barber_services")
            .insert(service);

    setSaving(false);

    if (result.error) {
      alert("No se pudo guardar: " + result.error.message);
      return;
    }

    resetForm();
    await loadData();
  }

  async function deleteService(id: number) {
    if (!window.confirm("¿Eliminar este servicio?")) return;

    const { error } = await supabase
      .from("barber_services")
      .delete()
      .eq("id", id);

    if (error) {
      alert("No se pudo eliminar: " + error.message);
      return;
    }

    await loadData();
  }

  async function handlePhotos(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Seleccioná un archivo de imagen.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert("La imagen no puede superar los 5 MB.");
      return;
    }

    if (gallery.length >= 3) {
      alert("La galería ya tiene tres fotografías.");
      return;
    }

    setUploading(true);

    const extension = file.name.split(".").pop() || "jpg";
    const path = `${Date.now()}-${Math.random()
      .toString(36)
      .slice(2)}.${extension}`;

    const { error: uploadError } = await supabase.storage
      .from("barber")
      .upload(path, file, {
        cacheControl: "3600",
        upsert: false,
      });

    if (uploadError) {
      setUploading(false);
      alert("Error subiendo la imagen: " + uploadError.message);
      return;
    }

    const { data: publicData } = supabase.storage
      .from("barber")
      .getPublicUrl(path);

    const { error: insertError } = await supabase
      .from("barber_gallery")
      .insert({
        title: "BARBER / WORK",
        image_url: publicData.publicUrl,
        storage_path: path,
      });

    if (insertError) {
      await supabase.storage.from("barber").remove([path]);
      setUploading(false);
      alert("Error guardando la fotografía: " + insertError.message);
      return;
    }

    setUploading(false);
    await loadData();
  }

  async function removePhoto(photo: Photo) {
    if (!window.confirm("¿Eliminar esta fotografía?")) return;

    const { error } = await supabase
      .from("barber_gallery")
      .delete()
      .eq("id", photo.id);

    if (error) {
      alert("No se pudo eliminar: " + error.message);
      return;
    }

    const { error: storageError } = await supabase.storage
      .from("barber")
      .remove([photo.storage_path]);

    if (storageError) {
      alert("La foto se quitó de la galería, pero no del almacenamiento: " + storageError.message);
    }

    await loadData();
  }

  return (
    <main className="min-h-screen bg-[#10110e] text-white md:flex">
      <aside className="w-64 shrink-0 border-r border-white/10 bg-[#151612] p-6">
        <Link
          href="/admin/dashboard"
          className="mb-12 block text-3xl font-bold tracking-[0.18em]"
        >
          FLE<span className="text-[#a9ef35]">XX</span>
        </Link>

        <p className="mb-5 text-[10px] tracking-[0.3em] text-gray-500">
          WORKSPACE
        </p>

        <nav className="space-y-2">
          <Link
            href="/admin/dashboard"
            className="flex items-center gap-3 rounded-xl p-3 text-sm text-gray-400 hover:bg-white/5"
          >
            <LayoutDashboard size={19} />
            Dashboard
          </Link>

          <Link
            href="/admin/clothing"
            className="flex items-center gap-3 rounded-xl p-3 text-sm text-gray-400 hover:bg-white/5"
          >
            <Shirt size={19} />
            Clothing
          </Link>

          <Link
            href="/admin/barber"
            className="flex items-center gap-3 rounded-xl bg-[#a9ef35] p-3 text-sm font-bold text-black"
          >
            <Scissors size={19} />
            Barber
          </Link>

          <Link
            href="/admin/reservations"
            className="flex items-center gap-3 rounded-xl p-3 text-sm text-gray-400 hover:bg-white/5"
          >
            <CalendarDays size={19} />
            Reservas
          </Link>

          <Link
            href="/admin/settings"
            className="flex items-center gap-3 rounded-xl p-3 text-sm text-gray-400 hover:bg-white/5"
          >
            <Settings size={19} />
            Configuración
          </Link>
        </nav>
      </aside>

      <section className="min-w-0 flex-1 p-6 md:p-10">
        <header className="mb-10 flex flex-wrap items-center justify-between gap-5">
          <div>
            <Link
              href="/admin/dashboard"
              className="mb-5 flex items-center gap-2 text-xs text-gray-500 hover:text-[#a9ef35]"
            >
              <ArrowLeft size={15} />
              VOLVER AL DASHBOARD
            </Link>

            <p className="mb-3 text-[10px] tracking-[0.3em] text-[#a9ef35]">
              BARBER MANAGEMENT
            </p>

            <h1 className="text-4xl font-semibold">Barber</h1>

            <p className="mt-2 text-sm text-gray-500">
              Administrá los servicios y la galería de FLEXX.
            </p>
          </div>

          <button
            onClick={() => {
              resetForm();
              setShowForm(true);
            }}
            className="flex items-center gap-2 rounded-xl bg-[#a9ef35] px-5 py-4 text-xs font-bold text-black hover:bg-white"
          >
            <Plus size={18} />
            NUEVO SERVICIO
          </button>
        </header>

        {loading ? (
          <p className="py-10 text-sm text-gray-400">
            Cargando información...
          </p>
        ) : (
          <>
            <div className="mb-8 grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-white/10 bg-[#191a16] p-6">
                <Scissors className="mb-5 text-[#a9ef35]" size={22} />
                <p className="text-3xl font-semibold">{services.length}</p>
                <p className="mt-2 text-xs text-gray-500">
                  Servicios registrados
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-[#191a16] p-6">
                <Clock className="mb-5 text-[#a9ef35]" size={22} />
                <p className="text-3xl font-semibold">
                  {services.reduce(
                    (total, item) => total + item.duration,
                    0
                  )}
                </p>
                <p className="mt-2 text-xs text-gray-500">
                  Minutos de duración acumulada
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-[#191a16] p-6">
                <ImagePlus className="mb-5 text-[#a9ef35]" size={22} />
                <p className="text-3xl font-semibold">{gallery.length}/3</p>
                <p className="mt-2 text-xs text-gray-500">
                  Fotos en la galería
                </p>
              </div>
            </div>

            <div className="mb-10 rounded-2xl border border-white/10 bg-[#191a16] p-6">
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <p className="mb-2 text-[10px] tracking-[0.3em] text-[#a9ef35]">
                    SERVICE MANAGEMENT
                  </p>
                  <h2 className="text-xl font-semibold">
                    Servicios de barbería
                  </h2>
                </div>
                <Scissors className="text-gray-500" size={22} />
              </div>

              <div className="space-y-3">
                {services.map((service) => (
                  <div
                    key={service.id}
                    className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-white/10 bg-[#11120f] p-5"
                  >
                    <div className="min-w-0 flex-1">
                      <h3 className="font-semibold">{service.name}</h3>
                      <p className="mt-2 text-xs text-gray-500">
                        {service.description}
                      </p>
                      <p className="mt-2 text-xs text-gray-500">
                        {service.duration} minutos
                      </p>
                    </div>

                    <div className="text-right">
                      <p className="text-lg">{money(service.price)}</p>
                      <p className="mt-1 text-[10px] text-gray-500">
                        Precio normal
                      </p>
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={() => editService(service)}
                        className="rounded-lg border border-white/10 p-3 text-gray-300 hover:border-[#a9ef35]"
                        aria-label={`Editar ${service.name}`}
                      >
                        <Pencil size={16} />
                      </button>

                      <button
                        onClick={() => deleteService(service.id)}
                        className="rounded-lg border border-white/10 p-3 text-red-400 hover:bg-red-400/10"
                        aria-label={`Eliminar ${service.name}`}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                ))}

                {services.length === 0 && (
                  <p className="py-6 text-center text-sm text-gray-500">
                    Todavía no hay servicios registrados.
                  </p>
                )}
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#191a16] p-6">
              <div className="mb-6">
                <p className="mb-2 text-[10px] tracking-[0.3em] text-[#a9ef35]">
                  VISUAL CONTENT
                </p>
                <h2 className="text-xl font-semibold">
                  Galería de barbería
                </h2>
                <p className="mt-2 text-xs text-gray-500">
                  Administrá las tres fotografías de FLEXX.
                </p>
              </div>

              <label
                className={`mb-6 flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-white/20 bg-[#11120f] p-8 ${
                  gallery.length >= 3 || uploading
                    ? "cursor-not-allowed opacity-50"
                    : "cursor-pointer hover:border-[#a9ef35]"
                }`}
              >
                <ImagePlus size={28} className="text-[#a9ef35]" />

                <span className="text-sm text-gray-300">
                  {uploading ? "Subiendo fotografía..." : "Subir fotografía"}
                </span>

                <span className="text-[10px] text-gray-600">
                  PNG, JPG o WEBP · Máximo 5 MB
                </span>

                <input
                  type="file"
                  accept="image/*"
                  disabled={gallery.length >= 3 || uploading}
                  onChange={handlePhotos}
                  className="hidden"
                />
              </label>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
                {gallery.map((photo) => (
                  <div
                    key={photo.id}
                    className="relative overflow-hidden rounded-xl border border-white/10"
                  >
                    <img
                      src={photo.image_url}
                      alt={photo.title}
                      className="h-48 w-full object-cover"
                    />

                    <button
                      onClick={() => removePhoto(photo)}
                      className="absolute right-2 top-2 rounded-lg bg-black/70 p-2 text-white hover:bg-red-500"
                      aria-label="Eliminar fotografía"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>

              {gallery.length === 0 && (
                <p className="py-6 text-center text-sm text-gray-500">
                  Todavía no agregaste fotografías.
                </p>
              )}
            </div>
          </>
        )}
      </section>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/80 p-4">
          <div className="my-8 w-full max-w-lg rounded-2xl border border-white/10 bg-[#191a16] p-6 md:p-8">
            <div className="mb-7 flex items-center justify-between">
              <div>
                <p className="mb-2 text-[10px] tracking-[0.3em] text-[#a9ef35]">
                  SERVICE MANAGEMENT
                </p>
                <h2 className="text-2xl font-semibold">
                  {editingId !== null ? "Editar servicio" : "Nuevo servicio"}
                </h2>
              </div>

              <button
                onClick={resetForm}
                className="rounded-lg border border-white/10 p-2 text-gray-400 hover:text-white"
                aria-label="Cerrar formulario"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-5">
              <div>
                <label className="mb-2 block text-xs text-gray-400">
                  Nombre del servicio
                </label>
                <input
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Ej. Corte clásico"
                  className="w-full rounded-xl border border-white/10 bg-[#11120f] p-4 text-sm outline-none focus:border-[#a9ef35]"
                />
              </div>

              <div>
                <label className="mb-2 block text-xs text-gray-400">
                  Descripción
                </label>
                <textarea
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  placeholder="Descripción del servicio..."
                  rows={3}
                  className="w-full resize-none rounded-xl border border-white/10 bg-[#11120f] p-4 text-sm outline-none focus:border-[#a9ef35]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-2 block text-xs text-gray-400">
                    Precio (Gs.)
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={price}
                    onChange={(event) => setPrice(event.target.value)}
                    placeholder="55000"
                    className="w-full rounded-xl border border-white/10 bg-[#11120f] p-4 text-sm outline-none focus:border-[#a9ef35]"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-xs text-gray-400">
                    Duración (minutos)
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={duration}
                    onChange={(event) => setDuration(event.target.value)}
                    placeholder="40"
                    className="w-full rounded-xl border border-white/10 bg-[#11120f] p-4 text-sm outline-none focus:border-[#a9ef35]"
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-3">
                <button
                  onClick={resetForm}
                  className="flex-1 rounded-xl border border-white/10 p-4 text-xs text-gray-400 hover:text-white"
                >
                  CANCELAR
                </button>

                <button
                  onClick={saveService}
                  disabled={saving}
                  className="flex-1 rounded-xl bg-[#a9ef35] p-4 text-xs font-bold text-black hover:bg-white disabled:opacity-50"
                >
                  {saving ? "GUARDANDO..." : "GUARDAR SERVICIO"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
