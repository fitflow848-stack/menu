import CocinaView from "./cocina-view";

export default function CocinaPage() {
  return (
    <div className="space-y-6">
      <h1 className="font-heading text-2xl font-semibold">
        Vista de cocina - Hoy
      </h1>
      <CocinaView />
    </div>
  );
}
