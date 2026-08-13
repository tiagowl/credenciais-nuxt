-- CreateTable
CREATE TABLE "Usuario" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "emailNormalizado" TEXT NOT NULL,
    "senhaHash" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Usuario_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Sessao" (
    "token" TEXT NOT NULL,
    "usuarioId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiresAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Sessao_pkey" PRIMARY KEY ("token")
);

-- CreateIndex
CREATE UNIQUE INDEX "Usuario_email_key" ON "Usuario"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Usuario_emailNormalizado_key" ON "Usuario"("emailNormalizado");

-- CreateIndex
CREATE INDEX "Sessao_usuarioId_idx" ON "Sessao"("usuarioId");

-- AlterTable: vincula os conjuntos existentes ao usuário seed antes de tornar o campo obrigatório
ALTER TABLE "Conjunto" ADD COLUMN "usuarioId" TEXT;

INSERT INTO "Usuario" ("id", "email", "emailNormalizado", "senhaHash", "createdAt", "updatedAt")
VALUES (
  'cm_auth_usuario_seed',
  'winkellandi123@gmail.com',
  'winkellandi123@gmail.com',
  'scrypt$16384$8$1$4ITukmX6R25oz2ovUxTHxA==$FJgxDtnxQg7VfuwQyYsvZgbLSiJ9n0t0Rz3ZGB8oR+AJaLM0mRLQAm4e+JR/tatn++Lh0XLP2Fz1H9hJ9tjrdg==',
  CURRENT_TIMESTAMP,
  CURRENT_TIMESTAMP
)
ON CONFLICT ("email") DO NOTHING;

UPDATE "Conjunto"
SET "usuarioId" = (SELECT "id" FROM "Usuario" WHERE "emailNormalizado" = 'winkellandi123@gmail.com')
WHERE "usuarioId" IS NULL;

ALTER TABLE "Conjunto" ALTER COLUMN "usuarioId" SET NOT NULL;

-- CreateIndex
CREATE INDEX "Conjunto_usuarioId_idx" ON "Conjunto"("usuarioId");

-- DropIndex
DROP INDEX "Conjunto_nomeNormalizado_key";

-- CreateIndex
CREATE UNIQUE INDEX "Conjunto_usuarioId_nomeNormalizado_key" ON "Conjunto"("usuarioId", "nomeNormalizado");

-- AddForeignKey
ALTER TABLE "Sessao" ADD CONSTRAINT "Sessao_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "Usuario"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Conjunto" ADD CONSTRAINT "Conjunto_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "Usuario"("id") ON DELETE CASCADE ON UPDATE CASCADE;
