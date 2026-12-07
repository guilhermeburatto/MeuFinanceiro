import prisma from '../lib/prisma.js';

const REGEX_COR_HEX = /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/;
const REGEX_DATA_ISO = /^(\d{4})-(\d{2})-(\d{2})$/;

// Faz parse seguro de data YYYY-MM-DD sem deslocamento de fuso horário
function extrairPartesData(dataStr) {
  if (!dataStr || typeof dataStr !== 'string') return null;
  const limpa = dataStr.trim().split('T')[0];
  const match = REGEX_DATA_ISO.exec(limpa);
  if (!match) return null;

  const ano = parseInt(match[1], 10);
  const mes = parseInt(match[2], 10);
  const dia = parseInt(match[3], 10);

  const dataUtc = new Date(Date.UTC(ano, mes - 1, dia));
  if (
    dataUtc.getUTCFullYear() !== ano ||
    dataUtc.getUTCMonth() !== mes - 1 ||
    dataUtc.getUTCDate() !== dia
  ) {
    return null;
  }

  return { ano, mes, dia, dataUtc };
}

// Calcula o mês/ano inicial da fatura conforme o dia de fechamento do cartão
function calcularMesAnoFaturaInicial(anoCompra, mesCompra, diaCompra, diaFechamento) {
  // Compras feitas a partir do dia de fechamento entram na fatura do mês seguinte
  if (diaCompra >= diaFechamento) {
    return mesCompra === 12
      ? { ano: anoCompra + 1, mes: 1 }
      : { ano: anoCompra, mes: mesCompra + 1 };
  }
  return { ano: anoCompra, mes: mesCompra };
}

// Avança N meses a partir de (ano, mes) [mes: 1..12]
function avancarMeses(anoInicial, mesInicial, incremento) {
  const totalMeses = anoInicial * 12 + (mesInicial - 1) + incremento;
  const ano = Math.floor(totalMeses / 12);
  const mes = (totalMeses % 12) + 1;
  return { ano, mes };
}

// Divide valorTotal em N parcelas exatas trabalhando em centavos inteiros
function calcularValoresParcelas(valorTotal, totalParcelas) {
  const totalCentavos = Math.round(valorTotal * 100);
  const baseCentavos = Math.floor(totalCentavos / totalParcelas);
  const restoCentavos = totalCentavos - baseCentavos * totalParcelas;

  const valores = [];
  for (let i = 0; i < totalParcelas; i++) {
    const centavos = i === 0 ? baseCentavos + restoCentavos : baseCentavos;
    valores.push(Number((centavos / 100).toFixed(2)));
  }
  return valores;
}

// Calcula limite usado (parcelas ainda não pagas), limite disponível e percentual de uso
async function enriquecerCartaoComLimite(cartao, usuarioId) {
  const agregado = await prisma.parcelaCartao.aggregate({
    where: {
      cartaoId: cartao.id,
      usuarioId,
      paga: false,
    },
    _sum: {
      valor: true,
    },
  });

  const limite = Number(cartao.limite);
  const limiteUsado = Number(Number(agregado._sum.valor || 0).toFixed(2));
  const limiteDisponivel = Number((limite - limiteUsado).toFixed(2));
  const percentualUso =
    limite > 0 ? Number(Math.min(100, (limiteUsado / limite) * 100).toFixed(1)) : 0;

  return {
    ...cartao,
    limite,
    limiteUsado,
    limiteDisponivel,
    percentualUso,
  };
}

// ==================== CRUD DE CARTÕES ====================

// GET /api/cartoes
export const listarCartoes = async (req, res) => {
  try {
    const cartoes = await prisma.cartaoCredito.findMany({
      where: { usuarioId: req.usuarioId },
      orderBy: { nome: 'asc' },
    });

    const cartoesComResumo = await Promise.all(
      cartoes.map((cartao) => enriquecerCartaoComLimite(cartao, req.usuarioId))
    );

    return res.json(cartoesComResumo);
  } catch (error) {
    console.error('Erro ao listar cartões de crédito:', error);
    return res.status(500).json({ erro: 'Erro interno ao buscar cartões de crédito.' });
  }
};

// POST /api/cartoes
export const criarCartao = async (req, res) => {
  try {
    const { nome, limite, diaFechamento, diaVencimento, cor } = req.body;

    if (!nome || typeof nome !== 'string' || nome.trim() === '') {
      return res.status(400).json({ erro: 'O nome do cartão é obrigatório.' });
    }

    if (nome.trim().length > 100) {
      return res.status(400).json({ erro: 'O nome do cartão deve ter no máximo 100 caracteres.' });
    }

    const limiteNum = parseFloat(limite);
    if (isNaN(limiteNum) || limiteNum <= 0) {
      return res.status(400).json({ erro: 'O limite do cartão deve ser um valor maior que zero.' });
    }

    const fechamento = parseInt(diaFechamento, 10);
    if (isNaN(fechamento) || fechamento < 1 || fechamento > 31) {
      return res.status(400).json({ erro: 'O dia de fechamento deve estar entre 1 e 31.' });
    }

    const vencimento = parseInt(diaVencimento, 10);
    if (isNaN(vencimento) || vencimento < 1 || vencimento > 31) {
      return res.status(400).json({ erro: 'O dia de vencimento deve estar entre 1 e 31.' });
    }

    let corFormatada = '#805AD5';
    if (cor !== undefined && cor !== null && cor !== '') {
      if (!REGEX_COR_HEX.test(cor)) {
        return res.status(400).json({
          erro: 'A cor deve estar no formato hexadecimal válido (ex: #805AD5).',
        });
      }
      corFormatada = cor.toUpperCase();
    }

    const novoCartao = await prisma.cartaoCredito.create({
      data: {
        nome: nome.trim(),
        limite: limiteNum,
        diaFechamento: fechamento,
        diaVencimento: vencimento,
        cor: corFormatada,
        usuarioId: req.usuarioId,
      },
    });

    const cartaoEnriquecido = await enriquecerCartaoComLimite(novoCartao, req.usuarioId);
    return res.status(201).json(cartaoEnriquecido);
  } catch (error) {
    console.error('Erro ao criar cartão de crédito:', error);
    return res.status(500).json({ erro: 'Erro interno ao criar cartão de crédito.' });
  }
};

// PUT /api/cartoes/:id
export const atualizarCartao = async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      return res.status(400).json({ erro: 'ID do cartão inválido.' });
    }

    const cartaoExistente = await prisma.cartaoCredito.findFirst({
      where: { id, usuarioId: req.usuarioId },
    });

    if (!cartaoExistente) {
      return res.status(404).json({ erro: 'Cartão de crédito não encontrado.' });
    }

    const { nome, limite, diaFechamento, diaVencimento, cor } = req.body;
    const dadosAtualizacao = {};

    if (nome !== undefined) {
      if (typeof nome !== 'string' || nome.trim() === '') {
        return res.status(400).json({ erro: 'O nome do cartão não pode ser vazio.' });
      }
      if (nome.trim().length > 100) {
        return res.status(400).json({ erro: 'O nome do cartão deve ter no máximo 100 caracteres.' });
      }
      dadosAtualizacao.nome = nome.trim();
    }

    if (limite !== undefined) {
      const limiteNum = parseFloat(limite);
      if (isNaN(limiteNum) || limiteNum <= 0) {
        return res.status(400).json({ erro: 'O limite do cartão deve ser maior que zero.' });
      }
      dadosAtualizacao.limite = limiteNum;
    }

    if (diaFechamento !== undefined) {
      const fechamento = parseInt(diaFechamento, 10);
      if (isNaN(fechamento) || fechamento < 1 || fechamento > 31) {
        return res.status(400).json({ erro: 'O dia de fechamento deve estar entre 1 e 31.' });
      }
      dadosAtualizacao.diaFechamento = fechamento;
    }

    if (diaVencimento !== undefined) {
      const vencimento = parseInt(diaVencimento, 10);
      if (isNaN(vencimento) || vencimento < 1 || vencimento > 31) {
        return res.status(400).json({ erro: 'O dia de vencimento deve estar entre 1 e 31.' });
      }
      dadosAtualizacao.diaVencimento = vencimento;
    }

    if (cor !== undefined) {
      if (cor !== null && cor !== '') {
        if (!REGEX_COR_HEX.test(cor)) {
          return res.status(400).json({
            erro: 'A cor deve estar no formato hexadecimal válido (ex: #805AD5).',
          });
        }
        dadosAtualizacao.cor = cor.toUpperCase();
      } else {
        dadosAtualizacao.cor = null;
      }
    }

    const atualizado = await prisma.cartaoCredito.update({
      where: { id },
      data: dadosAtualizacao,
    });

    const cartaoEnriquecido = await enriquecerCartaoComLimite(atualizado, req.usuarioId);
    return res.json(cartaoEnriquecido);
  } catch (error) {
    console.error('Erro ao atualizar cartão de crédito:', error);
    return res.status(500).json({ erro: 'Erro interno ao atualizar cartão de crédito.' });
  }
};

// DELETE /api/cartoes/:id
export const excluirCartao = async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      return res.status(400).json({ erro: 'ID do cartão inválido.' });
    }

    const cartao = await prisma.cartaoCredito.findFirst({
      where: { id, usuarioId: req.usuarioId },
    });

    if (!cartao) {
      return res.status(404).json({ erro: 'Cartão de crédito não encontrado.' });
    }

    const parcelasEmAberto = await prisma.parcelaCartao.count({
      where: { cartaoId: id, usuarioId: req.usuarioId, paga: false },
    });

    if (parcelasEmAberto > 0) {
      return res.status(400).json({
        erro: `Não é possível excluir este cartão porque existem ${parcelasEmAberto} parcela(s) em aberto vinculada(s) a ele.`,
      });
    }

    await prisma.cartaoCredito.delete({
      where: { id },
    });

    return res.json({ mensagem: 'Cartão de crédito excluído com sucesso.' });
  } catch (error) {
    console.error('Erro ao excluir cartão de crédito:', error);
    return res.status(500).json({ erro: 'Erro interno ao excluir cartão de crédito.' });
  }
};

// ==================== COMPRAS À VISTA E PARCELADAS ====================

// GET /api/cartoes/:id/compras
export const listarCompras = async (req, res) => {
  try {
    const cartaoId = parseInt(req.params.id, 10);
    if (isNaN(cartaoId)) {
      return res.status(400).json({ erro: 'ID do cartão inválido.' });
    }

    const cartao = await prisma.cartaoCredito.findFirst({
      where: { id: cartaoId, usuarioId: req.usuarioId },
    });

    if (!cartao) {
      return res.status(404).json({ erro: 'Cartão de crédito não encontrado.' });
    }

    const compras = await prisma.compraCartao.findMany({
      where: { cartaoId, usuarioId: req.usuarioId },
      include: {
        categoria: {
          select: { id: true, nome: true, tipo: true, cor: true },
        },
        parcelas: {
          select: { id: true, numeroParcela: true, valor: true, mesFatura: true, anoFatura: true, paga: true },
          orderBy: { numeroParcela: 'asc' },
        },
      },
      orderBy: [{ dataCompra: 'desc' }, { id: 'desc' }],
    });

    const formatadas = compras.map((compra) => ({
      ...compra,
      valorTotal: Number(compra.valorTotal),
      parcelasPagas: compra.parcelas.filter((p) => p.paga).length,
      parcelas: compra.parcelas.map((p) => ({ ...p, valor: Number(p.valor) })),
    }));

    return res.json(formatadas);
  } catch (error) {
    console.error('Erro ao listar compras do cartão:', error);
    return res.status(500).json({ erro: 'Erro interno ao listar compras do cartão.' });
  }
};

// POST /api/cartoes/:id/compras
export const criarCompra = async (req, res) => {
  try {
    const cartaoId = parseInt(req.params.id, 10);
    if (isNaN(cartaoId)) {
      return res.status(400).json({ erro: 'ID do cartão inválido.' });
    }

    const cartao = await prisma.cartaoCredito.findFirst({
      where: { id: cartaoId, usuarioId: req.usuarioId },
    });

    if (!cartao) {
      return res.status(404).json({ erro: 'Cartão de crédito não encontrado.' });
    }

    const { descricao, valorTotal, totalParcelas = 1, dataCompra, categoriaId } = req.body;

    if (!descricao || typeof descricao !== 'string' || descricao.trim() === '') {
      return res.status(400).json({ erro: 'A descrição da compra é obrigatória.' });
    }

    if (descricao.trim().length > 255) {
      return res.status(400).json({ erro: 'A descrição deve ter no máximo 255 caracteres.' });
    }

    const valorNum = parseFloat(valorTotal);
    if (isNaN(valorNum) || valorNum <= 0) {
      return res.status(400).json({ erro: 'O valor total da compra deve ser maior que zero.' });
    }

    const numParcelas = parseInt(totalParcelas, 10);
    if (isNaN(numParcelas) || numParcelas < 1 || numParcelas > 48) {
      return res.status(400).json({ erro: 'O número de parcelas deve estar entre 1 e 48.' });
    }

    const partesData = extrairPartesData(dataCompra);
    if (!partesData) {
      return res.status(400).json({ erro: 'Informe uma data de compra válida (YYYY-MM-DD).' });
    }

    const catId = parseInt(categoriaId, 10);
    if (isNaN(catId)) {
      return res.status(400).json({ erro: 'Selecione uma categoria válida.' });
    }

    const categoria = await prisma.categoria.findFirst({
      where: { id: catId, usuarioId: req.usuarioId },
    });

    if (!categoria) {
      return res.status(404).json({ erro: 'A categoria informada não existe.' });
    }

    if (categoria.tipo !== 'DESPESA') {
      return res.status(400).json({
        erro: `Compras no cartão de crédito devem usar uma categoria do tipo DESPESA (a categoria "${categoria.nome}" é do tipo ${categoria.tipo}).`,
      });
    }

    // Verifica limite disponível atual
    const resumoCartao = await enriquecerCartaoComLimite(cartao, req.usuarioId);
    if (valorNum > resumoCartao.limiteDisponivel + 0.001) {
      return res.status(400).json({
        erro: `Limite insuficiente no cartão "${cartao.nome}". Limite disponível: R$ ${resumoCartao.limiteDisponivel.toFixed(2).replace('.', ',')}.`,
      });
    }

    // Calcula em qual fatura cai cada parcela
    const faturaInicial = calcularMesAnoFaturaInicial(
      partesData.ano,
      partesData.mes,
      partesData.dia,
      cartao.diaFechamento
    );

    const valoresParcelas = calcularValoresParcelas(valorNum, numParcelas);
    const parcelasParaCriar = valoresParcelas.map((valorParcela, idx) => {
      const { ano, mes } = avancarMeses(faturaInicial.ano, faturaInicial.mes, idx);
      return {
        numeroParcela: idx + 1,
        valor: valorParcela,
        mesFatura: mes,
        anoFatura: ano,
        paga: false,
        cartaoId,
        usuarioId: req.usuarioId,
      };
    });

    // Impede lançar parcela em uma fatura já marcada como paga
    const faturaInicialPaga = await prisma.faturaCartao.findUnique({
      where: {
        cartaoId_ano_mes: {
          cartaoId,
          ano: faturaInicial.ano,
          mes: faturaInicial.mes,
        },
      },
    });

    if (faturaInicialPaga?.paga) {
      const mesFormatado = String(faturaInicial.mes).padStart(2, '0');
      return res.status(400).json({
        erro: `A fatura de ${mesFormatado}/${faturaInicial.ano} já está paga. Estorne o pagamento da fatura antes de lançar compras neste ciclo.`,
      });
    }

    const compraCriada = await prisma.$transaction(async (tx) => {
      const novaCompra = await tx.compraCartao.create({
        data: {
          descricao: descricao.trim(),
          valorTotal: valorNum,
          totalParcelas: numParcelas,
          dataCompra: partesData.dataUtc,
          cartaoId,
          categoriaId: catId,
          usuarioId: req.usuarioId,
        },
      });

      await tx.parcelaCartao.createMany({
        data: parcelasParaCriar.map((p) => ({
          ...p,
          compraId: novaCompra.id,
        })),
      });

      return tx.compraCartao.findUnique({
        where: { id: novaCompra.id },
        include: {
          categoria: {
            select: { id: true, nome: true, tipo: true, cor: true },
          },
          parcelas: {
            orderBy: { numeroParcela: 'asc' },
          },
        },
      });
    });

    return res.status(201).json({
      ...compraCriada,
      valorTotal: Number(compraCriada.valorTotal),
      parcelas: compraCriada.parcelas.map((p) => ({ ...p, valor: Number(p.valor) })),
    });
  } catch (error) {
    console.error('Erro ao registrar compra no cartão:', error);
    return res.status(500).json({ erro: 'Erro interno ao registrar compra no cartão.' });
  }
};

// DELETE /api/cartoes/compras/:compraId
export const excluirCompra = async (req, res) => {
  try {
    const compraId = parseInt(req.params.compraId, 10);
    if (isNaN(compraId)) {
      return res.status(400).json({ erro: 'ID da compra inválido.' });
    }

    const compra = await prisma.compraCartao.findFirst({
      where: { id: compraId, usuarioId: req.usuarioId },
      include: {
        parcelas: {
          select: { paga: true },
        },
      },
    });

    if (!compra) {
      return res.status(404).json({ erro: 'Compra não encontrada.' });
    }

    if (compra.parcelas.some((p) => p.paga)) {
      return res.status(400).json({
        erro: 'Não é possível excluir esta compra porque uma ou mais parcelas já foram pagas em fatura.',
      });
    }

    await prisma.compraCartao.delete({
      where: { id: compraId },
    });

    return res.json({ mensagem: 'Compra e parcelas excluídas com sucesso.' });
  } catch (error) {
    console.error('Erro ao excluir compra do cartão:', error);
    return res.status(500).json({ erro: 'Erro interno ao excluir compra do cartão.' });
  }
};

// ==================== FATURAS MENSAIS ====================

// GET /api/cartoes/:id/fatura?mes=12&ano=2026
export const obterFatura = async (req, res) => {
  try {
    const cartaoId = parseInt(req.params.id, 10);
    if (isNaN(cartaoId)) {
      return res.status(400).json({ erro: 'ID do cartão inválido.' });
    }

    const cartao = await prisma.cartaoCredito.findFirst({
      where: { id: cartaoId, usuarioId: req.usuarioId },
    });

    if (!cartao) {
      return res.status(404).json({ erro: 'Cartão de crédito não encontrado.' });
    }

    const hoje = new Date();
    const mes = req.query.mes ? parseInt(req.query.mes, 10) : hoje.getMonth() + 1;
    const ano = req.query.ano ? parseInt(req.query.ano, 10) : hoje.getFullYear();

    if (isNaN(mes) || mes < 1 || mes > 12) {
      return res.status(400).json({ erro: 'O parâmetro mes deve estar entre 1 e 12.' });
    }

    if (isNaN(ano) || ano < 2000 || ano > 2100) {
      return res.status(400).json({ erro: 'O parâmetro ano deve ser um ano válido.' });
    }

    const [cartaoEnriquecido, parcelas, registroFatura] = await Promise.all([
      enriquecerCartaoComLimite(cartao, req.usuarioId),
      prisma.parcelaCartao.findMany({
        where: {
          cartaoId,
          usuarioId: req.usuarioId,
          mesFatura: mes,
          anoFatura: ano,
        },
        include: {
          compra: {
            select: {
              id: true,
              descricao: true,
              valorTotal: true,
              totalParcelas: true,
              dataCompra: true,
              categoria: {
                select: { id: true, nome: true, cor: true },
              },
            },
          },
        },
        orderBy: [{ compra: { dataCompra: 'desc' } }, { id: 'desc' }],
      }),
      prisma.faturaCartao.findUnique({
        where: {
          cartaoId_ano_mes: { cartaoId, ano, mes },
        },
      }),
    ]);

    const totalFatura = Number(
      parcelas.reduce((acc, p) => acc + Number(p.valor), 0).toFixed(2)
    );

    const parcelasFormatadas = parcelas.map((p) => ({
      id: p.id,
      compraId: p.compraId,
      numeroParcela: p.numeroParcela,
      totalParcelas: p.compra.totalParcelas,
      valor: Number(p.valor),
      valorTotalCompra: Number(p.compra.valorTotal),
      descricao: p.compra.descricao,
      dataCompra: p.compra.dataCompra,
      categoria: p.compra.categoria,
      paga: p.paga,
      mesFatura: p.mesFatura,
      anoFatura: p.anoFatura,
    }));

    return res.json({
      cartao: cartaoEnriquecido,
      mes,
      ano,
      totalFatura,
      quantidadeParcelas: parcelasFormatadas.length,
      paga: Boolean(registroFatura?.paga),
      dataPagamento: registroFatura?.dataPagamento || null,
      valorPago: registroFatura?.valorPago ? Number(registroFatura.valorPago) : null,
      movimentacaoId: registroFatura?.movimentacaoId || null,
      parcelas: parcelasFormatadas,
    });
  } catch (error) {
    console.error('Erro ao consultar fatura do cartão:', error);
    return res.status(500).json({ erro: 'Erro interno ao consultar fatura do cartão.' });
  }
};

// POST /api/cartoes/:id/fatura/pagar
export const pagarFatura = async (req, res) => {
  try {
    const cartaoId = parseInt(req.params.id, 10);
    if (isNaN(cartaoId)) {
      return res.status(400).json({ erro: 'ID do cartão inválido.' });
    }

    const cartao = await prisma.cartaoCredito.findFirst({
      where: { id: cartaoId, usuarioId: req.usuarioId },
    });

    if (!cartao) {
      return res.status(404).json({ erro: 'Cartão de crédito não encontrado.' });
    }

    const { mes: mesRaw, ano: anoRaw, dataPagamento, categoriaId } = req.body;
    const mes = parseInt(mesRaw, 10);
    const ano = parseInt(anoRaw, 10);

    if (isNaN(mes) || mes < 1 || mes > 12) {
      return res.status(400).json({ erro: 'O campo mes deve estar entre 1 e 12.' });
    }

    if (isNaN(ano) || ano < 2000 || ano > 2100) {
      return res.status(400).json({ erro: 'O campo ano deve ser válido.' });
    }

    let dataPagUtc;
    if (dataPagamento) {
      const partes = extrairPartesData(dataPagamento);
      if (!partes) {
        return res.status(400).json({ erro: 'Data de pagamento inválida (YYYY-MM-DD).' });
      }
      dataPagUtc = partes.dataUtc;
    } else {
      const hoje = new Date();
      dataPagUtc = new Date(Date.UTC(hoje.getFullYear(), hoje.getMonth(), hoje.getDate()));
    }

    const faturaExistente = await prisma.faturaCartao.findUnique({
      where: { cartaoId_ano_mes: { cartaoId, ano, mes } },
    });

    if (faturaExistente?.paga) {
      return res.status(400).json({ erro: 'Esta fatura já foi marcada como paga.' });
    }

    const parcelas = await prisma.parcelaCartao.findMany({
      where: {
        cartaoId,
        usuarioId: req.usuarioId,
        mesFatura: mes,
        anoFatura: ano,
        paga: false,
      },
    });

    if (parcelas.length === 0) {
      return res.status(400).json({
        erro: 'Não há parcelas em aberto para pagar nesta fatura.',
      });
    }

    const totalFatura = Number(
      parcelas.reduce((acc, p) => acc + Number(p.valor), 0).toFixed(2)
    );

    // Define a categoria de despesa para a movimentação na conta corrente
    let categoriaPagamento = null;
    if (categoriaId) {
      const catId = parseInt(categoriaId, 10);
      if (isNaN(catId)) {
        return res.status(400).json({ erro: 'categoriaId inválido.' });
      }
      categoriaPagamento = await prisma.categoria.findFirst({
        where: { id: catId, usuarioId: req.usuarioId, tipo: 'DESPESA' },
      });
      if (!categoriaPagamento) {
        return res.status(404).json({ erro: 'Categoria de despesa não encontrada.' });
      }
    } else {
      const categoriasDespesa = await prisma.categoria.findMany({
        where: { usuarioId: req.usuarioId, tipo: 'DESPESA' },
        orderBy: { id: 'asc' },
      });
      categoriaPagamento =
        categoriasDespesa.find((c) => c.nome.toLowerCase().includes('outras')) ||
        categoriasDespesa[0] ||
        null;
    }

    if (!categoriaPagamento) {
      return res.status(400).json({
        erro: 'Cadastre pelo menos uma categoria de DESPESA antes de pagar a fatura.',
      });
    }

    const mesFormatado = String(mes).padStart(2, '0');
    const descricaoMov = `Fatura ${cartao.nome} (${mesFormatado}/${ano})`;

    const resultado = await prisma.$transaction(async (tx) => {
      const movimentacao = await tx.movimentacao.create({
        data: {
          descricao: descricaoMov,
          valor: totalFatura,
          data: dataPagUtc,
          tipo: 'DESPESA',
          categoriaId: categoriaPagamento.id,
          usuarioId: req.usuarioId,
        },
      });

      await tx.parcelaCartao.updateMany({
        where: {
          cartaoId,
          usuarioId: req.usuarioId,
          mesFatura: mes,
          anoFatura: ano,
        },
        data: { paga: true },
      });

      const fatura = await tx.faturaCartao.upsert({
        where: { cartaoId_ano_mes: { cartaoId, ano, mes } },
        update: {
          paga: true,
          dataPagamento: dataPagUtc,
          valorPago: totalFatura,
          movimentacaoId: movimentacao.id,
        },
        create: {
          cartaoId,
          mes,
          ano,
          paga: true,
          dataPagamento: dataPagUtc,
          valorPago: totalFatura,
          movimentacaoId: movimentacao.id,
          usuarioId: req.usuarioId,
        },
      });

      return { fatura, movimentacao };
    });

    const cartaoAtualizado = await enriquecerCartaoComLimite(cartao, req.usuarioId);

    return res.json({
      mensagem: `Fatura ${mesFormatado}/${ano} paga com sucesso! Despesa registrada na conta e limite liberado.`,
      valorPago: totalFatura,
      movimentacaoId: resultado.movimentacao.id,
      cartao: cartaoAtualizado,
    });
  } catch (error) {
    console.error('Erro ao pagar fatura do cartão:', error);
    return res.status(500).json({ erro: 'Erro interno ao pagar fatura do cartão.' });
  }
};

// POST /api/cartoes/:id/fatura/estornar
export const estornarFatura = async (req, res) => {
  try {
    const cartaoId = parseInt(req.params.id, 10);
    if (isNaN(cartaoId)) {
      return res.status(400).json({ erro: 'ID do cartão inválido.' });
    }

    const cartao = await prisma.cartaoCredito.findFirst({
      where: { id: cartaoId, usuarioId: req.usuarioId },
    });

    if (!cartao) {
      return res.status(404).json({ erro: 'Cartão de crédito não encontrado.' });
    }

    const mes = parseInt(req.body.mes, 10);
    const ano = parseInt(req.body.ano, 10);

    if (isNaN(mes) || mes < 1 || mes > 12 || isNaN(ano) || ano < 2000 || ano > 2100) {
      return res.status(400).json({ erro: 'Informe mês (1-12) e ano válidos.' });
    }

    const fatura = await prisma.faturaCartao.findUnique({
      where: { cartaoId_ano_mes: { cartaoId, ano, mes } },
    });

    if (!fatura || !fatura.paga) {
      return res.status(400).json({ erro: 'Esta fatura não está marcada como paga.' });
    }

    await prisma.$transaction(async (tx) => {
      if (fatura.movimentacaoId) {
        await tx.movimentacao.deleteMany({
          where: { id: fatura.movimentacaoId, usuarioId: req.usuarioId },
        });
      }

      await tx.parcelaCartao.updateMany({
        where: {
          cartaoId,
          usuarioId: req.usuarioId,
          mesFatura: mes,
          anoFatura: ano,
        },
        data: { paga: false },
      });

      await tx.faturaCartao.update({
        where: { id: fatura.id },
        data: {
          paga: false,
          dataPagamento: null,
          valorPago: null,
          movimentacaoId: null,
        },
      });
    });

    const cartaoAtualizado = await enriquecerCartaoComLimite(cartao, req.usuarioId);
    const mesFormatado = String(mes).padStart(2, '0');

    return res.json({
      mensagem: `Pagamento da fatura ${mesFormatado}/${ano} estornado com sucesso.`,
      cartao: cartaoAtualizado,
    });
  } catch (error) {
    console.error('Erro ao estornar pagamento de fatura:', error);
    return res.status(500).json({ erro: 'Erro interno ao estornar pagamento de fatura.' });
  }
};
