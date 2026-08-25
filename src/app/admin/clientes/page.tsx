import ClientesAdmin from "./clientes-admin";

export default function AdminClientesPage() {
  return (
    <div className="space-y-6">
      <h1 className="font-heading text-2xl font-semibold">Clientes</h1>
      <ClientesAdmin />
    </div>
  );
}
