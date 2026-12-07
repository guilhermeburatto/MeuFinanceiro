import prisma from '../lib/prisma.js';

// Lista todas as categorias do usuário autenticado, com filtro opcional por tipo (?tipo=RECEITA ou ?tipo=DESPESA)
export const listar = async (req, res) => {
  try {
    const { tipo } = req.query;

    const where = { usuarioId: req.usuarioId };
    if (tipo) {
      const tipoNormalizado = tipo.toUpperCase();
      if (!['RECEITA', 'DESPESA'].includes(tipoNormalizado)) {
        return res.status(400).json({
          erro: 'O parâmetro tipo deve ser RECEITA ou DESPESA.'
        });
      }
      where.tipo = tipoNormalizado;
    }

    const categorias = await prisma.categoria.findMany({
      where,
      orderBy: { nome: 'asc' }
    });

    return res.json(categorias);
  } catch (error) {
    console.error('Erro ao listar categorias:', error);
    return res.status(500).json({ erro: 'Erro interno ao buscar categorias.' });
  }
};

// Busca uma categoria específica por ID pertencente ao usuário autenticado
export const buscarPorId = async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      return res.status(400).json({ erro: 'ID inválido.' });
    }

    const categoria = await prisma.categoria.findFirst({
      where: { id, usuarioId: req.usuarioId }
    });

    if (!categoria) {
      return res.status(404).json({ erro: 'Categoria não encontrada.' });
    }

    return res.json(categoria);
  } catch (error) {
    console.error('Erro ao buscar categoria por ID:', error);
    return res.status(500).json({ erro: 'Erro interno ao buscar categoria.' });
  }
};

// Cria uma nova categoria vinculada ao usuário autenticado
export const criar = async (req, res) => {
  try {
    const { nome, tipo, cor, metaMensal } = req.body;

    // Validações de campos obrigatórios
    if (!nome || typeof nome !== 'string' || nome.trim() === '') {
      return res.status(400).json({ erro: 'O campo nome é obrigatório.' });
    }

    if (!tipo || !['RECEITA', 'DESPESA'].includes(tipo.toUpperCase())) {
      return res.status(400).json({ erro: 'O campo tipo é obrigatório e deve ser RECEITA ou DESPESA.' });
    }
    const tipoNormalizado = tipo.toUpperCase();

    // Validação opcional de formato de cor hexadecimal (ex: #FFFFFF)
    let corFormatada = cor;
    if (cor) {
      const regexCorHex = /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/;
      if (!regexCorHex.test(cor)) {
        return res.status(400).json({ erro: 'A cor deve estar no formato hexadecimal válido (ex: #E53E3E).' });
      }
      corFormatada = cor.toUpperCase();
    }

    // Validação opcional da meta mensal (apenas para categorias de DESPESA)
    let metaFormatada = null;
    if (tipoNormalizado === 'DESPESA' && metaMensal !== undefined && metaMensal !== null && metaMensal !== '') {
      const metaNum = parseFloat(metaMensal);
      if (isNaN(metaNum) || metaNum <= 0) {
        return res.status(400).json({ erro: 'A meta mensal deve ser um valor maior que zero.' });
      }
      metaFormatada = Number(metaNum.toFixed(2));
    }

    const novaCategoria = await prisma.categoria.create({
      data: {
        nome: nome.trim(),
        tipo: tipoNormalizado,
        cor: corFormatada || null,
        metaMensal: metaFormatada,
        usuarioId: req.usuarioId
      }
    });

    return res.status(201).json(novaCategoria);
  } catch (error) {
    console.error('Erro ao criar categoria:', error);
    return res.status(500).json({ erro: 'Erro interno ao criar categoria.' });
  }
};

// Atualiza uma categoria existente pertencente ao usuário autenticado
export const atualizar = async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      return res.status(400).json({ erro: 'ID inválido.' });
    }

    const { nome, tipo, cor, metaMensal } = req.body;

    // Verifica se a categoria existe e pertence ao usuário logado
    const categoriaExistente = await prisma.categoria.findFirst({
      where: { id, usuarioId: req.usuarioId }
    });

    if (!categoriaExistente) {
      return res.status(404).json({ erro: 'Categoria não encontrada.' });
    }

    const dadosAtualizacao = {};

    if (nome !== undefined) {
      if (typeof nome !== 'string' || nome.trim() === '') {
        return res.status(400).json({ erro: 'O nome não pode ser vazio.' });
      }
      dadosAtualizacao.nome = nome.trim();
    }

    let tipoFinal = categoriaExistente.tipo;
    if (tipo !== undefined) {
      const tipoNormalizado = tipo.toUpperCase();
      if (!['RECEITA', 'DESPESA'].includes(tipoNormalizado)) {
        return res.status(400).json({ erro: 'O tipo deve ser RECEITA ou DESPESA.' });
      }
      tipoFinal = tipoNormalizado;
      dadosAtualizacao.tipo = tipoNormalizado;
    }

    if (cor !== undefined) {
      if (cor !== null && cor !== '') {
        const regexCorHex = /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/;
        if (!regexCorHex.test(cor)) {
          return res.status(400).json({ erro: 'A cor deve estar no formato hexadecimal válido (ex: #E53E3E).' });
        }
        dadosAtualizacao.cor = cor.toUpperCase();
      } else {
        dadosAtualizacao.cor = null;
      }
    }

    if (tipoFinal === 'RECEITA') {
      dadosAtualizacao.metaMensal = null;
    } else if (metaMensal !== undefined) {
      if (metaMensal === null || metaMensal === '') {
        dadosAtualizacao.metaMensal = null;
      } else {
        const metaNum = parseFloat(metaMensal);
        if (isNaN(metaNum) || metaNum <= 0) {
          return res.status(400).json({ erro: 'A meta mensal deve ser um valor maior que zero.' });
        }
        dadosAtualizacao.metaMensal = Number(metaNum.toFixed(2));
      }
    }

    const categoriaAtualizada = await prisma.categoria.update({
      where: { id },
      data: dadosAtualizacao
    });

    return res.json(categoriaAtualizada);
  } catch (error) {
    console.error('Erro ao atualizar categoria:', error);
    return res.status(500).json({ erro: 'Erro interno ao atualizar categoria.' });
  }
};

// Exclui uma categoria do usuário autenticado, respeitando o bloqueio de integridade se houver movimentações
export const excluir = async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      return res.status(400).json({ erro: 'ID inválido.' });
    }

    const categoria = await prisma.categoria.findFirst({
      where: { id, usuarioId: req.usuarioId }
    });

    if (!categoria) {
      return res.status(404).json({ erro: 'Categoria não encontrada.' });
    }

    // Regra de integridade: checar se existem movimentações ou compras no cartão associadas a esta categoria
    const [totalMovimentacoes, totalComprasCartao] = await Promise.all([
      prisma.movimentacao.count({
        where: { categoriaId: id, usuarioId: req.usuarioId }
      }),
      prisma.compraCartao.count({
        where: { categoriaId: id, usuarioId: req.usuarioId }
      })
    ]);

    if (totalMovimentacoes > 0 || totalComprasCartao > 0) {
      const partes = [];
      if (totalMovimentacoes > 0) partes.push(`${totalMovimentacoes} movimentação(ões)`);
      if (totalComprasCartao > 0) partes.push(`${totalComprasCartao} compra(s) no cartão`);
      return res.status(400).json({
        erro: `Não é possível excluir esta categoria porque existem ${partes.join(' e ')} vinculada(s) a ela.`
      });
    }

    await prisma.categoria.delete({
      where: { id }
    });

    return res.json({ mensagem: 'Categoria excluída com sucesso.' });
  } catch (error) {
    console.error('Erro ao excluir categoria:', error);
    return res.status(500).json({ erro: 'Erro interno ao excluir categoria.' });
  }
};
