
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  LayoutDashboard, Shirt, Scissors, CalendarDays, Settings,
  Plus, Search, Pencil, Trash2, ArrowLeft, Upload,
  Package, X, LoaderCircle
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type Product = {
  id: number;
  name: string;
  code: string;
  price: number;
  color: string;
  image_url: string | null;
  stock: number;
};

const money = (value: number) =>
  "Gs. " + value.toLocaleString("es-PY");

export default function ClothingAdmin() {
  const supabase = createClient();

  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [price, setPrice] = useState("");
  const [color, setColor] = useState("BLACK");
  const [stock, setStock] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState("");

  async function loadProducts() {
    setLoading(true);

    const { data, error } = await supabase
      .from("products")
      .select("*")
      .order("id", { ascending: true });

    if (error) {
      alert("Error cargando productos: " + error.message);
    } else {
      setProducts((data ?? []) as Product[]);
    }

    setLoading(false);
  }

  useEffect(() => {
    loadProducts();
    // La carga inicial se realiza al abrir el panel.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filteredProducts = products.filter((product) =>
    `${product.name} ${product.code} ${product.color}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  function resetForm() {
    setName("");
    setCode("");
    setPrice("");
    setColor("BLACK");
    setStock("");
    setImageFile(null);
    setImagePreview("");
    setEditingId(null);
    setShowForm(false);
  }

  function editProduct(product: Product) {
    setEditingId(product.id);
    setName(product.name);
    setCode(product.code);
    setPrice(String(product.price));
    setColor(product.color);
    setStock(String(product.stock));
    setImageFile(null);
    setImagePreview(product.image_url || "");
    setShowForm(true);
  }

  async function saveProduct() {
    if (!name.trim() || !code.trim() || !price || stock === "") {
      alert("Completá todos los campos obligatorios.");
      return;
    }

    const parsedPrice = Number(price);
    const parsedStock = Number(stock);

    if (
      !Number.isSafeInteger(parsedPrice) ||
      !Number.isSafeInteger(parsedStock) ||
      parsedPrice <= 0 ||
      parsedStock < 0
    ) {
      alert("Ingresá un precio y stock válidos.");
      return;
    }

    setSaving(true);

    try {
      let imageUrl = imagePreview || null;

      if (imageFile) {
        const extension = imageFile.name.split(".").pop()?.toLowerCase() || "png";
        const filePath = `${crypto.randomUUID()}.${extension}`;

        const { error: uploadError } = await supabase.storage
          .from("products")
          .upload(filePath, imageFile, {
            cacheControl: "3600",
            upsert: false,
          });

        if (uploadError) throw uploadError;

        const { data } = supabase.storage
          .from("products")
          .getPublicUrl(filePath);

        imageUrl = data.publicUrl;
      }

      const productData = {
        name: name.trim(),
        code: code.trim(),
        price: parsedPrice,
        color,
        stock: parsedStock,
        image_url: imageUrl,
      };

      if (editingId !== null) {
        const { error } = await supabase
          .from("products")
          .update(productData)
          .eq("id", editingId);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("products")
          .insert(productData);

        if (error) throw error;
      }

      await loadProducts();
      resetForm();
      alert("Producto guardado correctamente.");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Error desconocido.";
      alert("No se pudo guardar el producto: " + message);
    } finally {
      setSaving(false);
    }
  }

  async function deleteProduct(product: Product) {
    if (!window.confirm(`¿Eliminar ${product.name}?`)) return;

    const { error } = await supabase
      .from("products")
      .delete()
      .eq("id", product.id);

    if (error) {
      alert("No se pudo eliminar: " + error.message);
      return;
    }

    setProducts((current) =>
      current.filter((item) => item.id !== product.id)
    );
  }

  function handleImage(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Seleccioná una imagen.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert("La imagen debe pesar menos de 5 MB.");
      return;
    }

    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  }

  return (
    <main className="min-h-screen bg-[#10110e] text-white md:flex">
      <aside className="w-64 shrink-0 border-r border-white/10 bg-[#151612] p-6">
        <Link href="/admin/dashboard" className="mb-12 block text-3xl font-bold tracking-[0.18em]">
          FLE<span className="text-[#a9ef35]">XX</span>
        </Link>

        <p className="mb-5 text-[10px] tracking-[0.3em] text-gray-500">
          WORKSPACE
        </p>

        <nav className="space-y-2">
          <Link href="/admin/dashboard" className="flex items-center gap-3 rounded-xl p-3 text-sm text-gray-400 hover:bg-white/5">
            <LayoutDashboard size={19} /> Dashboard
          </Link>
          <Link href="/admin/clothing" className="flex items-center gap-3 rounded-xl bg-[#a9ef35] p-3 text-sm font-bold text-black">
            <Shirt size={19} /> Clothing
          </Link>
          <Link href="/admin/barber" className="flex items-center gap-3 rounded-xl p-3 text-sm text-gray-400 hover:bg-white/5">
            <Scissors size={19} /> Barber
          </Link>
          <Link href="/admin/reservations" className="flex items-center gap-3 rounded-xl p-3 text-sm text-gray-400 hover:bg-white/5">
            <CalendarDays size={19} /> Reservas
          </Link>
          <Link href="/admin/settings" className="flex items-center gap-3 rounded-xl p-3 text-sm text-gray-400 hover:bg-white/5">
            <Settings size={19} /> Configuración
          </Link>
        </nav>
      </aside>

      <section className="min-w-0 flex-1 p-6 md:p-10">
        <header className="mb-10 flex flex-wrap items-center justify-between gap-5">
          <div>
            <Link href="/admin/dashboard" className="mb-5 flex items-center gap-2 text-xs text-gray-500 hover:text-[#a9ef35]">
              <ArrowLeft size={15} /> VOLVER AL DASHBOARD
            </Link>
            <p className="mb-3 text-[10px] tracking-[0.3em] text-[#a9ef35]">
              STORE MANAGEMENT
            </p>
            <h1 className="text-4xl font-semibold">Clothing</h1>
            <p className="mt-2 text-sm text-gray-500">
              Administrá los productos de tu tienda.
            </p>
          </div>

          <button
            onClick={() => {
              resetForm();
              setShowForm(true);
            }}
            className="flex items-center gap-2 rounded-xl bg-[#a9ef35] px-5 py-4 text-xs font-bold text-black transition hover:bg-white"
          >
            <Plus size={18} /> NUEVO PRODUCTO
          </button>
        </header>

        <div className="mb-8 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-white/10 bg-[#191a16] p-6">
            <Package className="mb-5 text-[#a9ef35]" size={22} />
            <p className="text-3xl font-semibold">{products.length}</p>
            <p className="mt-2 text-xs text-gray-500">Productos registrados</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-[#191a16] p-6">
            <Shirt className="mb-5 text-[#a9ef35]" size={22} />
            <p className="text-3xl font-semibold">
              {products.reduce((total, item) => total + item.stock, 0)}
            </p>
            <p className="mt-2 text-xs text-gray-500">Unidades registradas</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-[#191a16] p-6">
            <Package className="mb-5 text-[#a9ef35]" size={22} />
            <p className="text-3xl font-semibold">
              {products.filter((item) => item.stock === 0).length}
            </p>
            <p className="mt-2 text-xs text-gray-500">Productos sin stock</p>
          </div>
        </div>

        <div className="mb-6 flex items-center gap-3 rounded-xl border border-white/10 bg-[#191a16] px-4">
          <Search size={19} className="text-gray-500" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Buscar productos..."
            className="w-full bg-transparent py-4 text-sm outline-none placeholder:text-gray-600"
          />
        </div>

        <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#191a16]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 p-6">
            <h2 className="text-lg font-semibold">Inventario de productos</h2>
            <span className="text-xs text-gray-500">{filteredProducts.length} resultados</span>
          </div>

          {loading ? (
            <div className="flex justify-center p-12">
              <LoaderCircle className="animate-spin text-[#a9ef35]" size={30} />
            </div>
          ) : (
            <div className="grid gap-4 p-5 sm:grid-cols-2 xl:grid-cols-3">
              {filteredProducts.map((product) => (
                <div key={product.id} className="overflow-hidden rounded-xl border border-white/10 bg-[#11120f]">
                  <div className="flex h-56 items-center justify-center bg-[#e7e2d8] p-5">
                    {product.image_url ? (
                      <img src={product.image_url} alt={product.name} className="h-full w-full object-contain" />
                    ) : (
                      <Shirt size={50} className="text-black/20" />
                    )}
                  </div>

                  <div className="p-5">
                    <div className="mb-3 flex items-center justify-between gap-3">
                      <span className="text-[10px] tracking-widest text-[#a9ef35]">{product.code}</span>
                      <span className={`text-[10px] ${product.stock > 0 ? "text-green-400" : "text-red-400"}`}>
                        {product.stock > 0 ? "DISPONIBLE" : "SIN STOCK"}
                      </span>
                    </div>
                    <h3 className="text-lg font-semibold">{product.name}</h3>
                    <p className="mt-2 text-xs text-gray-500">{product.color}</p>
                    <p className="mt-5 text-xl">{money(product.price)}</p>
                    <p className="mt-2 text-xs text-gray-500">Stock: {product.stock} unidades</p>

                    <div className="mt-5 flex gap-2">
                      <button onClick={() => editProduct(product)} className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-white/10 p-3 text-xs text-gray-300 hover:border-[#a9ef35]">
                        <Pencil size={15} /> EDITAR
                      </button>
                      <button onClick={() => deleteProduct(product)} className="rounded-lg border border-white/10 p-3 text-red-400 hover:bg-red-400/10" aria-label={`Eliminar ${product.name}`}>
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {!loading && filteredProducts.length === 0 && (
            <p className="p-10 text-center text-sm text-gray-500">No se encontraron productos.</p>
          )}
        </div>
      </section>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/80 p-4">
          <div className="my-8 w-full max-w-xl rounded-2xl border border-white/10 bg-[#191a16] p-6 md:p-8">
            <div className="mb-7 flex items-center justify-between">
              <div>
                <p className="mb-2 text-[10px] tracking-[0.3em] text-[#a9ef35]">PRODUCT MANAGEMENT</p>
                <h2 className="text-2xl font-semibold">{editingId !== null ? "Editar producto" : "Nuevo producto"}</h2>
              </div>
              <button onClick={resetForm} className="rounded-lg border border-white/10 p-2 text-gray-400 hover:text-white" aria-label="Cerrar formulario">
                <X size={20} />
              </button>
            </div>

            <div className="space-y-5">
              <div>
                <label className="mb-2 block text-xs text-gray-400">Nombre del producto</label>
                <input value={name} onChange={(event) => setName(event.target.value)} placeholder="Ej. Essential Oversized" className="w-full rounded-xl border border-white/10 bg-[#11120f] p-4 text-sm outline-none focus:border-[#a9ef35]" />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-2 block text-xs text-gray-400">Código</label>
                  <input value={code} onChange={(event) => setCode(event.target.value)} placeholder="FLEXX / 005" className="w-full rounded-xl border border-white/10 bg-[#11120f] p-4 text-sm outline-none focus:border-[#a9ef35]" />
                </div>
                <div>
                  <label className="mb-2 block text-xs text-gray-400">Color</label>
                  <select value={color} onChange={(event) => setColor(event.target.value)} className="w-full rounded-xl border border-white/10 bg-[#11120f] p-4 text-sm outline-none focus:border-[#a9ef35]">
                    <option value="BLACK">BLACK</option>
                    <option value="WHITE">WHITE</option>
                    <option value="GREY">GREY</option>
                    <option value="BEIGE">BEIGE</option>
                    <option value="BLUE">BLUE</option>
                    <option value="OTHER">OTHER</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-2 block text-xs text-gray-400">Precio (Gs.)</label>
                  <input type="number" min="1" value={price} onChange={(event) => setPrice(event.target.value)} placeholder="120000" className="w-full rounded-xl border border-white/10 bg-[#11120f] p-4 text-sm outline-none focus:border-[#a9ef35]" />
                </div>
                <div>
                  <label className="mb-2 block text-xs text-gray-400">Stock total</label>
                  <input type="number" min="0" value={stock} onChange={(event) => setStock(event.target.value)} placeholder="20" className="w-full rounded-xl border border-white/10 bg-[#11120f] p-4 text-sm outline-none focus:border-[#a9ef35]" />
                </div>
              </div>

              <div>
                <label className="mb-3 block text-xs text-gray-400">Fotografía del producto</label>
                <label className="flex cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-white/20 bg-[#11120f] p-6 text-center hover:border-[#a9ef35]">
                  {imagePreview ? (
                    <img src={imagePreview} alt="Vista previa" className="h-40 w-full object-contain" />
                  ) : (
                    <>
                      <Upload className="text-[#a9ef35]" size={25} />
                      <span className="text-xs text-gray-400">Seleccionar fotografía</span>
                      <span className="text-[10px] text-gray-600">PNG, JPG o WEBP · Máximo 5 MB</span>
                    </>
                  )}
                  <input type="file" accept="image/*" onChange={handleImage} className="hidden" />
                </label>
              </div>

              <div className="flex gap-3 pt-3">
                <button onClick={resetForm} disabled={saving} className="flex-1 rounded-xl border border-white/10 p-4 text-xs text-gray-400 hover:text-white">
                  CANCELAR
                </button>
                <button onClick={saveProduct} disabled={saving} className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#a9ef35] p-4 text-xs font-bold text-black hover:bg-white disabled:opacity-60">
                  {saving && <LoaderCircle size={15} className="animate-spin" />}
                  {saving ? "GUARDANDO..." : editingId !== null ? "GUARDAR CAMBIOS" : "CREAR PRODUCTO"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
