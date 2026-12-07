-- CreateTable
CREATE TABLE "cartoes_credito" (
    "id" SERIAL NOT NULL,
    "nome" VARCHAR(100) NOT NULL,
    "limite" DECIMAL(10,2) NOT NULL,
    "dia_fechamento" INTEGER NOT NULL,
    "dia_vencimento" INTEGER NOT NULL,
    "cor" VARCHAR(7),
    "usuario_id" INTEGER NOT NULL,
    "criado_em" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "cartoes_credito_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "compras_cartao" (
    "id" SERIAL NOT NULL,
    "descricao" VARCHAR(255) NOT NULL,
    "valor_total" DECIMAL(10,2) NOT NULL,
    "total_parcelas" INTEGER NOT NULL DEFAULT 1,
    "data_compra" DATE NOT NULL,
    "cartao_id" INTEGER NOT NULL,
    "categoria_id" INTEGER NOT NULL,
    "usuario_id" INTEGER NOT NULL,
    "criado_em" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "compras_cartao_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "parcelas_cartao" (
    "id" SERIAL NOT NULL,
    "numero_parcela" INTEGER NOT NULL,
    "valor" DECIMAL(10,2) NOT NULL,
    "mes_fatura" INTEGER NOT NULL,
    "ano_fatura" INTEGER NOT NULL,
    "paga" BOOLEAN NOT NULL DEFAULT false,
    "compra_id" INTEGER NOT NULL,
    "cartao_id" INTEGER NOT NULL,
    "usuario_id" INTEGER NOT NULL,
    "criado_em" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "parcelas_cartao_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "faturas_cartao" (
    "id" SERIAL NOT NULL,
    "cartao_id" INTEGER NOT NULL,
    "mes" INTEGER NOT NULL,
    "ano" INTEGER NOT NULL,
    "paga" BOOLEAN NOT NULL DEFAULT false,
    "data_pagamento" DATE,
    "valor_pago" DECIMAL(10,2),
    "movimentacao_id" INTEGER,
    "usuario_id" INTEGER NOT NULL,
    "criado_em" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "faturas_cartao_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "cartoes_credito_usuario_id_idx" ON "cartoes_credito"("usuario_id");

-- CreateIndex
CREATE INDEX "compras_cartao_usuario_id_idx" ON "compras_cartao"("usuario_id");

-- CreateIndex
CREATE INDEX "compras_cartao_cartao_id_idx" ON "compras_cartao"("cartao_id");

-- CreateIndex
CREATE INDEX "compras_cartao_categoria_id_idx" ON "compras_cartao"("categoria_id");

-- CreateIndex
CREATE INDEX "parcelas_cartao_cartao_id_ano_fatura_mes_fatura_idx" ON "parcelas_cartao"("cartao_id", "ano_fatura", "mes_fatura");

-- CreateIndex
CREATE INDEX "parcelas_cartao_usuario_id_idx" ON "parcelas_cartao"("usuario_id");

-- CreateIndex
CREATE INDEX "parcelas_cartao_compra_id_idx" ON "parcelas_cartao"("compra_id");

-- CreateIndex
CREATE UNIQUE INDEX "faturas_cartao_movimentacao_id_key" ON "faturas_cartao"("movimentacao_id");

-- CreateIndex
CREATE INDEX "faturas_cartao_usuario_id_idx" ON "faturas_cartao"("usuario_id");

-- CreateIndex
CREATE UNIQUE INDEX "faturas_cartao_cartao_id_ano_mes_key" ON "faturas_cartao"("cartao_id", "ano", "mes");

-- AddForeignKey
ALTER TABLE "cartoes_credito" ADD CONSTRAINT "cartoes_credito_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "compras_cartao" ADD CONSTRAINT "compras_cartao_cartao_id_fkey" FOREIGN KEY ("cartao_id") REFERENCES "cartoes_credito"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "compras_cartao" ADD CONSTRAINT "compras_cartao_categoria_id_fkey" FOREIGN KEY ("categoria_id") REFERENCES "categorias"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "compras_cartao" ADD CONSTRAINT "compras_cartao_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "parcelas_cartao" ADD CONSTRAINT "parcelas_cartao_compra_id_fkey" FOREIGN KEY ("compra_id") REFERENCES "compras_cartao"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "parcelas_cartao" ADD CONSTRAINT "parcelas_cartao_cartao_id_fkey" FOREIGN KEY ("cartao_id") REFERENCES "cartoes_credito"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "parcelas_cartao" ADD CONSTRAINT "parcelas_cartao_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "faturas_cartao" ADD CONSTRAINT "faturas_cartao_cartao_id_fkey" FOREIGN KEY ("cartao_id") REFERENCES "cartoes_credito"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "faturas_cartao" ADD CONSTRAINT "faturas_cartao_movimentacao_id_fkey" FOREIGN KEY ("movimentacao_id") REFERENCES "movimentacoes"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "faturas_cartao" ADD CONSTRAINT "faturas_cartao_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;
