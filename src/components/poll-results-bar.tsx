import { Progress } from "@/components/ui/progress";

const MEDALLAS = ["🥇", "🥈", "🥉"];

export function PollResultsBar({
  nombre,
  emoji,
  votos,
  total,
  posicion,
}: {
  nombre: string;
  emoji?: string | null;
  votos: number;
  total: number;
  posicion: number;
}) {
  const porcentaje = total > 0 ? Math.round((votos / total) * 100) : 0;
  const medalla = posicion < 3 ? MEDALLAS[posicion] : null;

  return (
    <div className="space-y-1.5">
      <div className="flex items-baseline justify-between gap-2 text-sm">
        <span className="flex items-center gap-1.5 font-medium">
          {medalla && (
            <span
              className="inline-block text-base"
              style={{
                animation: "poll-medal-in 300ms cubic-bezier(.34,1.56,.64,1) both",
              }}
            >
              {medalla}
            </span>
          )}
          {emoji && <span>{emoji}</span>}
          {nombre}
        </span>
        <span className="tabular-nums text-muted">
          {porcentaje}% <span className="text-xs">({votos})</span>
        </span>
      </div>
      <Progress value={porcentaje} />
    </div>
  );
}
