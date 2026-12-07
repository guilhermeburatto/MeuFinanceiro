import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { CATEGORIAS_PADRAO } from '../src/constants/categoriasPadrao.js';

const prisma = new PrismaClient();

const USUARIO_DEMO = {
  nome: 'Usuário Demo',
  email: 'demo@meufinanceiro.com',
  senhaPlana: 'demo1234',
};

const CARTAO_DEMO = {
  nome: 'Cartão Demo',
  limite: 3000.0,
  diaFechamento: 5,
  diaVencimento: 12,
  cor: '#805AD5',
};

async function main() {
  console.log('🌱 Iniciando o seed de usuário demo, categorias e cartão...');

  const senhaHash = await bcrypt.hash(USUARIO_DEMO.senhaPlana, 10);

  const usuarioDemo = await prisma.usuario.upsert({
    where: { email: USUARIO_DEMO.email },
    update: {},
    create: {
      nome: USUARIO_DEMO.nome,
      email: USUARIO_DEMO.email,
      senhaHash,
    },
  });

  console.log(`👤 Usuário demo pronto: ${usuarioDemo.email} (ID ${usuarioDemo.id})`);

  for (const categoria of CATEGORIAS_PADRAO) {
    const existe = await prisma.categoria.findFirst({
      where: {
        nome: categoria.nome,
        tipo: categoria.tipo,
        usuarioId: usuarioDemo.id,
      },
    });

    if (!existe) {
      await prisma.categoria.create({
        data: {
          ...categoria,
          usuarioId: usuarioDemo.id,
        },
      });
      console.log(`  + Categoria criada: [${categoria.tipo}] ${categoria.nome}`);
    } else {
      console.log(`  ~ Categoria já existe: [${categoria.tipo}] ${categoria.nome}`);
    }
  }

  const cartaoExiste = await prisma.cartaoCredito.findFirst({
    where: {
      nome: CARTAO_DEMO.nome,
      usuarioId: usuarioDemo.id,
    },
  });

  if (!cartaoExiste) {
    await prisma.cartaoCredito.create({
      data: {
        ...CARTAO_DEMO,
        usuarioId: usuarioDemo.id,
      },
    });
    console.log(`  + Cartão criado: ${CARTAO_DEMO.nome} (Limite R$ ${CARTAO_DEMO.limite.toFixed(2)})`);
  } else {
    console.log(`  ~ Cartão já existe: ${CARTAO_DEMO.nome}`);
  }

  console.log('✅ Seed finalizado com sucesso!');
  console.log(`🔑 Credenciais demo -> E-mail: ${USUARIO_DEMO.email} | Senha: ${USUARIO_DEMO.senhaPlana}`);
}

main()
  .catch((e) => {
    console.error('❌ Erro durante a execução do seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
