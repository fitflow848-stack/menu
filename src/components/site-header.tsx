import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-10 border-b border-border bg-surface/90 backdrop-blur">
      <div className="mx-auto flex max-w-2xl items-center justify-between px-4 py-4">
        <Link href="/" className="flex items-center gap-2">
          <span className="text-xl">🍽️</span>
          <span className="font-heading text-lg font-semibold">
            Menu del Dia
          </span>
        </Link>
        <nav className="flex gap-4 text-sm font-medium text-muted">
          <Link href="/" className="hover:text-brand">
            Hoy
          </Link>
          <Link href="/semana" className="hover:text-brand">
            Semana
          </Link>
          <Link href="/encuestas" className="hover:text-brand">
            Encuestas
          </Link>
        </nav>
      </div>
    </header>
  );
}
