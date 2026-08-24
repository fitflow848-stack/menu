-- CreateTable
CREATE TABLE "DiaCerrado" (
    "id" TEXT NOT NULL,
    "fecha" DATE NOT NULL,
    "motivo" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "DiaCerrado_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "DiaCerrado_fecha_key" ON "DiaCerrado"("fecha");
