"use client";

import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { useEffect, useState, useCallback, useRef } from "react";
import { formatFecha, formatPrecio, toDateInputValue } from "@/lib/format";

type Menu = {
  id: string;
  fecha: string;
  nombre: string;
  descripcion: string | null;
  precio: string;
  disponible: boolean;
  imagenUrl: string | null;
  cupoMaximo: number | null;
  _count: { orders: number };
};

const inputClass =
  "mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20";

async function subirImagen(file: File): Promise<string> {
  const formData = new FormData();
  formData.append("file", file);
  const res = await fetch("/api/menus/upload-imagen", {
    method: "POST",
    body: formData,
  });
  if (!res.ok) {
    const data = await res.json().catch(() => null);
    throw new Error(data?.error ?? "No se pudo subir la imagen");
  }
  const data = await res.json();
  return data.url as string;
}

function startOfWeek(date: Date) {
  const d = new Date(date);
  const day = d.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  d.setHours(0, 0, 0, 0);
  return d;
}

export default function MenusAdmin() {
  const searchParams = useSearchParams();
  const [semanaInicio, setSemanaInicio] = useState(() => startOfWeek(new Date()));
  const [menus, setMenus] = useState<Menu[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    fecha: searchParams.get("fecha") || toDateInputValue(new Date()),
    nombre: searchParams.get("nombre") || "",
    descripcion: "",
    precio: "",
    cupoMaximo: "",
  });
  const [imagenFile, setImagenFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [subiendoImagen, setSubiendoImagen] = useState(false);
  const fileInputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const cargarMenus = useCallback(async () => {
    setLoading(true);
    const semanaFin = new Date(semanaInicio);
    semanaFin.setDate(semanaFin.getDate() + 7);
    const params = new URLSearchParams({
      desde: semanaInicio.toISOString(),
      hasta: semanaFin.toISOString(),
    });
    const res = await fetch(`/api/menus?${params}`);
    const data = await res.json();
    setMenus(data);
    setLoading(false);
  }, [semanaInicio]);

  useEffect(() => {
    cargarMenus();
  }, [cargarMenus]);

  const onCrear = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    let imagenUrl: string | undefined;
    if (imagenFile) {
      setSubiendoImagen(true);
      try {
        imagenUrl = await subirImagen(imagenFile);
      } catch (err) {
        setError(err instanceof Error ? err.message : "No se pudo subir la imagen");
        setSubiendoImagen(false);
        return;
      }
      setSubiendoImagen(false);
    }

    const res = await fetch("/api/menus", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, imagenUrl }),
    });
    if (!res.ok) {
      setError("No se pudo crear el menu");
      return;
    }
    setForm((f) => ({ ...f, nombre: "", descripcion: "", precio: "", cupoMaximo: "" }));
    setImagenFile(null);
    cargarMenus();
  };

  const onCambiarCupo = async (menu: Menu, cupoMaximo: string) => {
    await fetch(`/api/menus/${menu.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ cupoMaximo }),
    });
    cargarMenus();
  };

  const onCambiarFoto = async (menu: Menu, file: File) => {
    try {
      const imagenUrl = await subirImagen(file);
      await fetch(`/api/menus/${menu.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imagenUrl }),
      });
      cargarMenus();
    } catch (err) {
      alert(err instanceof Error ? err.message : "No se pudo subir la imagen");
    }
  };

  const onToggleDisponible = async (menu: Menu) => {
    await fetch(`/api/menus/${menu.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ disponible: !menu.disponible }),
    });
    cargarMenus();
  };

  const onEliminar = async (menu: Menu) => {
    if (!confirm(`Eliminar "${menu.nombre}"?`)) return;
    const res = await fetch(`/api/menus/${menu.id}`, { method: "DELETE" });
    if (!res.ok) {
      const data = await res.json().catch(() => null);
      alert(data?.error ?? "No se pudo eliminar el menu.");
      return;
    }
    cargarMenus();
  };

  const onDuplicarSemana = async () => {
    const semanaDestino = new Date(semanaInicio);
    semanaDestino.setDate(semanaDestino.getDate() + 7);
    if (
      !confirm(
        `Copiar todos los menus de esta semana a la semana del ${formatFecha(
          semanaDestino
        )}?`
      )
    )
      return;

    await fetch("/api/menus/duplicar-semana", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        semanaOrigenInicio: semanaInicio.toISOString(),
        semanaDestinoInicio: semanaDestino.toISOString(),
      }),
    });
    alert("Menus duplicados a la semana siguiente.");
  };

  const menusPorDia = new Map<string, Menu[]>();
  for (const menu of menus) {
    const key = menu.fecha.slice(0, 10);
    const lista = menusPorDia.get(key) ?? [];
    lista.push(menu);
    menusPorDia.set(key, lista);
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm">
          <button
            onClick={() =>
              setSemanaInicio((d) => {
                const nd = new Date(d);
                nd.setDate(nd.getDate() - 7);
                return nd;
              })
            }
            className="rounded-lg border border-border px-2 py-1 hover:bg-surface-muted"
          >
            {"<"}
          </button>
          <span className="font-medium">
            Semana del {formatFecha(semanaInicio)}
          </span>
          <button
            onClick={() =>
              setSemanaInicio((d) => {
                const nd = new Date(d);
                nd.setDate(nd.getDate() + 7);
                return nd;
              })
            }
            className="rounded-lg border border-border px-2 py-1 hover:bg-surface-muted"
          >
            {">"}
          </button>
        </div>
        <button
          onClick={onDuplicarSemana}
          className="rounded-lg border border-brand px-3 py-1.5 text-sm font-medium text-brand hover:bg-brand hover:text-brand-foreground"
        >
          Duplicar esta semana a la siguiente
        </button>
      </div>

      <form
        onSubmit={onCrear}
        className="grid grid-cols-1 gap-3 rounded-xl border border-border bg-surface p-5 shadow-sm sm:grid-cols-2"
      >
        <h2 className="col-span-full font-heading font-medium">Agregar menu</h2>
        <div>
          <label className="block text-sm font-medium">Fecha</label>
          <input
            type="date"
            required
            value={form.fecha}
            onChange={(e) => setForm((f) => ({ ...f, fecha: e.target.value }))}
            className={inputClass}
          />
        </div>
        <div>
          <label className="block text-sm font-medium">Precio</label>
          <input
            type="number"
            step="0.01"
            required
            value={form.precio}
            onChange={(e) => setForm((f) => ({ ...f, precio: e.target.value }))}
            className={inputClass}
          />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-sm font-medium">Nombre</label>
          <input
            required
            value={form.nombre}
            onChange={(e) => setForm((f) => ({ ...f, nombre: e.target.value }))}
            className={inputClass}
          />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-sm font-medium">Descripcion</label>
          <textarea
            value={form.descripcion}
            onChange={(e) =>
              setForm((f) => ({ ...f, descripcion: e.target.value }))
            }
            className={inputClass}
            rows={2}
          />
        </div>
        <div>
          <label className="block text-sm font-medium">
            Cupo maximo (opcional)
          </label>
          <input
            type="number"
            min="1"
            step="1"
            placeholder="Sin limite"
            value={form.cupoMaximo}
            onChange={(e) =>
              setForm((f) => ({ ...f, cupoMaximo: e.target.value }))
            }
            className={inputClass}
          />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-sm font-medium">Foto (opcional)</label>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => setImagenFile(e.target.files?.[0] ?? null)}
            className="mt-1 w-full text-sm"
          />
        </div>
        {error && <p className="col-span-full text-sm text-danger">{error}</p>}
        <button
          type="submit"
          disabled={subiendoImagen}
          className="col-span-full rounded-lg bg-brand px-4 py-2.5 font-semibold text-brand-foreground transition-colors hover:bg-brand-hover disabled:opacity-60"
        >
          {subiendoImagen ? "Subiendo foto..." : "Agregar"}
        </button>
      </form>

      {loading ? (
        <p className="text-sm text-muted">Cargando...</p>
      ) : menusPorDia.size === 0 ? (
        <p className="text-sm text-muted">No hay menus en esta semana.</p>
      ) : (
        <div className="space-y-4">
          {[...menusPorDia.entries()].map(([fecha, menusDelDia]) => (
            <section key={fecha}>
              <h3 className="mb-2 text-sm font-medium capitalize text-muted">
                {formatFecha(fecha)}
              </h3>
              <ul className="space-y-2">
                {menusDelDia.map((menu) => (
                  <li
                    key={menu.id}
                    className="flex items-center justify-between gap-3 rounded-lg border border-border bg-surface p-3 shadow-sm"
                  >
                    <div className="flex items-center gap-3">
                      <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-surface-muted">
                        {menu.imagenUrl && (
                          <Image
                            src={menu.imagenUrl}
                            alt={menu.nombre}
                            fill
                            className="object-cover"
                            sizes="48px"
                          />
                        )}
                      </div>
                      <div>
                        <p className="font-medium">
                          {menu.nombre}{" "}
                          <span className="text-sm text-muted">
                            ({formatPrecio(menu.precio)})
                          </span>
                        </p>
                        {menu.descripcion && (
                          <p className="text-sm text-muted">{menu.descripcion}</p>
                        )}
                        <p className="mt-1 flex items-center gap-1 text-xs text-muted">
                          Cupo:
                          <input
                            type="number"
                            min="1"
                            step="1"
                            placeholder="Sin limite"
                            defaultValue={menu.cupoMaximo ?? ""}
                            onBlur={(e) => onCambiarCupo(menu, e.target.value)}
                            className="w-20 rounded border border-border bg-background px-1 py-0.5"
                          />
                          {menu.cupoMaximo != null &&
                            `(${menu._count.orders}/${menu.cupoMaximo} usados)`}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="hidden"
                        ref={(el) => {
                          fileInputRefs.current[menu.id] = el;
                        }}
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) onCambiarFoto(menu, file);
                          e.target.value = "";
                        }}
                      />
                      <button
                        onClick={() => fileInputRefs.current[menu.id]?.click()}
                        className="rounded-lg border border-border px-2 py-1 hover:bg-surface-muted"
                      >
                        {menu.imagenUrl ? "Cambiar foto" : "Agregar foto"}
                      </button>
                      <button
                        onClick={() => onToggleDisponible(menu)}
                        className={`rounded-lg border px-2 py-1 ${
                          menu.disponible
                            ? "border-success text-success"
                            : "border-border text-muted"
                        }`}
                      >
                        {menu.disponible ? "Disponible" : "Oculto"}
                      </button>
                      <button
                        onClick={() => onEliminar(menu)}
                        className="rounded-lg border border-danger px-2 py-1 text-danger hover:bg-danger-surface"
                      >
                        Eliminar
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
