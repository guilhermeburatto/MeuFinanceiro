import { useState, useEffect } from 'react';
import { AlertCircle, Wallet } from 'lucide-react';
import { obterStatus, dashboardService, categoriaService, movimentacaoService } from './services/api';
import { formatarMoeda, obterIntervaloMes } from './utils/formatters';
import { useAuth } from './contexts/AuthContext';
import Header from './components/Header';
import NavTabs from './components/NavTabs';
import CategoriaModal from './components/CategoriaModal';
import MovimentacaoModal from './components/MovimentacaoModal';
import ConfirmModal from './components/ConfirmModal';
import DashboardPage from './pages/DashboardPage';
import MovimentacoesPage from './pages/MovimentacoesPage';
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
  movimentacoesRecentes: [],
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
  const [categorias, setCategorias] = useState([]);
  const [movimentacoes, setMovimentacoes] = useState([]);

  // Estados de Feedback (Alertas na interface)
  const [feedbackMensagem, setFeedbackMensagem] = useState(null);
  const [erroModalCategoria, setErroModalCategoria] = useState(null);
  const [erroModalMovimentacao, setErroModalMovimentacao] = useState(null);

  // Estado do Modal de Confirmação
  const [confirmacaoModal, setConfirmacaoModal] = useState({
    aberto: false,
    titulo: '',
    mensagem: '',
    onConfirm: null,
  });
  const [executandoConfirmacao, setExecutandoConfirmacao] = useState(false);

  // Estados de Gerenciamento de Categorias
  const [filtroTipoCategoria, setFiltroTipoCategoria] = useState('TODOS');
  const [modalCategoriaAberto, setModalCategoriaAberto] = useState(false);
  const [categoriaEmEdicao, setCategoriaEmEdicao] = useState(null);
  const [formCategoria, setFormCategoria] = useState({
    nome: '',
    tipo: 'DESPESA',
    cor: '#E53E3E',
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
      }, 4000);
    }
  };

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
          movimentacoesRecentes: resumoRes.movimentacoesRecentes ?? resumoRes.ultimasMovimentacoes ?? [],
        });
      }

      // 3. Carrega categorias
      const categoriasRes = await categoriaService.listar();
      setCategorias(categoriasRes || []);

      // 4. Carrega movimentações
      const movimentacoesRes = await movimentacaoService.listar();
      setMovimentacoes(movimentacoesRes || []);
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
      setCategorias([]);
      setMovimentacoes([]);
      setFeedbackMensagem(null);
      setModalCategoriaAberto(false);
      setModalMovimentacaoAberto(false);
      setConfirmacaoModal({ aberto: false, titulo: '', mensagem: '', onConfirm: null });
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
      if (categoriaEmEdicao) {
        const atualizada = await categoriaService.atualizar(categoriaEmEdicao.id, {
          nome: formCategoria.nome.trim(),
          tipo: formCategoria.tipo,
          cor: formCategoria.cor,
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
    setConfirmacaoModal({ aberto: false, titulo: '', mensagem: '', onConfirm: null });
  };

  const handleExcluirCategoria = (cat) => {
    setConfirmacaoModal({
      aberto: true,
      titulo: 'Excluir Categoria',
      mensagem: `Deseja realmente excluir a categoria "${cat.nome}"?`,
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
          setConfirmacaoModal({ aberto: false, titulo: '', mensagem: '', onConfirm: null });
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

  // Ao trocar o tipo no modal, ajusta automaticamente a categoria para uma compatível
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
          setConfirmacaoModal({ aberto: false, titulo: '', mensagem: '', onConfirm: null });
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
            feedbackMensagem={feedbackMensagem}
            onFecharFeedback={() => setFeedbackMensagem(null)}
          />
        )}

        {/* ABA 3: CATEGORIAS */}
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

      <ConfirmModal
        aberto={confirmacaoModal.aberto}
        titulo={confirmacaoModal.titulo}
        mensagem={confirmacaoModal.mensagem}
        textoConfirmar="Excluir"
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
