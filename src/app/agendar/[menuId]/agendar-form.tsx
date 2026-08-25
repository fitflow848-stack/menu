"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useRouter } from "next/navigation";
import { useState } from "react";

const formSchema = z.object({
  nombre: z.string().min(1, "Ingresa tu nombre"),
  apellido: z.string().min(1, "Ingresa tu apellido"),
  telefono: z.string().min(6, "Ingresa un telefono valido"),
  email: z.string().email("Email invalido").optional().or(z.literal("")),
  fecha: z.string().min(1, "Elige una fecha"),
  hora: z.string().min(1, "Elige una hora"),
  tipoEntrega: z.enum(["RECOJO", "DELIVERY"]),
  direccion: z.string().optional(),
  notas: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

const inputClass =
  "mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-foreground placeholder:text-muted focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20";
const labelClass = "block text-sm font-medium";
const errorClass = "mt-1 text-sm text-danger";

export default function AgendarForm({ menuId }: { menuId: string }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { tipoEntrega: "RECOJO" },
  });

  const tipoEntrega = watch("tipoEntrega");

  const onBlurTelefono = async () => {
    const telefono = getValues("telefono");
    if (telefono.length < 6) return;

    const res = await fetch(
      `/api/clientes/buscar?telefono=${encodeURIComponent(telefono)}`
    );
    if (!res.ok) return;
    const cliente = await res.json();
    if (!cliente) return;

    if (!getValues("nombre") && cliente.nombre) setValue("nombre", cliente.nombre);
    if (!getValues("apellido") && cliente.apellido)
      setValue("apellido", cliente.apellido);
    if (!getValues("email") && cliente.email) setValue("email", cliente.email);
    if (!getValues("direccion") && cliente.direccion)
      setValue("direccion", cliente.direccion);
  };

  const onSubmit = async (values: FormValues) => {
    setError(null);
    const horarioEntrega = new Date(`${values.fecha}T${values.hora}`).toISOString();

    const res = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        menuId,
        nombre: values.nombre,
        apellido: values.apellido,
        telefono: values.telefono,
        email: values.email,
        horarioEntrega,
        tipoEntrega: values.tipoEntrega,
        direccion: values.direccion,
        notas: values.notas,
      }),
    });

    if (!res.ok) {
      setError("No se pudo agendar el pedido. Intenta nuevamente.");
      return;
    }

    const data = await res.json();
    router.push(`/pedido/confirmacion/${data.order.id}`);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className={labelClass}>Nombre</label>
          <input {...register("nombre")} className={inputClass} />
          {errors.nombre && <p className={errorClass}>{errors.nombre.message}</p>}
        </div>
        <div>
          <label className={labelClass}>Apellido</label>
          <input {...register("apellido")} className={inputClass} />
          {errors.apellido && (
            <p className={errorClass}>{errors.apellido.message}</p>
          )}
        </div>
      </div>

      <div>
        <label className={labelClass}>Telefono (WhatsApp)</label>
        <input
          {...register("telefono", { onBlur: onBlurTelefono })}
          placeholder="51999999999"
          className={inputClass}
        />
        {errors.telefono && (
          <p className={errorClass}>{errors.telefono.message}</p>
        )}
      </div>

      <div>
        <label className={labelClass}>Email (opcional)</label>
        <input {...register("email")} className={inputClass} />
        {errors.email && <p className={errorClass}>{errors.email.message}</p>}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className={labelClass}>Fecha</label>
          <input type="date" {...register("fecha")} className={inputClass} />
          {errors.fecha && <p className={errorClass}>{errors.fecha.message}</p>}
        </div>
        <div>
          <label className={labelClass}>Hora</label>
          <input type="time" {...register("hora")} className={inputClass} />
          {errors.hora && <p className={errorClass}>{errors.hora.message}</p>}
        </div>
      </div>

      <div>
        <label className={labelClass}>Tipo de entrega</label>
        <select {...register("tipoEntrega")} className={inputClass}>
          <option value="RECOJO">Recojo en tienda</option>
          <option value="DELIVERY">Delivery</option>
        </select>
      </div>

      {tipoEntrega === "DELIVERY" && (
        <div>
          <label className={labelClass}>Direccion</label>
          <input {...register("direccion")} className={inputClass} />
        </div>
      )}

      <div>
        <label className={labelClass}>Notas (opcional)</label>
        <textarea {...register("notas")} className={inputClass} rows={2} />
      </div>

      {error && <p className={errorClass}>{error}</p>}

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full rounded-lg bg-brand px-4 py-2.5 font-semibold text-brand-foreground transition-colors hover:bg-brand-hover disabled:opacity-60"
      >
        {isSubmitting ? "Agendando..." : "Confirmar pedido"}
      </button>

      <p className="text-center text-xs text-muted">
        Pago al recoger/recibir el pedido.
      </p>
    </form>
  );
}
