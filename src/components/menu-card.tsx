import Link from "next/link";
import Image from "next/image";
import { formatPrecio } from "@/lib/format";
import { ReactionBar } from "@/components/reaction-bar";

export function MenuCard({
  id,
  nombre,
  descripcion,
  precio,
  imagenUrl,
  agotado,
}: {
  id: string;
  nombre: string;
  descripcion?: string | null;
  precio: string;
  imagenUrl?: string | null;
  agotado?: boolean;
}) {
  return (
    <li className="overflow-hidden rounded-xl border border-border bg-surface shadow-sm transition-shadow hover:shadow-md">
      {imagenUrl && (
        <div className="relative h-40 w-full">
          <Image
            src={imagenUrl}
            alt={nombre}
            fill
            className="object-cover"
            sizes="(max-width: 640px) 100vw, 640px"
          />
          {agotado && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/40">
              <span className="rounded-full bg-surface px-3 py-1 text-sm font-semibold text-danger">
                Agotado
              </span>
            </div>
          )}
        </div>
      )}
      <div className="p-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="font-heading text-lg font-medium">{nombre}</h3>
            {descripcion && (
              <p className="mt-1 text-sm text-muted">{descripcion}</p>
            )}
          </div>
          <span className="whitespace-nowrap font-heading text-lg font-semibold text-brand">
            {formatPrecio(precio)}
          </span>
        </div>
        {agotado ? (
          <span className="mt-4 inline-flex items-center justify-center rounded-lg bg-surface-muted px-4 py-2 text-sm font-semibold text-muted">
            Sin cupos disponibles
          </span>
        ) : (
          <Link
            href={`/agendar/${id}`}
            className="mt-4 inline-flex items-center justify-center rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-brand-foreground transition-colors hover:bg-brand-hover"
          >
            Agendar pedido
          </Link>
        )}
        <div className="mt-3 border-t border-border pt-3">
          <ReactionBar menuId={id} />
        </div>
      </div>
    </li>
  );
}
