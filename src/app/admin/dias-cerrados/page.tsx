import DiasCerradosAdmin from "./dias-cerrados-admin";

export default function DiasCerradosPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-semibold">
          Dias cerrados (feriados)
        </h1>
        <p className="mt-1 text-sm text-muted">
          Marca un dia como cerrado para que los clientes vean el aviso y no
          puedan agendar pedidos, sin necesidad de borrar el menu.
        </p>
      </div>
      <DiasCerradosAdmin />
    </div>
  );
}
