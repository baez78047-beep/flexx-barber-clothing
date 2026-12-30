
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  LayoutDashboard,
  Shirt,
  Scissors,
  CalendarDays,
  Settings,
  Search,
  Plus,
  X,
  Trash2,
  Check,
  Clock,
  Phone,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type Reservation = {
  id: number;
  client_name: string;
  phone: string;
  service_id: number | null;
  reservation_date: string;
  reservation_time: string;
  status: "Pendiente" | "Confirmada" | "Cancelada";
  service_name?: string;
};

type BarberService = {
  id: number;
  name: string;
  price: number;
};

export default function ReservationsPage() {
  const supabase = createClient();

  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [services, setServices] = useState<BarberService[]>([]);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [client, setClient] = useState("");
  const [phone, setPhone] = useState("");
  const [serviceId, setServiceId] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("09:00");

  async function loadData() {
    setLoading(true);

    const [reservationsResult, servicesResult] = await Promise.all([
      supabase
        .from("reservations")
        .select("*")
        .order("reservation_date", { ascending: false })
        .order("reservation_time", { ascending: true }),

      supabase
        .from("barber_services")
        .select("id, name, price")
        .order("id", { ascending: true }),
    ]);

    if (reservationsResult.error) {
      console.error("Error cargando reservas:", reservationsResult.error);
      alert("No se pudieron cargar las reservas.");
      setLoading(false);
      return;
    }

    if (servicesResult.error) {
      console.error("Error cargando servicios:", servicesResult.error);
    }

    const availableServices = servicesResult.data ?? [];
    setServices(availableServices);

    const mappedReservations = (reservationsResult.data ?? []).map(
      (reservation) => ({
        ...reservation,
        service_name:
          availableServices.find(
            (service) => service.id === reservation.service_id
          )?.name ?? "Servicio no disponible",
      })
    );

    setReservations(mappedReservations);
    setLoading(false);
  }

  useEffect(() => {
    loadData();
  }, []);

  const filtered = reservations.filter((r) =>
    `${r.client_name} ${r.service_name} ${r.phone}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  async function addReservation() {
    if (!client.trim() || !phone.trim() || !date || !serviceId) {
      alert("Completá todos los datos.");
      return;
    }

    setSaving(true);

    const { error } = await supabase.from("reservations").insert({
      client_name: client.trim(),
      phone: phone.trim(),
      service_id: Number(serviceId),
      reservation_date: date,
      reservation_time: time,
      status: "Pendiente",
    });

    setSaving(false);

    if (error) {
      console.error("Error creando reserva:", error);
      alert("No se pudo guardar la reserva.");
      return;
    }

    setClient("");
    setPhone("");
    setDate("");
    setTime("09:00");
    setServiceId("");
    setShowModal(false);

    await loadData();
  }

  async function changeStatus(
    id: number,
    status: Reservation["status"]
  ) {
    const { error } = await supabase
      .from("reservations")
      .update({ status })
      .eq("id", id);

    if (error) {
      console.error("Error actualizando estado:", error);
      alert("No se pudo actualizar el estado.");
      return;
    }

    setReservations((current) =>
      current.map((r) => (r.id === id ? { ...r, status } : r))
    );
  }

  async function deleteReservation(id: number) {
    if (!confirm("¿Seguro que querés eliminar esta reserva?")) return;

    const { error } = await supabase
      .from("reservations")
      .delete()
      .eq("id", id);

    if (error) {
      console.error("Error eliminando reserva:", error);
      alert("No se pudo eliminar la reserva.");
      return;
    }

    setReservations((current) => current.filter((r) => r.id !== id));
  }

  const pending = reservations.filter(
    (r) => r.status === "Pendiente"
  ).length;

  const confirmed = reservations.filter(
    (r) => r.status === "Confirmada"
  ).length;

  const cancelled = reservations.filter(
    (r) => r.status === "Cancelada"
  ).length;

  return (
    <main className="min-h-screen bg-[#f4f2ec] text-[#171713] md:flex">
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
            className="flex items-center gap-3 rounded-xl bg-[#a9ef35] p-3 font-semibold text-black"
          >
            <CalendarDays size={18} /> Reservas
          </Link>

          <Link
            href="/admin/settings"
            className="flex items-center gap-3 rounded-xl p-3 hover:bg-white/10"
          >
            <Settings size={18} /> Configuración
          </Link>
        </nav>
      </aside>

      <section className="flex-1 p-5 md:p-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs tracking-[0.25em] text-gray-500">
              GESTIÓN
            </p>

            <h2 className="mt-2 text-4xl font-semibold">Reservas</h2>

            <p className="mt-2 text-sm text-gray-500">
              Administrá las solicitudes de turnos de Barber.
            </p>
          </div>

          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 rounded-full bg-[#171713] px-5 py-3 text-sm text-white hover:bg-[#333]"
          >
            <Plus size={18} /> Nueva reserva
          </button>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {[
            { label: "Pendientes", value: pending, icon: Clock },
            { label: "Confirmadas", value: confirmed, icon: Check },
            { label: "Canceladas", value: cancelled, icon: X },
          ].map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.label}
                className="rounded-2xl border border-black/5 bg-white p-6"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm text-gray-500">{item.label}</p>
                  <Icon size={19} className="text-gray-400" />
                </div>

                <p className="mt-4 text-4xl font-semibold">
                  {item.value}
                </p>
              </div>
            );
          })}
        </div>

        <div className="mt-8 rounded-2xl border border-black/5 bg-white p-5">
          <div className="relative">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar cliente, teléfono o servicio..."
              className="w-full rounded-xl border border-gray-200 py-3 pl-11 pr-4 text-sm outline-none focus:border-black"
            />
          </div>

          <div className="mt-6 overflow-x-auto">
            <table className="w-full min-w-[700px] text-left text-sm">
              <thead>
                <tr className="border-b text-xs uppercase tracking-wider text-gray-400">
                  <th className="px-3 py-4">Cliente</th>
                  <th className="px-3 py-4">Servicio</th>
                  <th className="px-3 py-4">Fecha y hora</th>
                  <th className="px-3 py-4">Estado</th>
                  <th className="px-3 py-4">Acciones</th>
                </tr>
              </thead>

              <tbody>
                {filtered.map((r) => (
                  <tr key={r.id} className="border-b border-gray-100">
                    <td className="px-3 py-4">
                      <p className="font-semibold">{r.client_name}</p>

                      {r.phone &&
                        r.phone !== "Pendiente de confirmar" && (
                          <p className="mt-1 text-xs text-gray-400">
                            {r.phone}
                          </p>
                        )}
                    </td>

                    <td className="px-3 py-4">{r.service_name}</td>

                    <td className="px-3 py-4">
                      <p>{r.reservation_date}</p>
                      <p className="mt-1 text-xs text-gray-400">
                        {String(r.reservation_time).slice(0, 5)}
                      </p>
                    </td>

                    <td className="px-3 py-4">
                      <select
                        value={r.status}
                        onChange={(e) =>
                          changeStatus(
                            r.id,
                            e.target.value as Reservation["status"]
                          )
                        }
                        className="rounded-lg border border-gray-200 bg-white px-2 py-2 text-xs"
                      >
                        <option value="Pendiente">Pendiente</option>
                        <option value="Confirmada">Confirmada</option>
                        <option value="Cancelada">Cancelada</option>
                      </select>
                    </td>

                    <td className="px-3 py-4">
                      <div className="flex items-center gap-3">
                        {r.phone &&
                          r.phone !== "Pendiente de confirmar" && (
                            <a
                              href={`https://wa.me/595${r.phone
                                .replace(/\D/g, "")
                                .replace(/^0/, "")}`}
                              target="_blank"
                              rel="noreferrer"
                              className="text-green-600 hover:text-green-800"
                              title="Contactar por WhatsApp"
                            >
                              <Phone size={18} />
                            </a>
                          )}

                        <button
                          onClick={() => deleteReservation(r.id)}
                          className="text-red-500 hover:text-red-700"
                          title="Eliminar"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {loading && (
              <p className="py-10 text-center text-sm text-gray-400">
                Cargando reservas...
              </p>
            )}

            {!loading && filtered.length === 0 && (
              <p className="py-10 text-center text-sm text-gray-400">
                No se encontraron reservas.
              </p>
            )}
          </div>
        </div>
      </section>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6">
            <div className="flex items-center justify-between">
              <h3 className="text-2xl font-semibold">Nueva reserva</h3>

              <button onClick={() => setShowModal(false)}>
                <X />
              </button>
            </div>

            <div className="mt-6 space-y-4">
              <input
                value={client}
                onChange={(e) => setClient(e.target.value)}
                placeholder="Nombre del cliente"
                className="w-full rounded-xl border border-gray-200 p-3 text-sm outline-none focus:border-black"
              />

              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Teléfono (ej. 0994719444)"
                className="w-full rounded-xl border border-gray-200 p-3 text-sm outline-none focus:border-black"
              />

              <select
                value={serviceId}
                onChange={(e) => setServiceId(e.target.value)}
                className="w-full rounded-xl border border-gray-200 p-3 text-sm"
              >
                <option value="">Seleccionar servicio</option>

                {services.map((service) => (
                  <option key={service.id} value={service.id}>
                    {service.name}
                  </option>
                ))}
              </select>

              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-xl border border-gray-200 p-3 text-sm"
              />

              <input
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full rounded-xl border border-gray-200 p-3 text-sm"
              />

              <button
                onClick={addReservation}
                disabled={saving}
                className="w-full rounded-xl bg-[#171713] py-3 font-semibold text-white hover:bg-[#333] disabled:opacity-50"
              >
                {saving ? "Guardando..." : "Guardar reserva"}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
