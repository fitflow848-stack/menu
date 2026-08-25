import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import PollVote from "./poll-vote";

export const dynamic = "force-dynamic";

export default async function EncuestaPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const poll = await prisma.poll.findUnique({ where: { id } });

  if (!poll) {
    notFound();
  }

  return (
    <>
      <SiteHeader />
      <main className="flex-1 mx-auto w-full max-w-md px-4 py-10">
        <div className="rounded-xl border border-border bg-surface p-5 shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wide text-muted">
            Encuesta
          </p>
          <h1 className="mt-1 font-heading text-xl font-medium">{poll.titulo}</h1>
          {poll.descripcion && (
            <p className="mt-1 text-sm text-muted">{poll.descripcion}</p>
          )}
        </div>

        <div className="mt-6">
          <PollVote pollId={poll.id} abierta={poll.estado === "ABIERTA"} />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
