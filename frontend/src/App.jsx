import { useState, useEffect, useCallback } from 'react';
import { AlertCircle, Wallet } from 'lucide-react';
import {
  obterStatus,
  dashboardService,
  categoriaService,
  movimentacaoService,
  cartaoService,
} from './services/api';
import { formatarMoeda, obterIntervaloMes, formatarMesAno } from './utils/formatters';
import { exportarMovimentacoesCsv } from './utils/exportCsv';
import { useAuth } from './contexts/AuthContext';
import Header from './components/Header';
import NavTabs from './components/NavTabs';
import CategoriaModal from './components/CategoriaModal';
import MovimentacaoModal from './components/MovimentacaoModal';
import CartaoModal from './components/CartaoModal';
import CompraCartaoModal from './components/CompraCartaoModal';
import ConfirmModal from './components/ConfirmModal';
import DashboardPage from './pages/DashboardPage';
import MovimentacoesPage from './pages/MovimentacoesPage';
import CartoesPage from './pages/CartoesPage';
import CategoriasPage from './pages/CategoriasPage';
import LoginPage from './pages/LoginPage';
import CadastroPage from './pages/CadastroPage';
import './App.css';

const RESUMO_INICIAL = {
  totalReceitas: 0,
  totalDespesas: 0,
  saldo: 0,
  despesasPorCategoria: [],
  receitasPorCategoria: [],
  metasPorCategoria: [],
  movimentacoesRecentes: [],
};

const CONFIRMACAO_INICIAL = {
  aberto: false,
  titulo: '',
  mensagem: '',
  textoConfirmar: 'Excluir',
  textoProcessando: 'Excluindo...',
  variante: 'danger',
  onConfirm: null,
};

function App() {
  const { usuario, carregandoSessao, logout } = useAuth();
  const [telaAuth, setTelaAuth] = useState('login'); // 'login' | 'cadastro'

  const [activeTab, setActiveTab] = useState('dashboard');
  const [backendStatus, setBackendStatus] = useState('loading'); // 'loading' | 'online' | 'offline'
  const [statusMessage, setStatusMessage] = useState('Verificando conexão...');
  const [loadingDados, setLoadingDados] = useState(false);

  // Estados dos dados da API
  const [resumo, setResumo] = useState(RESUMO_INICIAL);
  const [evolucaoMensal, setEvolucaoMensal] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [movimentacoes, setMovimentacoes] = useState([]);
  const [cartoes, setCartoes] = useState([]);

  // Estados da aba Cartões de Crédito (Etapa 10.3)
  const [cartaoSelecionadoId, setCartaoSelecionadoId] = useState(null);
  const [periodoFatura, setPeriodoFatura] = useState(() => {
    const hoje = new Date();
    return {
      mes: hoje.getMonth() + 1, // 1..12
      ano: hoje.getFullYear(),
    };
  });
  const [faturaAtual, setFaturaAtual] = useState(null);
  const [comprasCartao, setComprasCartao] = useState([]);
  const [carregandoDetalhesCartao, setCarregandoDetalhesCartao] = useState(false);
  const [processandoFatura, setProcessandoFatura] = useState(false);

  // Estados dos modais de Cartão e Compra
  const [modalCartaoAberto, setModalCartaoAberto] = useState(false);
  const [cartaoEmEdicao, setCartaoEmEdicao] = useState(null);
  const [formCartao, setFormCartao] = useState({
    nome: '',
    limite: '',
    diaFechamento: '5',
    diaVencimento: '12',
    cor: '#805AD5',
  });
  const [salvandoCartao, setSalvandoCartao] = useState(false);
  const [erroModalCartao, setErroModalCartao] = useState(null);

  const [modalCompraAberto, setModalCompraAberto] = useState(false);
  const [formCompra, setFormCompra] = useState({
    cartaoId: '',
    descricao: '',
    valorTotal: '',
    totalParcelas: '1',
    dataCompra: new Date().toISOString().split('T')[0],
    categoriaId: '',
  });
  const [salvandoCompra, setSalvandoCompra] = useState(false);
  const [erroModalCompra, setErroModalCompra] = useState(null);

  // Estados de Feedback (Alertas na interface)
  const [feedbackMensagem, setFeedbackMensagem] = useState(null);
  const [erroModalCategoria, setErroModalCategoria] = useState(null);
  const [erroModalMovimentacao, setErroModalMovimentacao] = useState(null);

  // Estado do Modal de Confirmação
  const [confirmacaoModal, setConfirmacaoModal] = useState(CONFIRMACAO_INICIAL);
  const [executandoConfirmacao, setExecutandoConfirmacao] = useState(false);

  // Estados de Gerenciamento de Categorias
  const [filtroTipoCategoria, setFiltroTipoCategoria] = useState('TODOS');
  const [modalCategoriaAberto, setModalCategoriaAberto] = useState(false);
  const [categoriaEmEdicao, setCategoriaEmEdicao] = useState(null);
  const [formCategoria, setFormCategoria] = useState({
    nome: '',
    tipo: 'DESPESA',
    cor: '#E53E3E',
    metaMensal: '',
  });
  const [salvandoCategoria, setSalvandoCategoria] = useState(false);

  // Estados de Gerenciamento de Movimentações
  const [modalMovimentacaoAberto, setModalMovimentacaoAberto] = useState(false);
  const [movimentacaoEmEdicao, setMovimentacaoEmEdicao] = useState(null);
  const [formMovimentacao, setFormMovimentacao] = useState({
    descricao: '',
    valor: '',
    data: new Date().toISOString().split('T')[0],
    tipo: 'DESPESA',
    categoriaId: '',
  });
  const [salvandoMovimentacao, setSalvandoMovimentacao] = useState(false);

  // Filtros Avançados de Movimentações
  const [filtroTipoMovimentacao, setFiltroTipoMovimentacao] = useState('TODOS');
  const [filtroCategoriaMovimentacao, setFiltroCategoriaMovimentacao] = useState('');
  const [filtroDataInicio, setFiltroDataInicio] = useState('');
  const [filtroDataFim, setFiltroDataFim] = useState('');

  // Estado da visualização gráfica e período do Dashboard
  const [tipoGraficoDashboard, setTipoGraficoDashboard] = useState('DESPESA'); // 'DESPESA' | 'RECEITA'
  const [periodoDashboard, setPeriodoDashboard] = useState(() => {
    const hoje = new Date();
    return {
      modo: 'mes', // 'mes' | 'todos'
      ano: hoje.getFullYear(),
      mes: hoje.getMonth(),
    };
  });

  // Monta parâmetros de data conforme o período selecionado no Dashboard
  const montarParamsPeriodo = (periodo) => {
    if (periodo.modo === 'todos') return {};
    return obterIntervaloMes(periodo.ano, periodo.mes);
  };

  // Atualiza apenas o resumo do Dashboard ao trocar de mês/período
  const carregarResumoDashboard = async (periodo = periodoDashboard) => {
    if (!usuario) return;
    setLoadingDados(true);
    try {
      const resumoRes = await dashboardService.obterResumo(montarParamsPeriodo(periodo));
      if (resumoRes) {
        setResumo({
          totalReceitas: resumoRes.totalReceitas ?? resumoRes.totais?.receitas ?? 0,
          totalDespesas: resumoRes.totalDespesas ?? resumoRes.totais?.despesas ?? 0,
          saldo: resumoRes.saldo ?? resumoRes.totais?.saldo ?? 0,
          despesasPorCategoria: resumoRes.despesasPorCategoria || [],
          receitasPorCategoria: resumoRes.receitasPorCategoria || [],
          metasPorCategoria: resumoRes.metasPorCategoria || [],
          movimentacoesRecentes: resumoRes.movimentacoesRecentes ?? resumoRes.ultimasMovimentacoes ?? [],
        });
      }
    } catch (err) {
      console.warn('Erro ao atualizar resumo do dashboard:', err.message);
    } finally {
      setLoadingDados(false);
    }
  };

  const handleMesAnteriorDashboard = () => {
    setPeriodoDashboard((prev) => {
      const novoMes = prev.mes === 0 ? 11 : prev.mes - 1;
      const novoAno = prev.mes === 0 ? prev.ano - 1 : prev.ano;
      const novoPeriodo = { modo: 'mes', ano: novoAno, mes: novoMes };
      carregarResumoDashboard(novoPeriodo);
      return novoPeriodo;
    });
  };

  const handleProximoMesDashboard = () => {
    setPeriodoDashboard((prev) => {
      const novoMes = prev.mes === 11 ? 0 : prev.mes + 1;
      const novoAno = prev.mes === 11 ? prev.ano + 1 : prev.ano;
      const novoPeriodo = { modo: 'mes', ano: novoAno, mes: novoMes };
      carregarResumoDashboard(novoPeriodo);
      return novoPeriodo;
    });
  };

  const handleAlternarModoPeriodo = (modo) => {
    setPeriodoDashboard((prev) => {
      const novoPeriodo = { ...prev, modo };
      carregarResumoDashboard(novoPeriodo);
      return novoPeriodo;
    });
  };

  // Exibe mensagem de feedback temporária
  const exibirFeedback = (tipo, texto) => {
    setFeedbackMensagem({ tipo, texto });
    if (tipo === 'success') {
      setTimeout(() => {
        setFeedbackMensagem((atual) => (atual?.texto === texto ? null : atual));
      }, 4500);
    }
  };

  // Carrega detalhes da fatura e histórico de compras do cartão selecionado
  const carregarDetalhesCartao = useCallback(
    async (cartaoIdAlvo, periodoAlvo) => {
      if (!usuario || !cartaoIdAlvo) {
        setFaturaAtual(null);
        setComprasCartao([]);
        return;
      }

      setCarregandoDetalhesCartao(true);
      try {
        const [faturaRes, comprasRes] = await Promise.all([
          cartaoService.obterFatura(cartaoIdAlvo, periodoAlvo),
          cartaoService.listarCompras(cartaoIdAlvo),
        ]);
        setFaturaAtual(faturaRes || null);
        setComprasCartao(comprasRes || []);
      } catch (err) {
        if (err.status !== 401) {
          console.warn('Erro ao carregar detalhes do cartão:', err.message);
        }
      } finally {
        setCarregandoDetalhesCartao(false);
      }
    },
    [usuario]
  );

  // Carrega e verifica o status da API e os dados do usuário autenticado
  const carregarDados = async () => {
    if (!usuario) return;
    setLoadingDados(true);
    try {
      // 1. Testa conectividade da API
      const statusRes = await obterStatus();
      if (statusRes?.status === 'ok') {
        setBackendStatus('online');
        setStatusMessage('Backend Online (porta 3000)');
      }

      // 2. Carrega resumo analítico do Dashboard
      const resumoRes = await dashboardService.obterResumo(montarParamsPeriodo(periodoDashboard));
      if (resumoRes) {
        setResumo({
          totalReceitas: resumoRes.totalReceitas ?? resumoRes.totais?.receitas ?? 0,
          totalDespesas: resumoRes.totalDespesas ?? resumoRes.totais?.despesas ?? 0,
          saldo: resumoRes.saldo ?? resumoRes.totais?.saldo ?? 0,
          despesasPorCategoria: resumoRes.despesasPorCategoria || [],
          receitasPorCategoria: resumoRes.receitasPorCategoria || [],
          metasPorCategoria: resumoRes.metasPorCategoria || [],
          movimentacoesRecentes: resumoRes.movimentacoesRecentes ?? resumoRes.ultimasMovimentacoes ?? [],
        });
      }

      // 3. Carrega evolução mensal, categorias, movimentações e cartões em paralelo
      const [evolucaoRes, categoriasRes, movimentacoesRes, cartoesRes] = await Promise.all([
        dashboardService.obterEvolucao({ meses: 6 }),
        categoriaService.listar(),
        movimentacaoService.listar(),
        cartaoService.listar(),
      ]);

      setEvolucaoMensal(evolucaoRes?.serie || []);
      setCategorias(categoriasRes || []);
      setMovimentacoes(movimentacoesRes || []);
      const listaCartoes = cartoesRes || [];
      setCartoes(listaCartoes);

      setCartaoSelecionadoId((atual) => {
        if (atual && listaCartoes.some((c) => c.id === atual)) return atual;
        return listaCartoes.length > 0 ? listaCartoes[0].id : null;
      });
    } catch (err) {
      if (err.status === 401) {
        return;
      }
      console.warn('Backend indisponível:', err.message);
      setBackendStatus('offline');
      setStatusMessage('Backend Desconectado (porta 3000)');
    } finally {
      setLoadingDados(false);
    }
  };

  // Limpa estados locais ao encerrar sessão e carrega dados quando autenticado
  useEffect(() => {
    if (!usuario) {
      setResumo(RESUMO_INICIAL);
      setEvolucaoMensal([]);
      setCategorias([]);
      setMovimentacoes([]);
      setCartoes([]);
      setCartaoSelecionadoId(null);
      setFaturaAtual(null);
      setComprasCartao([]);
      setFeedbackMensagem(null);
      setModalCategoriaAberto(false);
      setModalMovimentacaoAberto(false);
      setModalCartaoAberto(false);
      setModalCompraAberto(false);
      setConfirmacaoModal(CONFIRMACAO_INICIAL);
      setActiveTab('dashboard');
      setFiltroTipoCategoria('TODOS');
      setFiltroTipoMovimentacao('TODOS');
      setFiltroCategoriaMovimentacao('');
      setFiltroDataInicio('');
      setFiltroDataFim('');
      return;
    }

    carregarDados();
  }, [usuario?.id]);

  // Recarrega fatura e histórico sempre que mudar cartão selecionado ou mês/ano da fatura
  useEffect(() => {
    if (!usuario || !cartaoSelecionadoId) {
      setFaturaAtual(null);
      setComprasCartao([]);
      return;
    }
    carregarDetalhesCartao(cartaoSelecionadoId, periodoFatura);
  }, [usuario?.id, cartaoSelecionadoId, periodoFatura.mes, periodoFatura.ano, carregarDetalhesCartao]);

  const handleLogout = async () => {
    setTelaAuth('login');
    await logout();
  };

  // --- Funções de Ação de Categorias ---

  const abrirModalNovaCategoria = () => {
    setCategoriaEmEdicao(null);
    setErroModalCategoria(null);
    setFormCategoria({
      nome: '',
      tipo: 'DESPESA',
      cor: '#E53E3E',
      metaMensal: '',
    });
    setModalCategoriaAberto(true);
  };

  const abrirModalEditarCategoria = (cat) => {
    setCategoriaEmEdicao(cat);
    setErroModalCategoria(null);
    setFormCategoria({
      nome: cat.nome,
      tipo: cat.tipo,
      cor: cat.cor || (cat.tipo === 'RECEITA' ? '#38A169' : '#E53E3E'),
      metaMensal: cat.metaMensal !== null && cat.metaMensal !== undefined ? String(cat.metaMensal) : '',
    });
    setModalCategoriaAberto(true);
  };

  const fecharModalCategoria = () => {
    setModalCategoriaAberto(false);
    setCategoriaEmEdicao(null);
    setErroModalCategoria(null);
  };

  const handleSalvarCategoria = async (e) => {
    e.preventDefault();
    setErroModalCategoria(null);
    if (!formCategoria.nome.trim()) {
      setErroModalCategoria('O nome da categoria é obrigatório.');
      return;
    }

    setSalvandoCategoria(true);
    try {
      const metaMensalPayload =
        formCategoria.tipo === 'DESPESA' && formCategoria.metaMensal !== ''
          ? parseFloat(formCategoria.metaMensal)
          : null;

      if (categoriaEmEdicao) {
        const atualizada = await categoriaService.atualizar(categoriaEmEdicao.id, {
          nome: formCategoria.nome.trim(),
          tipo: formCategoria.tipo,
          cor: formCategoria.cor,
          metaMensal: metaMensalPayload,
        });

        setCategorias((anteriores) =>
          anteriores.map((c) => (c.id === atualizada.id ? atualizada : c))
        );
        exibirFeedback('success', `Categoria "${atualizada.nome}" atualizada com sucesso!`);
      } else {
        const nova = await categoriaService.criar({
          nome: formCategoria.nome.trim(),
          tipo: formCategoria.tipo,
          cor: formCategoria.cor,
          metaMensal: metaMensalPayload,
        });

        setCategorias((anteriores) => [...anteriores, nova].sort((a, b) => a.nome.localeCompare(b.nome)));
        exibirFeedback('success', `Categoria "${nova.nome}" criada com sucesso!`);
      }

      fecharModalCategoria();
      carregarDados();
    } catch (err) {
      setErroModalCategoria(err.message || 'Falha ao salvar a categoria.');
    } finally {
      setSalvandoCategoria(false);
    }
  };

  const fecharConfirmacaoModal = () => {
    if (executandoConfirmacao) return;
    setConfirmacaoModal(CONFIRMACAO_INICIAL);
  };

  const handleExcluirCategoria = (cat) => {
    setConfirmacaoModal({
      aberto: true,
      titulo: 'Excluir Categoria',
      mensagem: `Deseja realmente excluir a categoria "${cat.nome}"?`,
      textoConfirmar: 'Excluir',
      textoProcessando: 'Excluindo...',
      variante: 'danger',
      onConfirm: async () => {
        setExecutandoConfirmacao(true);
        try {
          await categoriaService.excluir(cat.id);
          setCategorias((anteriores) => anteriores.filter((c) => c.id !== cat.id));
          exibirFeedback('success', `Categoria "${cat.nome}" excluída com sucesso!`);
          carregarDados();
        } catch (err) {
          exibirFeedback('error', err.message);
        } finally {
          setExecutandoConfirmacao(false);
          setConfirmacaoModal(CONFIRMACAO_INICIAL);
        }
      },
    });
  };

  const categoriasFiltradas = categorias.filter((c) => {
    if (filtroTipoCategoria === 'TODOS') return true;
    return c.tipo === filtroTipoCategoria;
  });

  // --- Funções de Ação de Movimentações ---

  const abrirModalNovaMovimentacao = () => {
    setMovimentacaoEmEdicao(null);
    setErroModalMovimentacao(null);
    const primeiraDespesa = categorias.find((c) => c.tipo === 'DESPESA');
    setFormMovimentacao({
      descricao: '',
      valor: '',
      data: new Date().toISOString().split('T')[0],
      tipo: 'DESPESA',
      categoriaId: primeiraDespesa ? String(primeiraDespesa.id) : '',
    });
    setModalMovimentacaoAberto(true);
  };

  const abrirModalEditarMovimentacao = (mov) => {
    setMovimentacaoEmEdicao(mov);
    setErroModalMovimentacao(null);
    setFormMovimentacao({
      descricao: mov.descricao,
      valor: String(mov.valor),
      data: mov.data.split('T')[0],
      tipo: mov.tipo,
      categoriaId: String(mov.categoriaId),
    });
    setModalMovimentacaoAberto(true);
  };

  const fecharModalMovimentacao = () => {
    setModalMovimentacaoAberto(false);
    setMovimentacaoEmEdicao(null);
    setErroModalMovimentacao(null);
  };

  const handleTrocarTipoMovimentacao = (novoTipo) => {
    const categoriasCompativeis = categorias.filter((c) => c.tipo === novoTipo);
    const categoriaAtualAindaValida = categoriasCompativeis.some(
      (c) => String(c.id) === String(formMovimentacao.categoriaId)
    );

    setFormMovimentacao({
      ...formMovimentacao,
      tipo: novoTipo,
      categoriaId: categoriaAtualAindaValida
        ? formMovimentacao.categoriaId
        : categoriasCompativeis.length > 0
        ? String(categoriasCompativeis[0].id)
        : '',
    });
  };

  const handleSalvarMovimentacao = async (e) => {
    e.preventDefault();
    setErroModalMovimentacao(null);
    if (!formMovimentacao.descricao.trim()) {
      setErroModalMovimentacao('A descrição do lançamento é obrigatória.');
      return;
    }

    const valorNum = parseFloat(formMovimentacao.valor);
    if (isNaN(valorNum) || valorNum <= 0) {
      setErroModalMovimentacao('O valor deve ser um número maior que zero.');
      return;
    }

    if (!formMovimentacao.data) {
      setErroModalMovimentacao('A data é obrigatória.');
      return;
    }

    if (!formMovimentacao.categoriaId) {
      setErroModalMovimentacao('Selecione uma categoria compatível.');
      return;
    }

    setSalvandoMovimentacao(true);
    try {
      const payload = {
        descricao: formMovimentacao.descricao.trim(),
        valor: valorNum,
        data: formMovimentacao.data,
        tipo: formMovimentacao.tipo,
        categoriaId: parseInt(formMovimentacao.categoriaId, 10),
      };

      if (movimentacaoEmEdicao) {
        const atualizada = await movimentacaoService.atualizar(movimentacaoEmEdicao.id, payload);
        setMovimentacoes((anteriores) =>
          anteriores.map((m) => (m.id === atualizada.id ? atualizada : m))
        );
        exibirFeedback('success', `Lançamento "${atualizada.descricao}" atualizado com sucesso!`);
      } else {
        const nova = await movimentacaoService.criar(payload);
        setMovimentacoes((anteriores) => [nova, ...anteriores]);
        exibirFeedback('success', `Lançamento "${nova.descricao}" registrado com sucesso!`);
      }

      fecharModalMovimentacao();
      carregarDados();
    } catch (err) {
      setErroModalMovimentacao(err.message || 'Falha ao salvar o lançamento.');
    } finally {
      setSalvandoMovimentacao(false);
    }
  };

  const handleExcluirMovimentacao = (mov) => {
    setConfirmacaoModal({
      aberto: true,
      titulo: 'Excluir Lançamento',
      mensagem: `Deseja realmente excluir o lançamento "${mov.descricao}" de ${formatarMoeda(mov.valor)}?`,
      textoConfirmar: 'Excluir',
      textoProcessando: 'Excluindo...',
      variante: 'danger',
      onConfirm: async () => {
        setExecutandoConfirmacao(true);
        try {
          await movimentacaoService.excluir(mov.id);
          setMovimentacoes((anteriores) => anteriores.filter((m) => m.id !== mov.id));
          exibirFeedback('success', `Lançamento "${mov.descricao}" excluído com sucesso!`);
          carregarDados();
        } catch (err) {
          exibirFeedback('error', err.message || 'Falha ao excluir lançamento.');
        } finally {
          setExecutandoConfirmacao(false);
          setConfirmacaoModal(CONFIRMACAO_INICIAL);
        }
      },
    });
  };

  // --- Funções de Ação de Cartões de Crédito (Etapa 10.3) ---

  const abrirModalNovoCartao = () => {
    setCartaoEmEdicao(null);
    setErroModalCartao(null);
    setFormCartao({
      nome: '',
      limite: '',
      diaFechamento: '5',
      diaVencimento: '12',
      cor: '#805AD5',
    });
    setModalCartaoAberto(true);
  };

  const abrirModalEditarCartao = (cartao) => {
    setCartaoEmEdicao(cartao);
    setErroModalCartao(null);
    setFormCartao({
      nome: cartao.nome,
      limite: String(cartao.limite),
      diaFechamento: String(cartao.diaFechamento),
      diaVencimento: String(cartao.diaVencimento),
      cor: cartao.cor || '#805AD5',
    });
    setModalCartaoAberto(true);
  };

  const fecharModalCartao = () => {
    setModalCartaoAberto(false);
    setCartaoEmEdicao(null);
    setErroModalCartao(null);
  };

  const handleSalvarCartao = async (e) => {
    e.preventDefault();
    setErroModalCartao(null);

    if (!formCartao.nome.trim()) {
      setErroModalCartao('O nome do cartão é obrigatório.');
      return;
    }

    const limiteNum = parseFloat(formCartao.limite);
    if (isNaN(limiteNum) || limiteNum <= 0) {
      setErroModalCartao('Informe um limite maior que zero.');
      return;
    }

    setSalvandoCartao(true);
    try {
      const payload = {
        nome: formCartao.nome.trim(),
        limite: limiteNum,
        diaFechamento: parseInt(formCartao.diaFechamento, 10),
        diaVencimento: parseInt(formCartao.diaVencimento, 10),
        cor: formCartao.cor,
      };

      if (cartaoEmEdicao) {
        const atualizado = await cartaoService.atualizar(cartaoEmEdicao.id, payload);
        setCartoes((prev) => prev.map((c) => (c.id === atualizado.id ? atualizado : c)));
        exibirFeedback('success', `Cartão "${atualizado.nome}" atualizado com sucesso!`);
      } else {
        const novo = await cartaoService.criar(payload);
        setCartoes((prev) => [...prev, novo].sort((a, b) => a.nome.localeCompare(b.nome)));
        setCartaoSelecionadoId(novo.id);
        exibirFeedback('success', `Cartão "${novo.nome}" cadastrado com sucesso!`);
      }

      fecharModalCartao();
    } catch (err) {
      setErroModalCartao(err.message || 'Falha ao salvar o cartão.');
    } finally {
      setSalvandoCartao(false);
    }
  };

  const handleExcluirCartao = (cartao) => {
    setConfirmacaoModal({
      aberto: true,
      titulo: 'Excluir Cartão de Crédito',
      mensagem: `Deseja realmente excluir o cartão "${cartao.nome}"?`,
      textoConfirmar: 'Excluir',
      textoProcessando: 'Excluindo...',
      variante: 'danger',
      onConfirm: async () => {
        setExecutandoConfirmacao(true);
        try {
          await cartaoService.excluir(cartao.id);
          setCartoes((prev) => {
            const restantes = prev.filter((c) => c.id !== cartao.id);
            if (cartaoSelecionadoId === cartao.id) {
              setCartaoSelecionadoId(restantes.length > 0 ? restantes[0].id : null);
            }
            return restantes;
          });
          exibirFeedback('success', `Cartão "${cartao.nome}" excluído com sucesso!`);
        } catch (err) {
          exibirFeedback('error', err.message || 'Falha ao excluir o cartão.');
        } finally {
          setExecutandoConfirmacao(false);
          setConfirmacaoModal(CONFIRMACAO_INICIAL);
        }
      },
    });
  };

  const abrirModalNovaCompra = () => {
    setErroModalCompra(null);
    const primeiraDespesa = categorias.find((c) => c.tipo === 'DESPESA');
    const idCartaoPadrao = cartaoSelecionadoId || (cartoes[0] ? cartoes[0].id : '');
    setFormCompra({
      cartaoId: idCartaoPadrao ? String(idCartaoPadrao) : '',
      descricao: '',
      valorTotal: '',
      totalParcelas: '1',
      dataCompra: new Date().toISOString().split('T')[0],
      categoriaId: primeiraDespesa ? String(primeiraDespesa.id) : '',
    });
    setModalCompraAberto(true);
  };

  const fecharModalCompra = () => {
    setModalCompraAberto(false);
    setErroModalCompra(null);
  };

  const handleSalvarCompra = async (e) => {
    e.preventDefault();
    setErroModalCompra(null);

    const cartaoIdNum = parseInt(formCompra.cartaoId, 10);
    if (isNaN(cartaoIdNum)) {
      setErroModalCompra('Selecione um cartão de crédito.');
      return;
    }

    setSalvandoCompra(true);
    try {
      const compraCriada = await cartaoService.criarCompra(cartaoIdNum, {
        descricao: formCompra.descricao.trim(),
        valorTotal: parseFloat(formCompra.valorTotal),
        totalParcelas: parseInt(formCompra.totalParcelas, 10),
        dataCompra: formCompra.dataCompra,
        categoriaId: parseInt(formCompra.categoriaId, 10),
      });

      fecharModalCompra();
      setCartaoSelecionadoId(cartaoIdNum);

      // Posiciona automaticamente na fatura da 1ª parcela recém-criada para feedback imediato
      const primeiraParcela = compraCriada?.parcelas?.[0];
      const novoPeriodo = primeiraParcela
        ? { mes: primeiraParcela.mesFatura, ano: primeiraParcela.anoFatura }
        : periodoFatura;
      setPeriodoFatura(novoPeriodo);

      const listaAtualizada = await cartaoService.listar();
      setCartoes(listaAtualizada || []);
      await carregarDetalhesCartao(cartaoIdNum, novoPeriodo);

      exibirFeedback(
        'success',
        `Compra "${compraCriada.descricao}" registrada (${compraCriada.totalParcelas}x)!`
      );
    } catch (err) {
      setErroModalCompra(err.message || 'Falha ao registrar compra no cartão.');
    } finally {
      setSalvandoCompra(false);
    }
  };

  const handleExcluirCompra = (compra) => {
    setConfirmacaoModal({
      aberto: true,
      titulo: 'Excluir Compra no Cartão',
      mensagem: `Deseja excluir "${compra.descricao}" (${formatarMoeda(compra.valorTotal)}) e todas as suas parcelas?`,
      textoConfirmar: 'Excluir',
      textoProcessando: 'Excluindo...',
      variante: 'danger',
      onConfirm: async () => {
        setExecutandoConfirmacao(true);
        try {
          await cartaoService.excluirCompra(compra.id);
          const listaAtualizada = await cartaoService.listar();
          setCartoes(listaAtualizada || []);
          await carregarDetalhesCartao(cartaoSelecionadoId, periodoFatura);
          exibirFeedback('success', `Compra "${compra.descricao}" excluída e limite restaurado!`);
        } catch (err) {
          exibirFeedback('error', err.message || 'Falha ao excluir compra.');
        } finally {
          setExecutandoConfirmacao(false);
          setConfirmacaoModal(CONFIRMACAO_INICIAL);
        }
      },
    });
  };

  const handleMesAnteriorFatura = () => {
    setPeriodoFatura((prev) => ({
      mes: prev.mes === 1 ? 12 : prev.mes - 1,
      ano: prev.mes === 1 ? prev.ano - 1 : prev.ano,
    }));
  };

  const handleProximoMesFatura = () => {
    setPeriodoFatura((prev) => ({
      mes: prev.mes === 12 ? 1 : prev.mes + 1,
      ano: prev.mes === 12 ? prev.ano + 1 : prev.ano,
    }));
  };

  const handlePagarFatura = () => {
    if (!cartaoSelecionadoId || !faturaAtual) return;
    const nomePeriodo = formatarMesAno(periodoFatura.ano, periodoFatura.mes - 1);

    setConfirmacaoModal({
      aberto: true,
      titulo: 'Pagar Fatura do Cartão',
      mensagem: `Confirmar o pagamento da fatura de ${nomePeriodo} no valor de ${formatarMoeda(faturaAtual.totalFatura)}? Uma despesa será lançada na sua conta corrente e o limite será liberado.`,
      textoConfirmar: 'Confirmar Pagamento',
      textoProcessando: 'Pagando...',
      variante: 'primary',
      onConfirm: async () => {
        setExecutandoConfirmacao(true);
        setProcessandoFatura(true);
        try {
          const res = await cartaoService.pagarFatura(cartaoSelecionadoId, {
            mes: periodoFatura.mes,
            ano: periodoFatura.ano,
          });
          exibirFeedback('success', res.mensagem || 'Fatura paga com sucesso!');
          await Promise.all([
            carregarDados(),
            carregarDetalhesCartao(cartaoSelecionadoId, periodoFatura),
          ]);
        } catch (err) {
          exibirFeedback('error', err.message || 'Falha ao pagar fatura.');
        } finally {
          setProcessandoFatura(false);
          setExecutandoConfirmacao(false);
          setConfirmacaoModal(CONFIRMACAO_INICIAL);
        }
      },
    });
  };

  const handleEstornarFatura = () => {
    if (!cartaoSelecionadoId || !faturaAtual) return;
    const nomePeriodo = formatarMesAno(periodoFatura.ano, periodoFatura.mes - 1);

    setConfirmacaoModal({
      aberto: true,
      titulo: 'Estornar Pagamento da Fatura',
      mensagem: `Deseja estornar o pagamento da fatura de ${nomePeriodo}? A despesa lançada na conta corrente será removida e as parcelas voltarão para "Em Aberto".`,
      textoConfirmar: 'Estornar',
      textoProcessando: 'Estornando...',
      variante: 'danger',
      onConfirm: async () => {
        setExecutandoConfirmacao(true);
        setProcessandoFatura(true);
        try {
          const res = await cartaoService.estornarFatura(cartaoSelecionadoId, {
            mes: periodoFatura.mes,
            ano: periodoFatura.ano,
          });
          exibirFeedback('success', res.mensagem || 'Pagamento estornado com sucesso!');
          await Promise.all([
            carregarDados(),
            carregarDetalhesCartao(cartaoSelecionadoId, periodoFatura),
          ]);
        } catch (err) {
          exibirFeedback('error', err.message || 'Falha ao estornar fatura.');
        } finally {
          setProcessandoFatura(false);
          setExecutandoConfirmacao(false);
          setConfirmacaoModal(CONFIRMACAO_INICIAL);
        }
      },
    });
  };

  const limparFiltrosMovimentacao = () => {
    setFiltroTipoMovimentacao('TODOS');
    setFiltroCategoriaMovimentacao('');
    setFiltroDataInicio('');
    setFiltroDataFim('');
  };

  // Filtragem dinâmica de movimentações
  const movimentacoesFiltradas = movimentacoes.filter((mov) => {
    if (filtroTipoMovimentacao !== 'TODOS' && mov.tipo !== filtroTipoMovimentacao) {
      return false;
    }
    if (filtroCategoriaMovimentacao && String(mov.categoriaId) !== String(filtroCategoriaMovimentacao)) {
      return false;
    }
    const dataMov = mov.data.split('T')[0];
    if (filtroDataInicio && dataMov < filtroDataInicio) {
      return false;
    }
    if (filtroDataFim && dataMov > filtroDataFim) {
      return false;
    }
    return true;
  });

  // Cálculos consolidados da seleção filtrada
  const totalFiltradoReceitas = movimentacoesFiltradas
    .filter((m) => m.tipo === 'RECEITA')
    .reduce((acc, m) => acc + Number(m.valor), 0);

  const totalFiltradoDespesas = movimentacoesFiltradas
    .filter((m) => m.tipo === 'DESPESA')
    .reduce((acc, m) => acc + Number(m.valor), 0);

  const temFiltroAtivo =
    filtroTipoMovimentacao !== 'TODOS' ||
    filtroCategoriaMovimentacao !== '' ||
    filtroDataInicio !== '' ||
    filtroDataFim !== '';

  // Categorias compatíveis com o tipo selecionado no formulário modal
  const categoriasDoTipoSelecionado = categorias.filter(
    (c) => c.tipo === formMovimentacao.tipo
  );

  const categoriasDespesa = categorias.filter((c) => c.tipo === 'DESPESA');

  // Tela inicial enquanto verifica cookie de sessão
  if (carregandoSessao) {
    return (
      <div className="auth-loading-screen">
        <div className="logo-icon auth-logo-icon">
          <Wallet size={28} />
        </div>
        <p>Verificando sua sessão...</p>
      </div>
    );
  }

  // Telas públicas de Autenticação quando não há sessão ativa
  if (!usuario) {
    if (telaAuth === 'cadastro') {
      return <CadastroPage onIrParaLogin={() => setTelaAuth('login')} />;
    }
    return <LoginPage onIrParaCadastro={() => setTelaAuth('cadastro')} />;
  }

  return (
    <div className="app-container">
      {/* 1. Cabeçalho Principal */}
      <Header
        backendStatus={backendStatus}
        statusMessage={statusMessage}
        usuario={usuario}
        onLogout={handleLogout}
      />

      {/* 2. Barra de Navegação por Abas */}
      <NavTabs
        activeTab={activeTab}
        onChangeTab={setActiveTab}
        totalMovimentacoes={movimentacoes.length}
        totalCartoes={cartoes.length}
        totalCategorias={categorias.length}
      />

      {/* 3. Área de Conteúdo Dinâmico */}
      <main className="main-content">
        {/* Aviso caso o backend esteja desligado */}
        {backendStatus === 'offline' && (
          <div className="info-card" style={{ borderColor: 'var(--danger)', backgroundColor: 'var(--offline-card-bg)' }}>
            <div className="info-header" style={{ color: 'var(--danger)' }}>
              <AlertCircle size={20} />
              <h3 style={{ color: 'var(--danger)', fontSize: '1rem' }}>Servidor Backend não detectado</h3>
            </div>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              Para ver e gerenciar os dados reais do banco PostgreSQL, certifique-se de que o backend esteja em execução:
              <br />
              <code style={{ marginTop: '0.5rem', display: 'inline-block' }}>cd backend; npm run dev</code>
            </p>
          </div>
        )}

        {/* ABA 1: DASHBOARD */}
        {activeTab === 'dashboard' && (
          <DashboardPage
            resumo={resumo}
            evolucaoMensal={evolucaoMensal}
            loadingDados={loadingDados}
            onRefresh={carregarDados}
            tipoGraficoDashboard={tipoGraficoDashboard}
            onChangeTipoGrafico={setTipoGraficoDashboard}
            periodoDashboard={periodoDashboard}
            onMesAnterior={handleMesAnteriorDashboard}
            onProximoMes={handleProximoMesDashboard}
            onAlternarModoPeriodo={handleAlternarModoPeriodo}
          />
        )}

        {/* ABA 2: MOVIMENTAÇÕES */}
        {activeTab === 'movimentacoes' && (
          <MovimentacoesPage
            movimentacoes={movimentacoes}
            movimentacoesFiltradas={movimentacoesFiltradas}
            categorias={categorias}
            filtroTipo={filtroTipoMovimentacao}
            onChangeFiltroTipo={setFiltroTipoMovimentacao}
            filtroCategoria={filtroCategoriaMovimentacao}
            onChangeFiltroCategoria={setFiltroCategoriaMovimentacao}
            filtroDataInicio={filtroDataInicio}
            onChangeFiltroDataInicio={setFiltroDataInicio}
            filtroDataFim={filtroDataFim}
            onChangeFiltroDataFim={setFiltroDataFim}
            temFiltroAtivo={temFiltroAtivo}
            onLimparFiltros={limparFiltrosMovimentacao}
            totalFiltradoReceitas={totalFiltradoReceitas}
            totalFiltradoDespesas={totalFiltradoDespesas}
            onNovaMovimentacao={abrirModalNovaMovimentacao}
            onEditarMovimentacao={abrirModalEditarMovimentacao}
            onExcluirMovimentacao={handleExcluirMovimentacao}
            onExportarCsv={() => {
              const ok = exportarMovimentacoesCsv(movimentacoesFiltradas);
              if (ok) {
                exibirFeedback(
                  'success',
                  `Extrato exportado com sucesso (${movimentacoesFiltradas.length} lançamento(s))!`
                );
              }
            }}
            feedbackMensagem={feedbackMensagem}
            onFecharFeedback={() => setFeedbackMensagem(null)}
          />
        )}

        {/* ABA 3: CARTÕES DE CRÉDITO */}
        {activeTab === 'cartoes' && (
          <CartoesPage
            cartoes={cartoes}
            cartaoSelecionadoId={cartaoSelecionadoId}
            onSelecionarCartao={setCartaoSelecionadoId}
            periodoFatura={periodoFatura}
            onMesAnteriorFatura={handleMesAnteriorFatura}
            onProximoMesFatura={handleProximoMesFatura}
            faturaAtual={faturaAtual}
            comprasCartao={comprasCartao}
            carregandoDetalhes={carregandoDetalhesCartao}
            processandoFatura={processandoFatura}
            onNovoCartao={abrirModalNovoCartao}
            onEditarCartao={abrirModalEditarCartao}
            onExcluirCartao={handleExcluirCartao}
            onNovaCompra={abrirModalNovaCompra}
            onExcluirCompra={handleExcluirCompra}
            onPagarFatura={handlePagarFatura}
            onEstornarFatura={handleEstornarFatura}
            feedbackMensagem={feedbackMensagem}
            onFecharFeedback={() => setFeedbackMensagem(null)}
          />
        )}

        {/* ABA 4: CATEGORIAS */}
        {activeTab === 'categorias' && (
          <CategoriasPage
            categorias={categorias}
            categoriasFiltradas={categoriasFiltradas}
            filtroTipoCategoria={filtroTipoCategoria}
            onChangeFiltroTipo={setFiltroTipoCategoria}
            onNovaCategoria={abrirModalNovaCategoria}
            onEditarCategoria={abrirModalEditarCategoria}
            onExcluirCategoria={handleExcluirCategoria}
            feedbackMensagem={feedbackMensagem}
            onFecharFeedback={() => setFeedbackMensagem(null)}
          />
        )}
      </main>

      {/* Modais */}
      <CategoriaModal
        aberto={modalCategoriaAberto}
        categoriaEmEdicao={categoriaEmEdicao}
        formCategoria={formCategoria}
        onChangeForm={setFormCategoria}
        onClose={fecharModalCategoria}
        onSubmit={handleSalvarCategoria}
        salvando={salvandoCategoria}
        erroModal={erroModalCategoria}
        onLimparErro={() => setErroModalCategoria(null)}
      />

      <MovimentacaoModal
        aberto={modalMovimentacaoAberto}
        movimentacaoEmEdicao={movimentacaoEmEdicao}
        formMovimentacao={formMovimentacao}
        categoriasDoTipoSelecionado={categoriasDoTipoSelecionado}
        onChangeForm={setFormMovimentacao}
        onTrocarTipo={handleTrocarTipoMovimentacao}
        onClose={fecharModalMovimentacao}
        onSubmit={handleSalvarMovimentacao}
        salvando={salvandoMovimentacao}
        erroModal={erroModalMovimentacao}
        onLimparErro={() => setErroModalMovimentacao(null)}
      />

      <CartaoModal
        aberto={modalCartaoAberto}
        cartaoEmEdicao={cartaoEmEdicao}
        formCartao={formCartao}
        onChangeForm={setFormCartao}
        onClose={fecharModalCartao}
        onSubmit={handleSalvarCartao}
        salvando={salvandoCartao}
        erroModal={erroModalCartao}
        onLimparErro={() => setErroModalCartao(null)}
      />

      <CompraCartaoModal
        aberto={modalCompraAberto}
        cartoes={cartoes}
        categoriasDespesa={categoriasDespesa}
        formCompra={formCompra}
        onChangeForm={setFormCompra}
        onClose={fecharModalCompra}
        onSubmit={handleSalvarCompra}
        salvando={salvandoCompra}
        erroModal={erroModalCompra}
        onLimparErro={() => setErroModalCompra(null)}
      />

      <ConfirmModal
        aberto={confirmacaoModal.aberto}
        titulo={confirmacaoModal.titulo}
        mensagem={confirmacaoModal.mensagem}
        textoConfirmar={confirmacaoModal.textoConfirmar}
        textoProcessando={confirmacaoModal.textoProcessando}
        variante={confirmacaoModal.variante}
        onConfirm={confirmacaoModal.onConfirm}
        onCancel={fecharConfirmacaoModal}
        processando={executandoConfirmacao}
      />

      {/* 4. Rodapé */}
      <footer className="footer">
        <p>
          <strong>MeuFinanceiro</strong> &bull; Laboratório de Programação (Ciência da Computação - Unifacvest) &bull; Equipe: Guilherme Buratto &amp; Jeferson Martins
        </p>
      </footer>
    </div>
  );
}

export default App;
