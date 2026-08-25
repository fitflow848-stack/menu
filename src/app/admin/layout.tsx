import Link from "next/link";
import { auth, signOut } from "@/lib/auth";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  return (
    <div className="flex min-h-full flex-1 flex-col">
      {session && (
        <nav className="border-b border-border bg-surface">
          <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-3 px-4 py-3">
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
              <span className="font-heading font-semibold">
                🍽️ Panel admin
              </span>
              <div className="flex flex-wrap gap-4 text-sm font-medium text-muted">
                <Link href="/admin" className="hover:text-brand">
                  Dashboard
                </Link>
                <Link href="/admin/menus" className="hover:text-brand">
                  Menus
                </Link>
                <Link href="/admin/encuestas" className="hover:text-brand">
                  Encuestas
                </Link>
                <Link href="/admin/dias-cerrados" className="hover:text-brand">
                  Dias cerrados
                </Link>
                <Link href="/admin/pedidos" className="hover:text-brand">
                  Pedidos
                </Link>
                <Link href="/admin/clientes" className="hover:text-brand">
                  Clientes
                </Link>
                <Link href="/admin/cocina" className="hover:text-brand">
                  Cocina
                </Link>
                <Link href="/admin/reportes" className="hover:text-brand">
                  Reportes
                </Link>
              </div>
            </div>
            <form
              action={async () => {
                "use server";
                await signOut({ redirectTo: "/admin/login" });
              }}
            >
              <button
                type="submit"
                className="text-sm text-muted underline hover:text-brand"
              >
                Cerrar sesion
              </button>
            </form>
          </div>
        </nav>
      )}
      <div className="mx-auto w-full max-w-4xl flex-1 px-4 py-8">
        {children}
      </div>
    </div>
  );
}
