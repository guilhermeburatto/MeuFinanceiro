import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { CATEGORIAS_PADRAO } from '../src/constants/categoriasPadrao.js';

const prisma = new PrismaClient();

const USUARIO_DEMO = {
  nome: 'Usuário Demo',
  email: 'demo@meufinanceiro.com',
  senhaPlana: 'demo1234',
};

async function main() {
  console.log('🌱 Iniciando o seed de usuário demo e categorias...');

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
