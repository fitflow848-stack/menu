# Menu del Dia

App para gestionar el menu del dia (o de la semana) y permitir que los clientes agenden pedidos, con panel administrativo.

## Stack

- Next.js (App Router) + TypeScript + Tailwind
- Prisma + PostgreSQL
- NextAuth (login solo para el admin)
- Vercel Blob (fotos de menu)
- Resend (emails de confirmacion)

## Desarrollo local

```bash
npm install
npx prisma migrate dev
npm run dev
```

Copia `.env.example`-como variables a tu propio `.env` (ver seccion de abajo) antes de correr la app.

## Variables de entorno

- `DATABASE_URL` - conexion a Postgres
- `NEXTAUTH_SECRET`, `NEXTAUTH_URL`
- `ADMIN_EMAIL`, `ADMIN_PASSWORD` - usadas por `npx prisma db seed` para crear el admin inicial
- `RESEND_API_KEY`, `NOTIFICATION_EMAIL_FROM`, `ADMIN_NOTIFICATION_EMAIL`
- `WHATSAPP_ADMIN_NUMBER`
- `BLOB_READ_WRITE_TOKEN` - Vercel Blob, para subir fotos de menu

## Funcionalidades

- Landing publica con el menu del dia y de la semana
- Agendamiento de pedidos (sin necesidad de cuenta) con confirmacion por WhatsApp/email
- Panel admin: CRUD de menus (con fotos y cupo maximo), gestion de pedidos, vista de cocina, reportes, dias cerrados (feriados)

## Deploy

Pensado para desplegar en Vercel con Vercel Postgres y Vercel Blob.
