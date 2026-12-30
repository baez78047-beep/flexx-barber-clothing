
"use client";

import Link from "next/link";
import {
  LayoutDashboard,
  Shirt,
  Scissors,
  CalendarDays,
  Settings,
  Package,
  TrendingUp,
  ArrowUpRight,
  Plus,
  ChevronRight,
  Store,
  FileText,
} from "lucide-react";

const sections = [
  { name: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
  { name: "Clothing", href: "/admin/clothing", icon: Shirt },
  { name: "Barber", href: "/admin/barber", icon: Scissors },
  { name: "Reservas", href: "/admin/reservations", icon: CalendarDays },
  { name: "Contenido web", href: "/admin/content", icon: FileText },
  { name: "Configuración", href: "/admin/settings", icon: Settings },
];

export default function Dashboard() {
  return (
    <main className="min-h-screen bg-[#10110e] text-white flex">
      <aside className="w-64 min-h-screen bg-[#151612] border-r border-white/10 p-6 flex flex-col">
        <Link href="/admin/dashboard" className="text-3xl font-bold tracking-[0.18em] mb-12">
          FLE<span className="text-[#a9ef35]">XX</span>
        </Link>

        <p className="text-[10px] text-gray-500 tracking-[0.3em] mb-5">
          WORKSPACE
        </p>

        <nav className="space-y-2">
          {sections.map((item, index) => {
            const Icon = item.icon;

            return (
              <Link
                key={item.name}
                href={item.href}
                className={`flex items-center gap-3 p-3 rounded-xl text-sm transition ${
                  index === 0
                    ? "bg-[#a9ef35] text-black font-bold"
                    : "text-gray-400 hover:bg-white/5 hover:text-white"
                }`}
              >
                <Icon size={19} />
                {item.name}
                {index === 0 && (
                  <ChevronRight size={16} className="ml-auto" />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto border-t border-white/10 pt-6">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-[#a9ef35]/15 flex items-center justify-center">
              <Store size={18} className="text-[#a9ef35]" />
            </div>
            <div>
              <p className="text-sm font-semibold">FLEXX</p>
              <p className="text-[10px] text-gray-500">Administrator</p>
            </div>
          </div>
        </div>
      </aside>

      <section className="flex-1 min-w-0 p-6 md:p-10">
        <header className="flex flex-wrap justify-between items-center gap-5 mb-10">
          <div>
            <p className="text-[10px] tracking-[0.3em] text-[#a9ef35] mb-3">
              BUSINESS OVERVIEW
            </p>
            <h1 className="text-4xl font-semibold">Dashboard</h1>
            <p className="text-sm text-gray-500 mt-2">
              Controlá todo tu negocio desde un solo lugar.
            </p>
          </div>

          <div className="flex items-center gap-3 border border-white/10 bg-[#191a16] rounded-xl px-4 py-3">
            <span className="w-2 h-2 rounded-full bg-[#a9ef35]" />
            <span className="text-xs tracking-wider text-gray-300">
              ADMINISTRADOR
            </span>
          </div>
        </header>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
          {[
            { label: "Productos", value: "04", icon: Package },
            { label: "Servicios", value: "04", icon: Scissors },
            { label: "Reservas", value: "—", icon: CalendarDays },
            { label: "Ventas", value: "—", icon: TrendingUp },
          ].map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.label}
                className="bg-[#191a16] border border-white/10 rounded-2xl p-6 hover:border-[#a9ef35]/30 transition"
              >
                <div className="flex justify-between items-center mb-7">
                  <span className="text-sm text-gray-400">{item.label}</span>
                  <Icon size={20} className="text-[#a9ef35]" />
                </div>
                <p className="text-3xl font-semibold">{item.value}</p>
                <p className="text-[11px] text-gray-600 mt-2">
                  Datos de ejemplo
                </p>
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
          <div className="xl:col-span-2 bg-[#191a16] border border-white/10 rounded-2xl p-7">
            <p className="text-[10px] tracking-[0.3em] text-[#a9ef35] mb-3">
              MANAGEMENT
            </p>
            <h2 className="text-2xl font-semibold mb-7">
              Administrar negocio
            </h2>

            <div className="grid sm:grid-cols-2 gap-4">
              <Link
                href="/admin/clothing"
                className="group bg-[#11120f] border border-white/10 rounded-xl p-6 hover:border-[#a9ef35]/50 transition"
              >
                <Shirt size={27} className="text-[#a9ef35] mb-5" />
                <h3 className="text-xl font-semibold">Clothing</h3>
                <p className="text-xs text-gray-500 mt-2">
                  Productos, imágenes, precios y stock.
                </p>
                <div className="flex items-center gap-2 text-xs text-[#a9ef35] mt-7 font-semibold">
                  ADMINISTRAR <ArrowUpRight size={16} />
                </div>
              </Link>

              <Link
                href="/admin/barber"
                className="group bg-[#11120f] border border-white/10 rounded-xl p-6 hover:border-[#a9ef35]/50 transition"
              >
                <Scissors size={27} className="text-[#a9ef35] mb-5" />
                <h3 className="text-xl font-semibold">Barber</h3>
                <p className="text-xs text-gray-500 mt-2">
                  Servicios, precios y galería.
                </p>
                <div className="flex items-center gap-2 text-xs text-[#a9ef35] mt-7 font-semibold">
                  ADMINISTRAR <ArrowUpRight size={16} />
                </div>
              </Link>

              <Link
                href="/admin/content"
                className="group bg-[#11120f] border border-white/10 rounded-xl p-6 hover:border-[#a9ef35]/50 transition"
              >
                <FileText size={27} className="text-[#a9ef35] mb-5" />
                <h3 className="text-xl font-semibold">Contenido web</h3>
                <p className="text-xs text-gray-500 mt-2">
                  Editar textos e imágenes de la página pública.
                </p>
                <div className="flex items-center gap-2 text-xs text-[#a9ef35] mt-7 font-semibold">
                  EDITAR <ArrowUpRight size={16} />
                </div>
              </Link>
            </div>
          </div>

          <div className="bg-[#191a16] border border-white/10 rounded-2xl p-7">
            <p className="text-[10px] tracking-[0.3em] text-[#a9ef35] mb-3">
              QUICK ACTIONS
            </p>
            <h2 className="text-xl font-semibold mb-6">
              Acciones rápidas
            </h2>

            <div className="space-y-3">
              <Link
                href="/admin/clothing"
                className="flex items-center gap-3 bg-[#11120f] border border-white/10 rounded-xl p-4 text-sm text-gray-300 hover:border-[#a9ef35]/40 transition"
              >
                <Plus size={18} className="text-[#a9ef35]" />
                Agregar producto
              </Link>

              <Link
                href="/admin/reservations"
                className="flex items-center gap-3 bg-[#11120f] border border-white/10 rounded-xl p-4 text-sm text-gray-300 hover:border-[#a9ef35]/40 transition"
              >
                <CalendarDays size={18} className="text-[#a9ef35]" />
                Ver reservas
              </Link>

              <Link
                href="/admin/settings"
                className="flex items-center gap-3 bg-[#11120f] border border-white/10 rounded-xl p-4 text-sm text-gray-300 hover:border-[#a9ef35]/40 transition"
              >
                <Settings size={18} className="text-[#a9ef35]" />
                Configuración
              </Link>
            </div>
          </div>
        </div>

        <footer className="mt-10 border-t border-white/10 pt-6">
          <p className="text-xs text-gray-600">
            FLEXX — BARBER & CLOTHING © 2026
          </p>
        </footer>
      </section>
    </main>
  );
}
