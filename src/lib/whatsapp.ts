function buildWaLink(phone: string, message: string) {
  const digits = phone.replace(/\D/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function buildClienteWhatsappLink(params: {
  telefono: string;
  menuNombre: string;
  horarioEntrega: Date;
  tipoEntrega: string;
}) {
  const horario = params.horarioEntrega.toLocaleString("es-PE", {
    dateStyle: "medium",
    timeStyle: "short",
  });
  const message = `Hola, quiero confirmar mi pedido de "${params.menuNombre}" para el ${horario} (${params.tipoEntrega}).`;
  return buildWaLink(params.telefono, message);
}

export function buildAdminWhatsappLink(params: {
  clienteNombre: string;
  menuNombre: string;
  horarioEntrega: Date;
  tipoEntrega: string;
}) {
  const adminNumber = process.env.WHATSAPP_ADMIN_NUMBER;
  if (!adminNumber) return null;

  const horario = params.horarioEntrega.toLocaleString("es-PE", {
    dateStyle: "medium",
    timeStyle: "short",
  });
  const message = `Nuevo pedido: ${params.clienteNombre} - "${params.menuNombre}" - ${horario} (${params.tipoEntrega}).`;
  return buildWaLink(adminNumber, message);
}
