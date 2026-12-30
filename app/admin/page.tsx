
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function AdminLogin() {
  const router = useRouter();
  const supabase = createClient();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setError("Correo o contraseña incorrectos.");
      setLoading(false);
      return;
    }

    router.push("/admin/dashboard");
    router.refresh();
  }

  return (
    <main className="min-h-screen bg-[#11120f] text-white flex items-center justify-center px-5">
      <div className="w-full max-w-md">
        <div className="text-center mb-10">
          <h1 className="text-5xl font-bold tracking-[0.18em]">
            FLE<span className="text-[#a9ef35]">XX</span>
          </h1>
          <p className="text-xs tracking-[0.35em] text-gray-500 mt-3">
            ADMINISTRATION PANEL
          </p>
        </div>

        <div className="border border-white/10 bg-[#191a16] rounded-2xl p-8 shadow-2xl">
          <div className="w-12 h-12 rounded-xl bg-[#a9ef35]/10 flex items-center justify-center mb-6">
            <LockKeyhole className="text-[#a9ef35]" size={23} />
          </div>

          <h2 className="text-2xl font-semibold">Bienvenido</h2>
          <p className="text-sm text-gray-400 mt-2 mb-8">
            Ingresá para administrar tu negocio.
          </p>

          <form onSubmit={handleLogin}>
            <label className="text-sm text-gray-300 block mb-2">
              Correo electrónico
            </label>

            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Tu correo electrónico"
              required
              autoComplete="email"
              className="w-full bg-[#10110e] border border-white/10 rounded-xl px-4 py-4 text-white outline-none focus:border-[#a9ef35] transition mb-5"
            />

            <label className="text-sm text-gray-300 block mb-2">
              Contraseña
            </label>

            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Ingresá tu contraseña"
                required
                autoComplete="current-password"
                className="w-full bg-[#10110e] border border-white/10 rounded-xl px-4 py-4 pr-12 text-white outline-none focus:border-[#a9ef35] transition"
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500"
                aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
              >
                {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
            </div>

            {error && (
              <p className="mt-4 text-sm text-red-400">{error}</p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-6 bg-[#a9ef35] text-[#11120f] font-bold rounded-xl py-4 flex items-center justify-center gap-2 hover:bg-[#baff52] transition disabled:opacity-60"
            >
              {loading ? "INGRESANDO..." : "INGRESAR"}
              {!loading && <ArrowRight size={18} />}
            </button>
          </form>
        </div>

        <p className="text-center text-xs text-gray-600 mt-8">
          FLEXX — BARBER & CLOTHING
        </p>
      </div>
    </main>
  );
}
