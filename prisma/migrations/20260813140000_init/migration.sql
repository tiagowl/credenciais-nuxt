-- CreateTable
CREATE TABLE "Conjunto" (
    "id" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "nomeNormalizado" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Conjunto_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Chave" (
    "id" TEXT NOT NULL,
    "conjuntoId" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "nomeNormalizado" TEXT NOT NULL,
    "valor" TEXT NOT NULL DEFAULT '',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Chave_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Conjunto_nomeNormalizado_key" ON "Conjunto"("nomeNormalizado");

-- CreateIndex
CREATE INDEX "Chave_conjuntoId_idx" ON "Chave"("conjuntoId");

-- CreateIndex
CREATE UNIQUE INDEX "Chave_conjuntoId_nomeNormalizado_key" ON "Chave"("conjuntoId", "nomeNormalizado");

-- AddForeignKey
ALTER TABLE "Chave" ADD CONSTRAINT "Chave_conjuntoId_fkey" FOREIGN KEY ("conjuntoId") REFERENCES "Conjunto"("id") ON DELETE CASCADE ON UPDATE CASCADE;
