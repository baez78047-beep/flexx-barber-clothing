
"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Menu,
  Scissors,
  X,
  MessageCircle,
  Minus,
  Plus,
  CalendarDays,
  Clock,
  Camera,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type Product = {
  id: number;
  name: string;
  code: string;
  price: number;
  color: string;
  image: string;
  stock: number;
};

type BarberService = {
  id: number;
  name: string;
  description: string;
  price: number;
  duration: number;
};

type BarberPhoto = {
  id: number;
  title: string;
  image_url: string;
};

type ConfirmedSlot = {
  reservation_date: string;
  reservation_time: string;
};

const initialServices: BarberService[] = [
  {
    id: 1,
    name: "Corte clásico",
    description: "Un corte limpio y personalizado.",
    price: 55000,
    duration: 40,
  },
];

const sizes = ["S", "M", "L", "XL"] as const;
type Size = (typeof sizes)[number];

const timeSlots = [
  "09:00",
  "09:45",
  "10:30",
  "11:15",
  "13:00",
  "13:45",
  "14:30",
  "15:15",
  "16:00",
  "16:45",
  "17:30",
  "18:15",
];

function formatPrice(price: number) {
  return "Gs. " + price.toLocaleString("es-PY");
}

export default function Home() {
  const supabase = createClient();

  const [products, setProducts] = useState<Product[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [productError, setProductError] = useState("");

  const [siteContent, setSiteContent] = useState({
    hero_title: "WEAR YOUR\nIDENTITY.",
    hero_description:
      "Clothing and barber culture. Two worlds connected by one identity. Discover the FLEXX experience.",
    barber_title: "MÁS\nQUE UN\nCORTE DE\nPELO.",
    barber_description:
      "Un espacio donde el estilo, la precisión y la identidad se unen. Descubrí la experiencia de la barbería FLEXX.",
    barber_image: "",
    about_title: "STYLE IS\nPERSONAL.",
    about_description:
      "FLEXX connects clothing and barber culture through one idea: your identity is yours to define. Wear it. Live it. Make it yours.",
    business_name: "FLEXX — Barber & Clothing",
    business_description: "Wear your identity. Barber & Clothing.",
    whatsapp: "0994719444",
    instagram: "@flexx",
    address: "Paraguay",
    business_hours:
      "Lunes a viernes: 08:00 - 19:00\nSábado: 08:00 - 17:00\nDomingo: Cerrado",
  });

  const [services, setServices] = useState<BarberService[]>([]);
  const [gallery, setGallery] = useState<BarberPhoto[]>([]);
  const [loadingBarber, setLoadingBarber] = useState(true);

  const [selected, setSelected] = useState(0);
  const [selectedSize, setSelectedSize] = useState<Size | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [rotation, setRotation] = useState({ x: 0, y: 0 });
  const [menuOpen, setMenuOpen] = useState(false);

  const [selectedService, setSelectedService] = useState(0);
  const [reservation, setReservation] = useState(true);
  const [bookingDate, setBookingDate] = useState("");
  const [bookingTime, setBookingTime] = useState("");
  const [localToday, setLocalToday] = useState("");
  const [confirmedSlots, setConfirmedSlots] = useState<ConfirmedSlot[]>([]);

  // CARGAR CONTENIDO EDITABLE DESDE SUPABASE
  useEffect(() => {
    async function loadSiteContent() {
      const { data, error } = await supabase
        .from("site_content")
        .select("id, content");

      if (error) {
        console.error("Error cargando contenido de la página:", error);
        return;
      }

      if (!data) return;

      setSiteContent((previous) => {
        const updated = { ...previous };

        data.forEach((item) => {
          if (item.id in updated) {
            updated[item.id as keyof typeof updated] = item.content;
          }
        });

        return updated;
      });
    }

    loadSiteContent();
  }, []);

  // CARGAR PRODUCTOS
  useEffect(() => {
    async function loadProducts() {
      setLoadingProducts(true);
      setProductError("");

      const { data, error } = await supabase
        .from("products")
        .select("id, name, code, color, price, stock, image_url")
        .order("id", { ascending: true });

      if (error) {
        console.error("Error cargando productos:", error);
        setProductError("No se pudieron cargar los productos.");
        setLoadingProducts(false);
        return;
      }

      const formattedProducts: Product[] = (data ?? []).map((item) => ({
        id: item.id,
        name: item.name,
        code: item.code || "FLEXX",
        color: item.color || "BLACK",
        price: Number(item.price) || 0,
        stock: Number(item.stock) || 0,
        image: item.image_url || "/flexx-public-products/black-oversized.png",
      }));

      setProducts(formattedProducts);
      setSelected(0);
      setSelectedSize(null);
      setQuantity(1);
      setLoadingProducts(false);
    }

    loadProducts();
  }, []);

  // CARGAR HORARIOS CONFIRMADOS
  useEffect(() => {
    async function loadConfirmedSlots() {
      const { data, error } = await supabase.rpc("get_confirmed_slots");

      if (error) {
        console.error("Error cargando horarios confirmados:", error);
        return;
      }

      setConfirmedSlots(data ?? []);
    }

    loadConfirmedSlots();

    window.addEventListener("focus", loadConfirmedSlots);

    const interval = setInterval(loadConfirmedSlots, 30000);

    return () => {
      window.removeEventListener("focus", loadConfirmedSlots);
      clearInterval(interval);
    };
  }, []);

  // CARGAR SERVICIOS Y GALERÍA DESDE SUPABASE
  useEffect(() => {
    async function loadBarberData() {
      setLoadingBarber(true);

      const [servicesResult, galleryResult] = await Promise.all([
        supabase
          .from("barber_services")
          .select("id, name, description, price, duration")
          .order("id", { ascending: true }),

        supabase
          .from("barber_gallery")
          .select("id, title, image_url")
          .order("id", { ascending: true }),
      ]);

      if (servicesResult.error) {
        console.error("Error cargando servicios:", servicesResult.error);
      } else {
        setServices(servicesResult.data ?? []);
      }

      if (galleryResult.error) {
        console.error("Error cargando galería:", galleryResult.error);
      } else {
        setGallery(galleryResult.data ?? []);
      }

      setLoadingBarber(false);
    }

    loadBarberData();
  }, []);

  const product = products[selected];
  const available = product?.stock ?? 0;

  const service =
    services[selectedService] ?? services[0] ?? initialServices[0];

  const barberPrice = service.price + (reservation ? 5000 : 0);

  const isTimeReserved = (time: string) =>
    confirmedSlots.some(
      (slot) =>
        slot.reservation_date === bookingDate &&
        slot.reservation_time.slice(0, 5) === time
    );

  useEffect(() => {
    const today = new Date();

    const formattedDate = [
      today.getFullYear(),
      String(today.getMonth() + 1).padStart(2, "0"),
      String(today.getDate()).padStart(2, "0"),
    ].join("-");

    setLocalToday(formattedDate);
  }, []);

  function selectProduct(index: number) {
    if (!products.length) return;

    setSelected(index);
    setSelectedSize(null);
    setQuantity(1);
    setRotation({ x: 0, y: 0 });
  }

  function changeProduct(direction: number) {
    if (!products.length) return;

    selectProduct(
      (selected + direction + products.length) % products.length
    );
  }

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;

    setRotation({
      x: (0.5 - y) * 10,
      y: (x - 0.5) * 14,
    });
  }

  function buyOnWhatsApp() {
    if (!product || !selectedSize || available < 1) return;

    const message = [
      "¡Hola FLEXX! Quiero consultar por este pedido:",
      "",
      `Producto: ${product.name}`,
      `Código: ${product.code}`,
      `Color: ${product.color}`,
      `Talla: ${selectedSize}`,
      `Cantidad: ${quantity}`,
      `Precio unitario: ${formatPrice(product.price)}`,
      `Total: ${formatPrice(product.price * quantity)}`,
      "",
      "¿Podrían confirmarme la disponibilidad?",
    ].join("\n");

    window.open(
      `https://wa.me/${siteContent.whatsapp.replace(/\D/g, "").replace(/^0/, "595")}?text=${encodeURIComponent(message)}`,
      "_blank",
      "noopener,noreferrer"
    );
  }

  // GUARDAR RESERVA Y ABRIR WHATSAPP
  async function bookOnWhatsApp() {
    if (!bookingDate || !bookingTime) return;

    if (isTimeReserved(bookingTime)) {
      setBookingTime("");
      alert("Este horario acaba de ser reservado. Elegí otro.");
      return;
    }

    const { error } = await supabase.from("reservations").insert({
      client_name: "Cliente WhatsApp",
      phone: "Pendiente de confirmar",
      service_id: service.id,
      reservation_date: bookingDate,
      reservation_time: bookingTime,
      status: "Pendiente",
    });

    if (error) {
      console.error("Error guardando reserva:", error);
      alert("No se pudo registrar la solicitud. Intentá nuevamente.");
      return;
    }

    const message = [
      `¡Hola ${siteContent.business_name}! Quiero solicitar un turno.`,
      "",
      `Servicio: ${service.name}`,
      `Fecha: ${bookingDate}`,
      `Horario solicitado: ${bookingTime}`,
      `Modalidad: ${reservation ? "Con reserva" : "Sin reserva"}`,
      `Precio del servicio: ${formatPrice(service.price)}`,
      `Adicional por reserva: ${reservation ? "Gs. 5.000" : "Gs. 0"}`,
      `Total: ${formatPrice(barberPrice)}`,
      "",
      "¿Me podrían confirmar si el horario está disponible?",
    ].join("\n");

    window.open(
      `https://wa.me/${siteContent.whatsapp.replace(/\D/g, "").replace(/^0/, "595")}?text=${encodeURIComponent(message)}`,
      "_blank",
      "noopener,noreferrer"
    );
  }

  return (
    <main className="overflow-hidden bg-[#eeeae1] text-[#171713]">
      {/* NAVIGATION */}
      <nav className="relative z-50 flex h-20 items-center justify-between border-b border-black/10 px-6 md:px-14">
        <a href="#" className="text-3xl font-bold tracking-[-0.08em]">
          {siteContent.business_name}<span className="text-[#a9ef35]">.</span>
        </a>

        <div className="hidden items-center gap-12 text-[10px] tracking-[0.25em] md:flex">
          <a href="#clothing">CLOTHING</a>
          <a href="#barber">BARBER</a>
          <a href="#about">ABOUT</a>
        </div>

        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="md:hidden"
          aria-label="Abrir menú"
        >
          {menuOpen ? <X /> : <Menu />}
        </button>
      </nav>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="absolute left-0 right-0 z-40 flex flex-col gap-6 bg-[#eeeae1] px-8 py-10 text-sm tracking-widest shadow-xl md:hidden"
          >
            <a href="#clothing" onClick={() => setMenuOpen(false)}>CLOTHING</a>
            <a href="#barber" onClick={() => setMenuOpen(false)}>BARBER</a>
            <a href="#about" onClick={() => setMenuOpen(false)}>ABOUT</a>
          </motion.div>
        )}
      </AnimatePresence>

      {/* HERO */}
      <section className="relative flex min-h-[650px] flex-col justify-center px-6 py-24 md:min-h-[760px] md:px-14">
        <motion.div
          initial={{ opacity: 0, x: 80 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
        >
          <p className="mb-12 text-[10px] tracking-[0.45em] text-black/40">
            PARAGUAY / STREET CULTURE / 001
          </p>
          <h1 className="max-w-5xl whitespace-pre-line text-[clamp(4.5rem,12vw,11rem)] leading-[0.85] tracking-[-0.075em]">
            {siteContent.hero_title}
          </h1>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 60 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5, duration: 0.8 }}
          className="mt-16 flex flex-col justify-between gap-8 md:flex-row md:items-end"
        >
          <p className="max-w-xs text-sm leading-7 text-black/60">
            {siteContent.hero_description}
          </p>
          <a
            href="#clothing"
            className="flex items-center gap-5 border-b border-black pb-3 text-[10px] tracking-[0.2em]"
          >
            EXPLORE THE COLLECTION <ArrowDown size={15} />
          </a>
        </motion.div>
      </section>
      {/* MARQUEE */}
      <div className="overflow-hidden bg-[#a9ef35] py-4">
        <motion.div
          animate={{ x: ["0%", "-50%"] }}
          transition={{ duration: 22, repeat: Infinity, ease: "linear" }}
          className="flex w-max gap-10 whitespace-nowrap text-sm tracking-[0.25em]"
        >
          {Array.from({ length: 8 }).map((_, i) => (
            <span key={i}>
              FLEXX STREET CULTURE ✳ WEAR YOUR IDENTITY ✳
            </span>
          ))}
        </motion.div>
      </div>

      {/* CLOTHING */}
      <section id="clothing" className="px-6 py-24 md:px-14 md:py-32">
        <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="mb-5 text-[10px] tracking-[0.4em] text-black/40">
              001 — THE COLLECTION
            </p>
            <h2 className="text-5xl tracking-[-0.06em] md:text-7xl">
              NEW <span className="italic text-black/40">DROP.</span>
            </h2>
          </div>
          <p className="text-xs tracking-widest text-black/50">
            SELECT YOUR PIECE / 2026
          </p>
        </div>

        {loadingProducts ? (
          <div className="flex min-h-[400px] items-center justify-center">
            <p className="text-xs tracking-[0.3em] text-black/50">
              LOADING COLLECTION...
            </p>
          </div>
        ) : productError ? (
          <div className="flex min-h-[300px] items-center justify-center">
            <p className="text-sm text-red-700">{productError}</p>
          </div>
        ) : products.length === 0 ? (
          <div className="flex min-h-[300px] items-center justify-center">
            <p className="text-sm text-black/50">
              Todavía no hay productos disponibles.
            </p>
          </div>
        ) : product ? (
          <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
            {/* PRODUCT IMAGE */}
            <div
              onMouseMove={handleMouseMove}
              onMouseLeave={() => setRotation({ x: 0, y: 0 })}
              className="relative flex min-h-[520px] items-center justify-center overflow-hidden border border-black/10 bg-[#e7e2d8] md:min-h-[680px]"
              style={{ perspective: "1200px" }}
            >
              <div className="pointer-events-none absolute left-6 top-6 z-10 text-[10px] tracking-[0.3em] text-black/40">
                {product.code}
              </div>

              <div className="pointer-events-none absolute bottom-6 right-6 z-10 text-[10px] tracking-widest text-black/40">
                {String(selected + 1).padStart(2, "0")} /{" "}
                {String(products.length).padStart(2, "0")}
              </div>

              <div className="pointer-events-none absolute h-[300px] w-[300px] rounded-full bg-[#a9ef35]/20 blur-[100px]" />

              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={product.id}
                  initial={{
                    opacity: 0,
                    x: 180,
                    scale: 0.72,
                    rotateY: -30,
                  }}
                  animate={{
                    opacity: 1,
                    x: 0,
                    scale: 1,
                    rotateY: 0,
                  }}
                  exit={{
                    opacity: 0,
                    x: -150,
                    scale: 0.75,
                    rotateY: 25,
                  }}
                  transition={{
                    duration: 0.75,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="relative z-10 flex h-[430px] w-[80%] items-center justify-center md:h-[570px]"
                  style={{
                    transformStyle: "preserve-3d",
                    rotateX: rotation.x,
                    rotateY: rotation.y,
                  }}
                >
                  <motion.img
                    src={product.image}
                    alt={product.name}
                    draggable={false}
                    animate={{ y: [0, -10, 0] }}
                    transition={{
                      duration: 4,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                    className="h-full w-full select-none object-contain"
                  />
                </motion.div>
              </AnimatePresence>

              <button
                onClick={() => changeProduct(-1)}
                aria-label="Prenda anterior"
                className="absolute left-4 top-1/2 z-20 flex h-12 w-12 -translate-y-1/2 items-center justify-center border border-black/20 bg-[#eeeae1]/70 transition hover:bg-black hover:text-white"
              >
                <ArrowLeft size={18} />
              </button>

              <button
                onClick={() => changeProduct(1)}
                aria-label="Prenda siguiente"
                className="absolute right-4 top-1/2 z-20 flex h-12 w-12 -translate-y-1/2 items-center justify-center border border-black/20 bg-[#eeeae1]/70 transition hover:bg-black hover:text-white"
              >
                <ArrowRight size={18} />
              </button>
            </div>

            {/* PRODUCT DETAILS */}
            <div className="flex flex-col">
              <p className="mb-5 text-[10px] tracking-[0.3em] text-black/40">
                FEATURED PIECE
              </p>

              <AnimatePresence mode="wait">
                <motion.div
                  key={product.id + "-details"}
                  initial={{ opacity: 0, x: 35 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.4 }}
                >
                  <h3 className="text-4xl tracking-[-0.05em]">
                    {product.name}
                  </h3>
                  <p className="mt-3 text-xs tracking-widest text-black/40">
                    {product.color}
                  </p>
                  <p className="mt-8 text-2xl">
                    {formatPrice(product.price)}
                  </p>
                </motion.div>
              </AnimatePresence>

              <div className="my-8 border-t border-black/15" />

              <p className="mb-4 text-[10px] tracking-[0.3em]">
                SELECT YOUR SIZE
              </p>

              <div className="grid grid-cols-4 gap-2">
                {sizes.map((size) => {
                  const isSelected = selectedSize === size;

                  return (
                    <button
                      key={size}
                      disabled={available <= 0}
                      onClick={() => {
                        setSelectedSize(size);
                        setQuantity(1);
                      }}
                      className={`relative border py-4 text-sm transition ${
                        isSelected
                          ? "border-black bg-black text-white"
                          : "border-black/20 hover:border-black"
                      } ${available <= 0 ? "cursor-not-allowed opacity-30" : ""}`}
                    >
                      {size}
                      {available <= 0 && (
                        <span className="absolute inset-x-0 bottom-1 text-[7px]">
                          SOLD OUT
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              <p className="mt-3 text-[10px] text-black/45">
                {selectedSize
                  ? `${available} unidades disponibles en stock general`
                  : "Elegí un talle para consultar su disponibilidad."}
              </p>

              <div className="my-8 border-t border-black/15" />

              <div className="flex items-center justify-between">
                <span className="text-[10px] tracking-[0.3em]">
                  QUANTITY
                </span>
                <div className="flex items-center border border-black/20">
                  <button
                    aria-label="Disminuir cantidad"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    disabled={!selectedSize || quantity <= 1}
                    className="p-3 disabled:opacity-30"
                  >
                    <Minus size={14} />
                  </button>
                  <span className="min-w-8 text-center text-sm">
                    {quantity}
                  </span>
                  <button
                    aria-label="Aumentar cantidad"
                    onClick={() =>
                      setQuantity((q) => Math.min(available, q + 1))
                    }
                    disabled={!selectedSize || quantity >= available}
                    className="p-3 disabled:opacity-30"
                  >
                    <Plus size={14} />
                  </button>
                </div>
              </div>

              <button
                onClick={buyOnWhatsApp}
                disabled={!selectedSize || available < 1}
                className="mt-8 flex w-full items-center justify-between bg-[#171713] px-5 py-5 text-xs tracking-widest text-white transition hover:bg-[#a9ef35] hover:text-black disabled:cursor-not-allowed disabled:opacity-40"
              >
                <span className="flex items-center gap-3">
                  <MessageCircle size={18} />
                  BUY VIA WHATSAPP
                </span>
                <ArrowUpRight size={17} />
              </button>

              <p className="mt-3 text-center text-[9px] tracking-widest text-black/40">
                YOUR ORDER WILL BE CONFIRMED VIA WHATSAPP
              </p>

              <div className="mt-10 border-t border-black/10 pt-6">
                <p className="mb-5 text-[10px] tracking-[0.3em] text-black/40">
                  MORE PIECES
                </p>
                <div className="flex flex-col">
                  {products.map((item, index) => (
                    <button
                      key={item.id}
                      onClick={() => selectProduct(index)}
                      className={`flex items-center justify-between border-b border-black/10 py-4 text-left transition ${
                        selected === index
                          ? "text-black"
                          : "text-black/40 hover:text-black"
                      }`}
                    >
                      <span className="flex items-center gap-4">
                        <span className="text-[10px]">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <span className="text-sm">{item.name}</span>
                      </span>
                      <ArrowUpRight size={15} />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ) : null}
      </section>

      {/* BARBER */}
      <section
        id="barber"
        className="bg-[#171713] px-6 py-24 text-[#eeeae1] md:px-14 md:py-32"
      >
        <div className="mb-20 grid items-end gap-12 md:grid-cols-2">
          <div>
            <p className="mb-8 text-[10px] tracking-[0.4em] text-white/40">
              002 — LA EXPERIENCIA DEL BARBERO
            </p>
            <h2 className="whitespace-pre-line text-6xl leading-[0.9] tracking-[-0.06em] md:text-8xl">
              {siteContent.barber_title}
            </h2>
          </div>

          <div>
            <div className="mb-8 flex w-full items-center justify-center bg-[#171713]">
              {siteContent.barber_image ? (
                <img
                  src={siteContent.barber_image}
                  alt="FLEXX Barber"
                  className="block h-auto w-auto max-h-[500px] max-w-full object-contain"
                />
              ) : (
                <div className="flex h-64 items-center justify-center">
                  <Scissors
                    size={100}
                    strokeWidth={0.7}
                    className="text-[#a9ef35]"
                  />
                </div>
              )}
            </div>
            <p className="max-w-md text-sm leading-7 text-white/50">
              {siteContent.barber_description}
            </p>
          </div>
        </div>        {/* BARBER GALLERY */}
        <div className="mb-24">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-5">
            <div>
              <p className="mb-4 text-[10px] tracking-[0.35em] text-white/40">
                OUR WORK
              </p>
              <h3 className="text-4xl tracking-[-0.05em] md:text-6xl">
                THE <span className="italic text-[#a9ef35]">CRAFT.</span>
              </h3>
            </div>
            <p className="text-[10px] tracking-widest text-white/40">
              PRECISION / STYLE / DETAIL
            </p>
          </div>

          {loadingBarber ? (
            <p className="py-10 text-center text-sm text-white/40">
              Cargando galería...
            </p>
          ) : gallery.length === 0 ? (
            <p className="py-10 text-center text-sm text-white/40">
              Próximamente nuevos trabajos.
            </p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {gallery.map((photo, index) => (
                <div
                  key={photo.id}
                  className="group overflow-hidden border border-white/10"
                >
                  <img
                    src={photo.image_url}
                    alt={photo.title}
                    className="h-72 w-full object-cover transition duration-700 group-hover:scale-105"
                  />
                  <p className="p-4 text-xs tracking-widest">
                    BARBER / WORK 0{index + 1}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* SERVICES AND BOOKING */}
        <div className="grid gap-12 lg:grid-cols-[1fr_0.9fr]">
          <div>
            <p className="mb-5 text-[10px] tracking-[0.35em] text-white/40">
              SELECT YOUR SERVICE
            </p>
            <h3 className="mb-8 text-4xl tracking-[-0.05em] md:text-5xl">
              OUR <span className="italic text-[#a9ef35]">SERVICES.</span>
            </h3>

            {loadingBarber ? (
              <p className="py-8 text-sm text-white/40">
                Cargando servicios...
              </p>
            ) : services.length === 0 ? (
              <p className="py-8 text-sm text-white/40">
                Próximamente nuevos servicios.
              </p>
            ) : (
              <div className="border-t border-white/15">
                {services.map((item, index) => (
                  <button
                    key={item.id}
                    onClick={() => setSelectedService(index)}
                    className={`flex w-full items-center justify-between gap-4 border-b border-white/15 py-6 text-left transition ${
                      selectedService === index
                        ? "text-[#a9ef35]"
                        : "text-white/65 hover:text-white"
                    }`}
                  >
                    <div>
                      <p className="text-lg">{item.name}</p>
                      <p className="mt-2 text-xs text-white/35">
                        {item.description}
                      </p>
                      <p className="mt-2 text-[10px] text-white/35">
                        {item.duration} minutos
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="whitespace-nowrap text-sm">
                        {formatPrice(item.price)}
                      </p>
                      <p className="mt-2 text-[9px] tracking-widest">
                        {selectedService === index ? "SELECTED" : "SELECT"}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* BOOKING FORM */}
          <div className="border border-white/15 bg-white/[0.03] p-6 md:p-8">
            <p className="mb-4 text-[10px] tracking-[0.35em] text-[#a9ef35]">
              BOOK YOUR EXPERIENCE
            </p>
            <h3 className="mb-8 text-3xl tracking-[-0.04em]">
              RESERVÁ TU <span className="italic">TURNO.</span>
            </h3>

            <p className="mb-3 text-xs text-white/60">Servicio elegido</p>
            <div className="mb-7 border border-white/15 p-4">
              <p className="text-sm">{service.name}</p>
              <p className="mt-2 text-xs text-white/40">
                {formatPrice(service.price)} sin reserva
              </p>
            </div>

            <p className="mb-3 text-xs text-white/60">
              Modalidad de atención
            </p>

            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => setReservation(false)}
                className={`border p-4 text-left transition ${
                  !reservation
                    ? "border-[#a9ef35] bg-[#a9ef35]/10"
                    : "border-white/15"
                }`}
              >
                <p className="text-xs">Normal</p>
                <p className="mt-2 text-sm">{formatPrice(service.price)}</p>
              </button>

              <button
                onClick={() => setReservation(true)}
                className={`border p-4 text-left transition ${
                  reservation
                    ? "border-[#a9ef35] bg-[#a9ef35]/10"
                    : "border-white/15"
                }`}
              >
                <p className="text-xs">Con reserva</p>
                <p className="mt-2 text-sm">
                  {formatPrice(service.price + 5000)}
                </p>
                <p className="mt-1 text-[9px] text-[#a9ef35]">
                  + Gs. 5.000
                </p>
              </button>
            </div>

            <div className="my-8 border-t border-white/15" />

            <label className="mb-3 flex items-center gap-2 text-xs text-white/60">
              <CalendarDays size={15} />
              Elegí el día
            </label>

            <input
              type="date"
              min={localToday}
              value={bookingDate}
              onChange={(e) => {
                setBookingDate(e.target.value);
                setBookingTime("");
              }}
              className="mb-7 w-full border border-white/20 bg-[#22221e] p-4 text-sm text-white outline-none focus:border-[#a9ef35] [color-scheme:dark]"
            />

            <label className="mb-3 flex items-center gap-2 text-xs text-white/60">
              <Clock size={15} />
              Elegí el horario
            </label>

            <select
              value={bookingTime}
              onChange={(e) => setBookingTime(e.target.value)}
              className="w-full border border-white/20 bg-[#22221e] p-4 text-sm text-white outline-none focus:border-[#a9ef35]"
            >
              <option value="">Seleccionar horario</option>

              {timeSlots.map((time) => {
                const reserved = isTimeReserved(time);

                return (
                  <option key={time} value={time} disabled={reserved}>
                    {time} {reserved ? "— RESERVADO" : ""}
                  </option>
                );
              })}
            </select>

            <div className="my-8 border-t border-white/15" />

            <div className="flex items-center justify-between">
              <span className="text-xs text-white/50">
                TOTAL DEL SERVICIO
              </span>
              <span className="text-2xl text-[#a9ef35]">
                {formatPrice(barberPrice)}
              </span>
            </div>

            <button
              onClick={bookOnWhatsApp}
              disabled={!bookingDate || !bookingTime || services.length === 0}
              className="mt-8 flex w-full items-center justify-between bg-[#a9ef35] px-5 py-5 text-xs font-semibold tracking-widest text-[#171713] transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-40"
            >
              <span className="flex items-center gap-3">
                <MessageCircle size={18} />
                SOLICITAR TURNO
              </span>
              <ArrowUpRight size={17} />
            </button>

            <p className="mt-4 text-center text-[10px] leading-5 text-white/35">
              El horario se confirma por WhatsApp. La selección en esta página
              no garantiza disponibilidad hasta recibir confirmación.
            </p>
          </div>
        </div>
      </section>

      {/* ABOUT */}
      <section id="about" className="px-6 py-28 md:px-14 md:py-40">
        <p className="mb-10 text-[10px] tracking-[0.4em] text-black/40">
          003 — OUR IDENTITY
        </p>

        <div className="grid gap-12 md:grid-cols-2">
          <h2 className="whitespace-pre-line text-6xl leading-[0.9] tracking-[-0.07em] md:text-8xl">
            {siteContent.about_title}
          </h2>

          <div className="flex flex-col justify-end">
            <p className="max-w-md text-base leading-8 text-black/60">
              {siteContent.about_description}
            </p>
            <p className="mt-8 text-[10px] tracking-[0.3em]">
              {siteContent.business_name}
            </p>
          </div>
        </div>
      </section>

      {/* CONTACTO, HORARIOS Y UBICACIÓN */}
      <section className="bg-[#eeeae1] px-6 py-20 text-[#171713] md:px-14">
        <div className="mb-12">
          <p className="mb-4 text-[10px] tracking-[0.4em] text-black/40">
            VISIT US
          </p>
          <h2 className="text-4xl tracking-[-0.05em] md:text-6xl">
            ENCONTRANOS<span className="text-[#a9ef35]">.</span>
          </h2>
        </div>

        <div className="grid gap-8 md:grid-cols-2">
          <div className="border border-black/10 p-6">
            <h3 className="mb-6 text-xl font-semibold">
              HORARIOS DE ATENCIÓN
            </h3>

            <div className="whitespace-pre-line text-sm leading-8 text-black/60">
              {siteContent.business_hours}
            </div>

            <div className="mt-8 border-t border-black/10 pt-6">
              <p className="mb-3 text-xs text-black/50">
                DIRECCIÓN
              </p>
              <p className="text-sm">{siteContent.address}</p>
            </div>
          </div>

          <div className="min-h-[300px] overflow-hidden border border-black/10">
            {siteContent.address ? (
              <iframe
                title="Ubicación del negocio"
                src={`https://maps.google.com/maps?q=${encodeURIComponent(siteContent.address)}&output=embed`}
                className="h-full min-h-[300px] w-full"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            ) : (
              <div className="flex h-full min-h-[300px] items-center justify-center">
                Ubicación no configurada
              </div>
            )}
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-[#171713] px-6 py-12 text-[#eeeae1] md:px-14">
        <div className="flex flex-col justify-between gap-10 md:flex-row md:items-end">
          <div>
            <p className="text-4xl font-bold tracking-[-0.06em]">
              {siteContent.business_name}
              <span className="text-[#a9ef35]">.</span>
            </p>

            <p className="mt-4 max-w-sm text-xs leading-6 text-white/40">
              {siteContent.business_description}
            </p>
          </div>

          <div className="flex flex-wrap gap-6 text-[10px] tracking-widest text-white/50">
            <a href="#clothing" className="hover:text-white">CLOTHING</a>
            <a href="#barber" className="hover:text-white">BARBER</a>
            <a href="#about" className="hover:text-white">ABOUT</a>

            {siteContent.instagram && (
              <a
                href={`https://www.instagram.com/${siteContent.instagram.replace(/^@/, "").replace(/\/$/, "")}/`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 hover:text-[#a9ef35]"
              >
                <Camera size={15} />
                INSTAGRAM
              </a>
            )}
          </div>
        </div>

        <div className="mt-16 flex justify-between border-t border-white/10 pt-6 text-[9px] tracking-widest text-white/30">
          <span>© 2026 {siteContent.business_name}</span>
          <span>PARAGUAY</span>
        </div>
      </footer>
    </main>
  );
}