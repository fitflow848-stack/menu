import { Resend } from "resend";

const resend = process.env.RESEND_API_KEY
  ? new Resend(process.env.RESEND_API_KEY)
  : null;

export async function sendOrderConfirmationEmails(params: {
  clienteEmail?: string | null;
  clienteNombre: string;
  menuNombre: string;
  horarioEntrega: Date;
  tipoEntrega: string;
}) {
  if (!resend) {
    console.warn("RESEND_API_KEY no configurado; se omite el envio de email.");
    return;
  }

  const from = process.env.NOTIFICATION_EMAIL_FROM;
  const adminEmail = process.env.ADMIN_NOTIFICATION_EMAIL;
  const horario = params.horarioEntrega.toLocaleString("es-PE", {
    dateStyle: "medium",
    timeStyle: "short",
  });

  if (params.clienteEmail) {
    await resend.emails.send({
      from: from!,
      to: params.clienteEmail,
      subject: "Confirmacion de tu pedido",
      text: `Hola ${params.clienteNombre}, tu pedido de "${params.menuNombre}" quedo agendado para el ${horario} (${params.tipoEntrega}). Pago al recibir.`,
    });
  }

  if (adminEmail) {
    await resend.emails.send({
      from: from!,
      to: adminEmail,
      subject: "Nuevo pedido agendado",
      text: `${params.clienteNombre} agendo "${params.menuNombre}" para el ${horario} (${params.tipoEntrega}).`,
    });
  }
}
