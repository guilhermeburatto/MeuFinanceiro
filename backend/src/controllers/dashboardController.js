import prisma from '../lib/prisma.js';

// Retorna o resumo financeiro consolidado do usuário autenticado no período selecionado
export const obterResumo = async (req, res) => {
  try {
    const { dataInicio, dataFim } = req.query;

    const where = { usuarioId: req.usuarioId };

    // Filtro por período se informado
    if (dataInicio || dataFim) {
      where.data = {};
      if (dataInicio) {
        const dInicio = new Date(dataInicio);
        if (isNaN(dInicio.getTime())) {
          return res.status(400).json({ erro: 'O parâmetro dataInicio deve ser uma data válida (ex: YYYY-MM-DD).' });
        }
        where.data.gte = dInicio;
      }
      if (dataFim) {
        const dFim = new Date(dataFim);
        if (isNaN(dFim.getTime())) {
          return res.status(400).json({ erro: 'O parâmetro dataFim deve ser uma data válida (ex: YYYY-MM-DD).' });
        }
        where.data.lte = dFim;
      }
    }

    // Busca todas as movimentações do usuário no período incluindo dados da categoria
    const movimentacoes = await prisma.movimentacao.findMany({
      where,
      include: {
        categoria: {
          select: {
            id: true,
            nome: true,
            tipo: true,
            cor: true
          }
        }
      },
      orderBy: { data: 'desc' }
    });

    let totalReceitas = 0;
    let totalDespesas = 0;

    // Agrupamento de despesas por categoria
    const mapaDespesasPorCategoria = {};
    // Agrupamento de receitas por categoria
    const mapaReceitasPorCategoria = {};

    for (const mov of movimentacoes) {
      const valor = Number(mov.valor);

      if (mov.tipo === 'RECEITA') {
        totalReceitas += valor;

        const catId = mov.categoriaId;
        if (!mapaReceitasPorCategoria[catId]) {
          mapaReceitasPorCategoria[catId] = {
            categoriaId: catId,
            nome: mov.categoria.nome,
            cor: mov.categoria.cor || '#38A169',
            total: 0
          };
        }
        mapaReceitasPorCategoria[catId].total += valor;
      } else if (mov.tipo === 'DESPESA') {
        totalDespesas += valor;

        const catId = mov.categoriaId;
        if (!mapaDespesasPorCategoria[catId]) {
          mapaDespesasPorCategoria[catId] = {
            categoriaId: catId,
            nome: mov.categoria.nome,
            cor: mov.categoria.cor || '#E53E3E',
            total: 0
          };
        }
        mapaDespesasPorCategoria[catId].total += valor;
      }
    }

    // Formata a distribuição de despesas por categoria com percentuais
    const despesasPorCategoria = Object.values(mapaDespesasPorCategoria)
      .map((item) => ({
        ...item,
        total: Number(item.total.toFixed(2)),
        percentual: totalDespesas > 0 ? Number(((item.total / totalDespesas) * 100).toFixed(1)) : 0
      }))
      .sort((a, b) => b.total - a.total);

    // Formata a distribuição de receitas por categoria com percentuais
    const receitasPorCategoria = Object.values(mapaReceitasPorCategoria)
      .map((item) => ({
        ...item,
        total: Number(item.total.toFixed(2)),
        percentual: totalReceitas > 0 ? Number(((item.total / totalReceitas) * 100).toFixed(1)) : 0
      }))
      .sort((a, b) => b.total - a.total);

    const saldo = Number((totalReceitas - totalDespesas).toFixed(2));

    // Seleciona as últimas 5 movimentações do período para exibição rápida
    const ultimasMovimentacoes = movimentacoes.slice(0, 5);

    // Consulta categorias de DESPESA que possuem meta mensal configurada
    const categoriasComMeta = await prisma.categoria.findMany({
      where: {
        usuarioId: req.usuarioId,
        tipo: 'DESPESA',
        metaMensal: { not: null }
      },
      orderBy: { nome: 'asc' }
    });

    const metasPorCategoria = categoriasComMeta
      .map((cat) => {
        const metaMensal = Number(cat.metaMensal);
        const gastoAtual = Number((mapaDespesasPorCategoria[cat.id]?.total || 0).toFixed(2));
        const restante = Number((metaMensal - gastoAtual).toFixed(2));
        const percentual = metaMensal > 0 ? Number(((gastoAtual / metaMensal) * 100).toFixed(1)) : 0;
        let status = 'ok';
        if (percentual > 100) status = 'excedida';
        else if (percentual >= 80) status = 'atencao';

        return {
          categoriaId: cat.id,
          nome: cat.nome,
          cor: cat.cor || '#E53E3E',
          metaMensal,
          gastoAtual,
          restante,
          percentual,
          status
        };
      })
      .sort((a, b) => b.percentual - a.percentual);

    return res.json({
      periodo: {
        dataInicio: dataInicio || null,
        dataFim: dataFim || null
      },
      totais: {
        receitas: Number(totalReceitas.toFixed(2)),
        despesas: Number(totalDespesas.toFixed(2)),
        saldo,
        quantidadeMovimentacoes: movimentacoes.length
      },
      // Atalhos diretos para compatibilidade com o frontend
      totalReceitas: Number(totalReceitas.toFixed(2)),
      totalDespesas: Number(totalDespesas.toFixed(2)),
      saldo,
      despesasPorCategoria,
      receitasPorCategoria,
      metasPorCategoria,
      ultimasMovimentacoes,
      movimentacoesRecentes: ultimasMovimentacoes
    });
  } catch (error) {
    console.error('Erro ao gerar resumo do dashboard:', error);
    return res.status(500).json({ erro: 'Erro interno ao processar dados do dashboard.' });
  }
};

const NOMES_MESES_CURTOS = [
  'Jan',
  'Fev',
  'Mar',
  'Abr',
  'Mai',
  'Jun',
  'Jul',
  'Ago',
  'Set',
  'Out',
  'Nov',
  'Dez'
];

// Retorna a série histórica mensal (Receitas x Despesas x Saldo) dos últimos N meses
export const obterEvolucao = async (req, res) => {
  try {
    const mesesSolicitados = req.query.meses ? parseInt(req.query.meses, 10) : 6;
    if (isNaN(mesesSolicitados) || mesesSolicitados < 3 || mesesSolicitados > 12) {
      return res.status(400).json({ erro: 'O parâmetro meses deve estar entre 3 e 12.' });
    }

    const hoje = new Date();
    const anoRef = req.query.ano ? parseInt(req.query.ano, 10) : hoje.getFullYear();
    const mesRef = req.query.mes ? parseInt(req.query.mes, 10) : hoje.getMonth() + 1;

    if (isNaN(anoRef) || anoRef < 2000 || anoRef > 2100 || isNaN(mesRef) || mesRef < 1 || mesRef > 12) {
      return res.status(400).json({ erro: 'Parâmetros de referência ano/mes inválidos.' });
    }

    // Monta os slots cronológicos contínuos dos últimos N meses
    const serie = [];
    const mapaPorChave = {};
    const totalMesRef = anoRef * 12 + (mesRef - 1);

    for (let i = mesesSolicitados - 1; i >= 0; i--) {
      const idx = totalMesRef - i;
      const ano = Math.floor(idx / 12);
      const mes = (idx % 12) + 1; // 1..12
      const chave = `${ano}-${String(mes).padStart(2, '0')}`;
      const label = `${NOMES_MESES_CURTOS[mes - 1]}/${String(ano).slice(-2)}`;

      const item = {
        chave,
        mes,
        ano,
        label,
        receitas: 0,
        despesas: 0,
        saldo: 0
      };
      serie.push(item);
      mapaPorChave[chave] = item;
    }

    const primeiro = serie[0];
    const ultimo = serie[serie.length - 1];
    const dataInicio = new Date(Date.UTC(primeiro.ano, primeiro.mes - 1, 1));
    const dataFim = new Date(Date.UTC(ultimo.ano, ultimo.mes, 0));

    const movimentacoes = await prisma.movimentacao.findMany({
      where: {
        usuarioId: req.usuarioId,
        data: {
          gte: dataInicio,
          lte: dataFim
        }
      },
      select: {
        data: true,
        tipo: true,
        valor: true
      }
    });

    for (const mov of movimentacoes) {
      const dataObj = new Date(mov.data);
      const ano = dataObj.getUTCFullYear();
      const mes = dataObj.getUTCMonth() + 1;
      const chave = `${ano}-${String(mes).padStart(2, '0')}`;
      const slot = mapaPorChave[chave];
      if (!slot) continue;

      const valor = Number(mov.valor);
      if (mov.tipo === 'RECEITA') {
        slot.receitas += valor;
      } else if (mov.tipo === 'DESPESA') {
        slot.despesas += valor;
      }
    }

    for (const item of serie) {
      item.receitas = Number(item.receitas.toFixed(2));
      item.despesas = Number(item.despesas.toFixed(2));
      item.saldo = Number((item.receitas - item.despesas).toFixed(2));
    }

    return res.json({
      meses: mesesSolicitados,
      serie
    });
  } catch (error) {
    console.error('Erro ao gerar evolução mensal do dashboard:', error);
    return res.status(500).json({ erro: 'Erro interno ao processar evolução mensal.' });
  }
};
