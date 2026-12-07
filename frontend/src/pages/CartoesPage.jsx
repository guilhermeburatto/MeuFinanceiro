import {
  CreditCard,
  Plus,
  ShoppingBag,
  Pencil,
  Trash2,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  RotateCcw,
  Receipt,
  Calendar,
} from 'lucide-react';
import FeedbackAlert from '../components/FeedbackAlert';
import { formatarMoeda, formatarData, formatarMesAno } from '../utils/formatters';

/**
 * Aba Cartões de Crédito: gestão de cartões, barra de limite usado/disponível,
 * fatura mensal com pagamento/estorno e histórico de compras parceladas.
 */
export default function CartoesPage({
  cartoes,
  cartaoSelecionadoId,
  onSelecionarCartao,
  periodoFatura,
  onMesAnteriorFatura,
  onProximoMesFatura,
  faturaAtual,
  comprasCartao,
  carregandoDetalhes,
  processandoFatura,
  onNovoCartao,
  onEditarCartao,
  onExcluirCartao,
  onNovaCompra,
  onExcluirCompra,
  onPagarFatura,
  onEstornarFatura,
  feedbackMensagem,
  onFecharFeedback,
}) {
  const cartaoAtivo =
    cartoes.find((c) => c.id === cartaoSelecionadoId) || cartoes[0] || null;

  const obterClasseBarraLimite = (percentual) => {
    if (percentual >= 90) return 'danger';
    if (percentual >= 75) return 'warning';
    return 'safe';
  };

  return (
    <div>
      <FeedbackAlert mensagem={feedbackMensagem} onClose={onFecharFeedback} />

      {/* Cabeçalho e Ações */}
      <div className="period-bar">
        <div className="period-title">
          <h2>Cartões de Crédito</h2>
          <p>Controle limites, compras parceladas e faturas mensais sem misturar com o saldo em conta</p>
        </div>

        <div className="cartoes-header-actions">
          {cartoes.length > 0 && (
            <button type="button" className="btn-secondary" onClick={onNovaCompra}>
              <ShoppingBag size={16} />
              Nova Compra
            </button>
          )}
          <button type="button" className="btn-primary" onClick={onNovoCartao}>
            <Plus size={18} />
            Novo Cartão
          </button>
        </div>
      </div>

      {/* Lista / Grade de Cartões */}
      {cartoes.length === 0 ? (
        <div className="panel-card">
          <div className="empty-state">
            <CreditCard size={40} color="var(--text-light)" style={{ marginBottom: '0.75rem' }} />
            <p style={{ marginBottom: '1rem' }}>
              Você ainda não cadastrou nenhum cartão de crédito.
            </p>
            <button type="button" className="btn-primary" onClick={onNovoCartao}>
              <Plus size={18} />
              Cadastrar Primeiro Cartão
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="credit-cards-grid">
            {cartoes.map((cartao) => {
              const selecionado = cartaoAtivo?.id === cartao.id;
              const corCartao = cartao.cor || '#805AD5';
              const classeBarra = obterClasseBarraLimite(cartao.percentualUso);

              return (
                <div
                  key={cartao.id}
                  className={`credit-card-item ${selecionado ? 'selected' : ''}`}
                  style={{ '--card-accent': corCartao }}
                  onClick={() => onSelecionarCartao(cartao.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelecionarCartao(cartao.id);
                    }
                  }}
                >
                  <div className="credit-card-top">
                    <div className="credit-card-title">
                      <span
                        className="credit-card-badge-icon"
                        style={{ backgroundColor: corCartao }}
                      >
                        <CreditCard size={16} />
                      </span>
                      <div>
                        <h4>{cartao.nome}</h4>
                        <span className="credit-card-dates">
                          Fecha dia {cartao.diaFechamento} &bull; Vence dia {cartao.diaVencimento}
                        </span>
                      </div>
                    </div>

                    <div
                      className="category-card-actions"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        className="btn-icon edit"
                        title="Editar cartão"
                        onClick={() => onEditarCartao(cartao)}
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        type="button"
                        className="btn-icon delete"
                        title="Excluir cartão"
                        onClick={() => onExcluirCartao(cartao)}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>

                  <div className="credit-card-limits">
                    <div className="credit-card-limit-row">
                      <span>Disponível</span>
                      <strong className="limit-available">
                        {formatarMoeda(cartao.limiteDisponivel)}
                      </strong>
                    </div>

                    <div className="progress-track credit-card-progress">
                      <div
                        className={`progress-fill limit-bar-${classeBarra}`}
                        style={{ width: `${cartao.percentualUso}%` }}
                      ></div>
                    </div>

                    <div className="credit-card-limit-meta">
                      <span>Usado: {formatarMoeda(cartao.limiteUsado)} ({cartao.percentualUso}%)</span>
                      <span>Limite: {formatarMoeda(cartao.limite)}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Detalhes do Cartão Selecionado: Fatura Mensal + Histórico de Compras */}
          {cartaoAtivo && (
            <div className="dashboard-grid" style={{ marginTop: '1.5rem' }}>
              {/* Painel 1: Fatura Mensal */}
              <div className="panel-card">
                <div className="panel-header fatura-panel-header">
                  <h3>
                    <Receipt size={18} color={cartaoAtivo.cor || 'var(--primary)'} />
                    Fatura &bull; {cartaoAtivo.nome}
                  </h3>

                  <div className="period-selector">
                    <button
                      type="button"
                      className="period-nav-btn"
                      onClick={onMesAnteriorFatura}
                      title="Fatura anterior"
                    >
                      <ChevronLeft size={16} />
                    </button>
                    <span className="period-current-label">
                      <Calendar size={14} />
                      {formatarMesAno(periodoFatura.ano, periodoFatura.mes - 1)}
                    </span>
                    <button
                      type="button"
                      className="period-nav-btn"
                      onClick={onProximoMesFatura}
                      title="Próxima fatura"
                    >
                      <ChevronRight size={16} />
                    </button>
                  </div>
                </div>

                {carregandoDetalhes && !faturaAtual ? (
                  <div className="empty-state">
                    <p>Carregando fatura...</p>
                  </div>
                ) : (
                  <>
                    <div className="fatura-summary-box">
                      <div>
                        <span className="fatura-summary-label">Total da Fatura</span>
                        <div className="fatura-summary-value">
                          {formatarMoeda(faturaAtual?.totalFatura || 0)}
                        </div>
                        <span className="fatura-summary-sub">
                          Vencimento dia {cartaoAtivo.diaVencimento} &bull;{' '}
                          {faturaAtual?.quantidadeParcelas || 0} lançamento(s)
                        </span>
                      </div>

                      <div className="fatura-summary-right">
                        {faturaAtual?.paga ? (
                          <>
                            <span className="fatura-status-badge paid">
                              <CheckCircle2 size={14} />
                              Paga
                              {faturaAtual.dataPagamento
                                ? ` em ${formatarData(faturaAtual.dataPagamento)}`
                                : ''}
                            </span>
                            <button
                              type="button"
                              className="btn-secondary fatura-action-btn"
                              onClick={onEstornarFatura}
                              disabled={processandoFatura}
                            >
                              <RotateCcw size={14} />
                              {processandoFatura ? 'Processando...' : 'Estornar Pagamento'}
                            </button>
                          </>
                        ) : (faturaAtual?.totalFatura || 0) > 0 ? (
                          <>
                            <span className="fatura-status-badge open">Em Aberto</span>
                            <button
                              type="button"
                              className="btn-primary fatura-action-btn"
                              onClick={onPagarFatura}
                              disabled={processandoFatura}
                            >
                              <CheckCircle2 size={15} />
                              {processandoFatura ? 'Pagando...' : 'Pagar Fatura'}
                            </button>
                          </>
                        ) : (
                          <span className="fatura-status-badge empty">Sem Lançamentos</span>
                        )}
                      </div>
                    </div>

                    {faturaAtual?.parcelas && faturaAtual.parcelas.length > 0 ? (
                      <div className="transactions-list">
                        {faturaAtual.parcelas.map((parcela) => (
                          <div key={parcela.id} className="transaction-item">
                            <div className="transaction-left">
                              <div className="transaction-details">
                                <span className="transaction-desc">{parcela.descricao}</span>
                                <div className="transaction-meta">
                                  <span>Compra em {formatarData(parcela.dataCompra)}</span>
                                  <span className="parcela-pill">
                                    {parcela.totalParcelas > 1
                                      ? `Parcela ${parcela.numeroParcela}/${parcela.totalParcelas}`
                                      : 'À vista'}
                                  </span>
                                  {parcela.categoria && (
                                    <span className="category-pill">
                                      <span
                                        className="color-dot"
                                        style={{
                                          backgroundColor: parcela.categoria.cor || '#718096',
                                        }}
                                      ></span>
                                      {parcela.categoria.nome}
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>

                            <div className="transaction-amount expense">
                              {formatarMoeda(parcela.valor)}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="empty-state">
                        <p>Nenhuma parcela lançada na fatura deste mês.</p>
                      </div>
                    )}
                  </>
                )}
              </div>

              {/* Painel 2: Histórico de Compras do Cartão */}
              <div className="panel-card">
                <div className="panel-header">
                  <h3>
                    <ShoppingBag size={18} color={cartaoAtivo.cor || 'var(--primary)'} />
                    Compras Registradas ({comprasCartao.length})
                  </h3>
                  <button
                    type="button"
                    className="btn-secondary"
                    style={{ padding: '0.38rem 0.75rem', fontSize: '0.8rem' }}
                    onClick={onNovaCompra}
                  >
                    <Plus size={15} />
                    Lançar Compra
                  </button>
                </div>

                {comprasCartao.length > 0 ? (
                  <div className="transactions-list">
                    {comprasCartao.map((compra) => (
                      <div key={compra.id} className="transaction-item">
                        <div className="transaction-left">
                          <div className="transaction-details">
                            <span className="transaction-desc">{compra.descricao}</span>
                            <div className="transaction-meta">
                              <span>{formatarData(compra.dataCompra)}</span>
                              <span className="parcela-pill">
                                {compra.totalParcelas > 1
                                  ? `${compra.totalParcelas}x (${compra.parcelasPagas}/${compra.totalParcelas} pagas)`
                                  : compra.parcelasPagas > 0
                                  ? 'À vista (paga)'
                                  : 'À vista'}
                              </span>
                              {compra.categoria && (
                                <span className="category-pill">
                                  <span
                                    className="color-dot"
                                    style={{
                                      backgroundColor: compra.categoria.cor || '#718096',
                                    }}
                                  ></span>
                                  {compra.categoria.nome}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="transaction-right">
                          <div className="transaction-amount expense">
                            {formatarMoeda(compra.valorTotal)}
                          </div>
                          <div className="transaction-actions">
                            <button
                              type="button"
                              className="btn-icon delete"
                              title="Excluir compra"
                              onClick={() => onExcluirCompra(compra)}
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="empty-state">
                    <p>Nenhuma compra registrada neste cartão ainda.</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
