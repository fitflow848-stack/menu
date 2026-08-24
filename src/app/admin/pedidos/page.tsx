import PedidosAdmin from "./pedidos-admin";

export default function AdminPedidosPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold">Pedidos</h1>
      <PedidosAdmin />
    </div>
  );
}
