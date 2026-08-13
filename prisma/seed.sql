-- =====================================================================
-- Credenciais Nuxt — Seed (usuário + dados de teste)
--  * Cria o usuário padrão (winkellandi123@gmail.com).
--  * Vincula os conjuntos/chaves existentes a este usuário.
--  * Insere dados de exemplo (idempotente: não apaga nem duplica).
--
-- Como executar:
--   npm run db:seed
--   (ou) npx prisma db execute --file ./prisma/seed.sql --schema ./prisma/schema.prisma
-- =====================================================================

-- ---------------------------------------------------------------------
-- Usuário padrão (email: winkellandi123@gmail.com / senha: Winkell@ndi123)
-- ---------------------------------------------------------------------
INSERT INTO "Usuario" ("id", "email", "emailNormalizado", "senhaHash", "createdAt", "updatedAt")
SELECT
  'cm_auth_usuario_seed',
  'winkellandi123@gmail.com',
  'winkellandi123@gmail.com',
  'scrypt$16384$8$1$4ITukmX6R25oz2ovUxTHxA==$FJgxDtnxQg7VfuwQyYsvZgbLSiJ9n0t0Rz3ZGB8oR+AJaLM0mRLQAm4e+JR/tatn++Lh0XLP2Fz1H9hJ9tjrdg==',
  CURRENT_TIMESTAMP,
  CURRENT_TIMESTAMP
WHERE NOT EXISTS (
  SELECT 1 FROM "Usuario" WHERE "emailNormalizado" = 'winkellandi123@gmail.com'
);

-- ---------------------------------------------------------------------
-- Vincular dados existentes ao usuário
-- ---------------------------------------------------------------------
UPDATE "Conjunto"
SET "usuarioId" = (SELECT "id" FROM "Usuario" WHERE "emailNormalizado" = 'winkellandi123@gmail.com')
WHERE "usuarioId" IS NULL;

-- ---------------------------------------------------------------------
-- Conjuntos de exemplo
-- ---------------------------------------------------------------------
INSERT INTO "Conjunto" ("id", "usuarioId", "nome", "nomeNormalizado", "createdAt", "updatedAt")
SELECT c."id", u."id", c."nome", c."nomeNormalizado", c."createdAt"::timestamp, c."updatedAt"::timestamp
FROM (
  VALUES
    ('cnj_001_api_stripe', 'API Stripe', 'api stripe', '2026-08-10T09:00:00.000Z', '2026-08-10T09:00:00.000Z'),
    ('cnj_002_github', 'GitHub Tokens', 'github tokens', '2026-08-11T14:30:00.000Z', '2026-08-11T14:30:00.000Z'),
    ('cnj_003_aws', 'AWS Credenciais', 'aws credenciais', '2026-08-12T08:15:00.000Z', '2026-08-12T08:15:00.000Z'),
    ('cnj_004_smtp', 'SMTP / E-mail', 'smtp / e-mail', '2026-08-12T16:45:00.000Z', '2026-08-12T16:45:00.000Z'),
    ('cnj_005_database', 'Banco de Dados', 'banco de dados', '2026-08-13T10:00:00.000Z', '2026-08-13T10:00:00.000Z')
) AS c ("id", "nome", "nomeNormalizado", "createdAt", "updatedAt")
JOIN "Usuario" u ON u."emailNormalizado" = 'winkellandi123@gmail.com'
ON CONFLICT ("usuarioId", "nomeNormalizado") DO NOTHING;

-- ---------------------------------------------------------------------
-- Chaves de exemplo
-- ---------------------------------------------------------------------
INSERT INTO "Chave" ("id", "conjuntoId", "nome", "nomeNormalizado", "valor", "createdAt", "updatedAt")
SELECT c."id", c."conjuntoId", c."nome", c."nomeNormalizado", c."valor", c."createdAt"::timestamp, c."updatedAt"::timestamp
FROM (
  VALUES
    -- API Stripe
    ('chv_001_stripe_pk', 'cnj_001_api_stripe', 'STRIPE_PUBLISHABLE_KEY', 'stripe_publishable_key', 'pk_test_51HxY2oTestPublishable', '2026-08-10T09:05:00.000Z', '2026-08-10T09:05:00.000Z'),
    ('chv_002_stripe_sk', 'cnj_001_api_stripe', 'STRIPE_SECRET_KEY', 'stripe_secret_key', 'sk_test_51HxY2oSecretKeyOnlyForLocal', '2026-08-10T09:05:00.000Z', '2026-08-10T09:05:00.000Z'),
    ('chv_003_stripe_whsec', 'cnj_001_api_stripe', 'STRIPE_WEBHOOK_SECRET', 'stripe_webhook_secret', 'whsec_c19d8b2d9f4a7e0b3f6c8a1d5e9b7f4c', '2026-08-10T09:05:00.000Z', '2026-08-10T09:05:00.000Z'),
    -- GitHub Tokens
    ('chv_004_gh_classic', 'cnj_002_github', 'GITHUB_TOKEN_CLASSIC', 'github_token_classic', 'ghp_ExampleClassicTokenDoNotCommit123', '2026-08-11T14:35:00.000Z', '2026-08-11T14:35:00.000Z'),
    ('chv_005_gh_fine', 'cnj_002_github', 'GITHUB_TOKEN_FINE_GRAINED', 'github_token_fine_grained', 'github_pat_11ABCxFineGrainedToken_9876', '2026-08-11T14:35:00.000Z', '2026-08-11T14:35:00.000Z'),
    ('chv_006_gh_org', 'cnj_002_github', 'GITHUB_ORG_MY_TEAM', 'github_org_my_team', 'minha-organizacao', '2026-08-11T14:35:00.000Z', '2026-08-11T14:35:00.000Z'),
    -- AWS Credenciais
    ('chv_007_aws_key', 'cnj_003_aws', 'AWS_ACCESS_KEY_ID', 'aws_access_key_id', 'AKIAIOSFODNN7EXAMPLE', '2026-08-12T08:20:00.000Z', '2026-08-12T08:20:00.000Z'),
    ('chv_008_aws_secret', 'cnj_003_aws', 'AWS_SECRET_ACCESS_KEY', 'aws_secret_access_key', 'wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY', '2026-08-12T08:20:00.000Z', '2026-08-12T08:20:00.000Z'),
    ('chv_009_aws_region', 'cnj_003_aws', 'AWS_REGION', 'aws_region', 'sa-east-1', '2026-08-12T08:20:00.000Z', '2026-08-12T08:20:00.000Z'),
    -- SMTP / E-mail
    ('chv_010_smtp_host', 'cnj_004_smtp', 'SMTP_HOST', 'smtp_host', 'smtp.gmail.com', '2026-08-12T16:50:00.000Z', '2026-08-12T16:50:00.000Z'),
    ('chv_011_smtp_user', 'cnj_004_smtp', 'SMTP_USER', 'smtp_user', 'no-reply@example.com', '2026-08-12T16:50:00.000Z', '2026-08-12T16:50:00.000Z'),
    ('chv_012_smtp_pass', 'cnj_004_smtp', 'SMTP_PASS', 'smtp_pass', 'app-specific-password-test-1234', '2026-08-12T16:50:00.000Z', '2026-08-12T16:50:00.000Z'),
    -- Banco de Dados
    ('chv_013_db_url', 'cnj_005_database', 'DATABASE_URL', 'database_url', 'postgresql://user:pass@localhost:5432/app', '2026-08-13T10:05:00.000Z', '2026-08-13T10:05:00.000Z'),
    ('chv_014_db_redis', 'cnj_005_database', 'REDIS_URL', 'redis_url', 'redis://localhost:6379', '2026-08-13T10:05:00.000Z', '2026-08-13T10:05:00.000Z')
) AS c ("id", "conjuntoId", "nome", "nomeNormalizado", "valor", "createdAt", "updatedAt")
ON CONFLICT ("conjuntoId", "nomeNormalizado") DO NOTHING;
