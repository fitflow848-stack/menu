import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Badge } from "@/components/ui/badge";

export const dynamic = "force-dynamic";

export default async function EncuestasPage() {
  const polls = await prisma.poll.findMany({
    include: { _count: { select: { votos: true } } },
    orderBy: [{ estado: "asc" }, { createdAt: "desc" }],
  });

  return (
    <>
      <SiteHeader />
      <main className="flex-1 mx-auto w-full max-w-2xl px-4 py-10">
        <header className="mb-8 text-center">
          <h1 className="font-heading text-3xl font-semibold">Encuestas</h1>
          <p className="mt-1 text-muted">Ayudanos a elegir el proximo menu</p>
        </header>

        {polls.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border bg-surface-muted p-10 text-center text-muted">
            <p className="text-3xl">🗳️</p>
            <p className="mt-2">Aun no hay encuestas activas. Vuelve mas tarde.</p>
          </div>
        ) : (
          <ul className="space-y-3">
            {polls.map((poll) => (
              <li key={poll.id}>
                <Link
                  href={`/encuestas/${poll.id}`}
                  className="block rounded-xl border border-border bg-surface p-5 shadow-sm transition-shadow hover:shadow-md"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h2 className="font-heading text-lg font-medium">
                        {poll.titulo}
                      </h2>
                      {poll.descripcion && (
                        <p className="mt-1 text-sm text-muted">{poll.descripcion}</p>
                      )}
                      <p className="mt-1 text-xs text-muted">
                        {poll._count.votos} votos
                      </p>
                    </div>
                    <Badge variant={poll.estado === "ABIERTA" ? "default" : "secondary"}>
                      {poll.estado === "ABIERTA" ? "Vota ahora" : "Cerrada"}
                    </Badge>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </main>
      <SiteFooter />
    </>
  );
}
