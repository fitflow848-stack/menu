"use client";

import { useEffect, useState } from "react";
import { getTelefonoRecordado, guardarTelefono } from "@/lib/client-identity";

const EMOJIS = ["❤️", "👍", "😋"] as const;

export function ReactionBar({ menuId }: { menuId: string }) {
  const [conteos, setConteos] = useState<Record<string, number>>({});
  const [reaccionadas, setReaccionadas] = useState<Set<string>>(new Set());
  const [pidiendoTelefono, setPidiendoTelefono] = useState<string | null>(null);
  const [telefono, setTelefono] = useState("");

  useEffect(() => {
    fetch(`/api/menus/${menuId}/reacciones`)
      .then((res) => res.json())
      .then(setConteos)
      .catch(() => {});
  }, [menuId]);

  const enviarReaccion = async (emoji: string, tel: string) => {
    setConteos((prev) => ({ ...prev, [emoji]: (prev[emoji] ?? 0) + 1 }));
    setReaccionadas((prev) => new Set(prev).add(emoji));

    const res = await fetch(`/api/menus/${menuId}/reacciones`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ emoji, telefono: tel }),
    });

    if (!res.ok) {
      setConteos((prev) => ({ ...prev, [emoji]: Math.max((prev[emoji] ?? 1) - 1, 0) }));
      setReaccionadas((prev) => {
        const next = new Set(prev);
        next.delete(emoji);
        return next;
      });
    }
  };

  const onClickEmoji = (emoji: string) => {
    if (reaccionadas.has(emoji)) return;
    const tel = getTelefonoRecordado();
    if (tel) {
      enviarReaccion(emoji, tel);
    } else {
      setPidiendoTelefono(emoji);
    }
  };

  const onConfirmarTelefono = (e: React.FormEvent) => {
    e.preventDefault();
    if (telefono.length < 6 || !pidiendoTelefono) return;
    guardarTelefono(telefono);
    enviarReaccion(pidiendoTelefono, telefono);
    setPidiendoTelefono(null);
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      {EMOJIS.map((emoji) => (
        <button
          key={emoji}
          type="button"
          onClick={() => onClickEmoji(emoji)}
          disabled={reaccionadas.has(emoji)}
          className={`flex items-center gap-1 rounded-full border px-2.5 py-1 text-sm transition-transform active:scale-90 ${
            reaccionadas.has(emoji)
              ? "border-brand bg-surface-muted"
              : "border-border bg-surface hover:bg-surface-muted"
          }`}
        >
          <span>{emoji}</span>
          {conteos[emoji] ? (
            <span className="tabular-nums text-xs text-muted">
              {conteos[emoji]}
            </span>
          ) : null}
        </button>
      ))}

      {pidiendoTelefono && (
        <form
          onSubmit={onConfirmarTelefono}
          className="flex w-full items-center gap-2 pt-1"
        >
          <input
            autoFocus
            placeholder="Tu telefono"
            value={telefono}
            onChange={(e) => setTelefono(e.target.value)}
            className="flex-1 rounded-lg border border-border bg-background px-2.5 py-1 text-sm focus:border-brand focus:outline-none"
          />
          <button
            type="submit"
            className="rounded-lg bg-brand px-3 py-1 text-sm font-medium text-brand-foreground hover:bg-brand-hover"
          >
            OK
          </button>
        </form>
      )}
    </div>
  );
}
