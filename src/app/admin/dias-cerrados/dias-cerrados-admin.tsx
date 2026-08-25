"use client";

import { useEffect, useState, useCallback } from "react";
import { formatFecha, dateKey } from "@/lib/format";

type DiaCerrado = { fecha: string; motivo: string | null };

const DIAS_SEMANA = ["Lun", "Mar", "Mie", "Jue", "Vie", "Sab", "Dom"];

function startOfMonth(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

function startOfCalendar(date: Date) {
  const d = startOfMonth(date);
  const day = d.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  return d;
}

function isSameMonth(a: Date, b: Date) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();
}

function isToday(a: Date) {
  const hoy = new Date();
  return dateKey(a) === dateKey(hoy);
}

export default function DiasCerradosAdmin() {
  const [mesActual, setMesActual] = useState(() => startOfMonth(new Date()));
  const [diasCerrados, setDiasCerrados] = useState<DiaCerrado[]>([]);

  const cargarDiasCerrados = useCallback(async () => {
    const desde = startOfCalendar(mesActual);
    const hasta = new Date(desde);
    hasta.setDate(hasta.getDate() + 42);
    const params = new URLSearchParams({
      desde: desde.toISOString(),
      hasta: hasta.toISOString(),
    });
    const res = await fetch(`/api/dias-cerrados?${params}`);
    setDiasCerrados(await res.json());
  }, [mesActual]);

  useEffect(() => {
    cargarDiasCerrados();
  }, [cargarDiasCerrados]);

  const onToggleCerrado = async (fecha: Date) => {
    const key = dateKey(fecha);
    const existente = diasCerrados.find((d) => dateKey(d.fecha) === key);
    if (existente) {
      await fetch(`/api/dias-cerrados/${key}`, { method: "DELETE" });
    } else {
      const motivo = window.prompt(
        `Motivo del cierre para ${formatFecha(fecha)} (opcional):`
      );
      if (motivo === null) return;
      await fetch("/api/dias-cerrados", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fecha: key, motivo: motivo || undefined }),
      });
    }
    cargarDiasCerrados();
  };

  const dias = Array.from({ length: 42 }, (_, i) => {
    const d = startOfCalendar(mesActual);
    d.setDate(d.getDate() + i);
    return d;
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <button
          onClick={() =>
            setMesActual((d) => new Date(d.getFullYear(), d.getMonth() - 1, 1))
          }
          className="rounded-lg border border-border px-3 py-1.5 text-sm font-medium text-foreground hover:border-brand hover:text-brand"
        >
          {"< Anterior"}
        </button>
        <span className="font-heading text-lg font-semibold capitalize text-foreground">
          {mesActual.toLocaleDateString("es-PE", { month: "long", year: "numeric" })}
        </span>
        <button
          onClick={() =>
            setMesActual((d) => new Date(d.getFullYear(), d.getMonth() + 1, 1))
          }
          className="rounded-lg border border-border px-3 py-1.5 text-sm font-medium text-foreground hover:border-brand hover:text-brand"
        >
          {"Siguiente >"}
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-4 text-xs text-muted">
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-3 w-3 rounded-full bg-surface-muted ring-1 ring-inset ring-border" />
          Abierto
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-3 w-3 rounded-full bg-danger" />
          Cerrado
        </span>
      </div>

      <div className="overflow-hidden rounded-xl border border-border bg-surface">
        <div className="grid grid-cols-7 border-b border-border bg-surface-muted">
          {DIAS_SEMANA.map((dia) => (
            <div
              key={dia}
              className="p-2 text-center text-xs font-semibold uppercase tracking-wide text-muted"
            >
              {dia}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-7">
          {dias.map((d) => {
            const key = dateKey(d);
            const cerrado = diasCerrados.find((dc) => dateKey(dc.fecha) === key);
            const enMes = isSameMonth(d, mesActual);
            return (
              <button
                key={key}
                onClick={() => onToggleCerrado(d)}
                title={cerrado?.motivo ?? undefined}
                className={`aspect-square border-b border-r border-border p-1.5 text-left transition-colors last:border-r-0 sm:p-2 ${
                  enMes ? "" : "opacity-40"
                } ${
                  cerrado
                    ? "bg-danger-surface hover:bg-danger-surface"
                    : "hover:bg-surface-muted"
                }`}
              >
                <span
                  className={`flex h-6 w-6 items-center justify-center rounded-full text-sm sm:h-7 sm:w-7 ${
                    isToday(d)
                      ? "bg-brand font-semibold text-brand-foreground"
                      : cerrado
                        ? "font-semibold text-danger"
                        : "text-foreground"
                  }`}
                >
                  {d.getDate()}
                </span>
                {cerrado && (
                  <span className="mt-1 block truncate text-[10px] font-medium text-danger sm:text-xs">
                    Cerrado
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
