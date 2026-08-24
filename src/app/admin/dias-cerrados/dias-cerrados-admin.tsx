"use client";

import { useEffect, useState, useCallback } from "react";
import { formatFecha, dateKey } from "@/lib/format";

type DiaCerrado = { fecha: string; motivo: string | null };

function startOfWeek(date: Date) {
  const d = new Date(date);
  const day = d.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  d.setHours(0, 0, 0, 0);
  return d;
}

export default function DiasCerradosAdmin() {
  const [semanaInicio, setSemanaInicio] = useState(() => startOfWeek(new Date()));
  const [diasCerrados, setDiasCerrados] = useState<DiaCerrado[]>([]);

  const cargarDiasCerrados = useCallback(async () => {
    const semanaFin = new Date(semanaInicio);
    semanaFin.setDate(semanaFin.getDate() + 7);
    const params = new URLSearchParams({
      desde: semanaInicio.toISOString(),
      hasta: semanaFin.toISOString(),
    });
    const res = await fetch(`/api/dias-cerrados?${params}`);
    setDiasCerrados(await res.json());
  }, [semanaInicio]);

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

  return (
    <div className="space-y-4">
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
        <span className="font-medium">Semana del {formatFecha(semanaInicio)}</span>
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

      <div className="grid grid-cols-3 gap-2 sm:grid-cols-7">
        {Array.from({ length: 7 }, (_, i) => {
          const d = new Date(semanaInicio);
          d.setDate(d.getDate() + i);
          const key = dateKey(d);
          const cerrado = diasCerrados.find((dc) => dateKey(dc.fecha) === key);
          return (
            <button
              key={key}
              onClick={() => onToggleCerrado(d)}
              title={cerrado?.motivo ?? undefined}
              className={`rounded-lg border p-3 text-center text-sm ${
                cerrado
                  ? "border-danger bg-danger-surface text-danger"
                  : "border-border text-muted hover:bg-surface-muted"
              }`}
            >
              <p className="font-medium capitalize">
                {d.toLocaleDateString("es-PE", { weekday: "short", day: "numeric" })}
              </p>
              <p>{cerrado ? "Cerrado" : "Abierto"}</p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
