import {
  Wallet,
  TrendingUp,
  TrendingDown,
  ArrowLeftRight,
  RefreshCw,
  PieChart as ChartPieIcon,
  ChevronLeft,
  ChevronRight,
  Calendar,
} from 'lucide-react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import { formatarMoeda, formatarData, formatarMesAno } from '../utils/formatters';

/**
 * Aba principal do Dashboard financeiro com métricas, gráfico Donut e lançamentos recentes.
 */
export default function DashboardPage({
  resumo,
  loadingDados,
  onRefresh,
  tipoGraficoDashboard,
  onChangeTipoGrafico,
  periodoDashboard,
  onMesAnterior,
  onProximoMes,
  onAlternarModoPeriodo,
}) {
  const dadosGraficoDashboard =
    tipoGraficoDashboard === 'DESPESA'
      ? resumo.despesasPorCategoria || []
      : resumo.receitasPorCategoria || [];

  const modoTodos = periodoDashboard?.modo === 'todos';

  return (
    <div>
      {/* Barra de Período e Atualização */}
      <div className="period-bar">
        <div className="period-title">
          <h2>Visão Geral Financeira</h2>
          <p>
            {modoTodos
              ? 'Consolidado de todos os períodos registrados'
              : `Resumo financeiro de ${formatarMesAno(periodoDashboard.ano, periodoDashboard.mes)}`}
          </p>
        </div>

        <div className="period-actions">
          <div className="period-selector" role="group" aria-label="Seleção de período">
            <button
              type="button"
              className="period-nav-btn"
              onClick={onMesAnterior}
              title="Mês anterior"
              aria-label="Mês anterior"
              disabled={loadingDados}
            >
              <ChevronLeft size={16} />
            </button>

            <button
              type="button"
              className={`period-current-label ${!modoTodos ? 'active' : ''}`}
              onClick={() => onAlternarModoPeriodo('mes')}
              title="Exibir mês selecionado"
              disabled={loadingDados}
            >
              <Calendar size={14} />
              <span>{formatarMesAno(periodoDashboard.ano, periodoDashboard.mes)}</span>
            </button>

            <button
              type="button"
              className="period-nav-btn"
              onClick={onProximoMes}
              title="Próximo mês"
              aria-label="Próximo mês"
              disabled={loadingDados}
            >
              <ChevronRight size={16} />
            </button>
          </div>

          <button
            type="button"
            className={`period-all-btn ${modoTodos ? 'active' : ''}`}
            onClick={() => onAlternarModoPeriodo(modoTodos ? 'mes' : 'todos')}
            disabled={loadingDados}
          >
            Todos os períodos
          </button>

          <button
            type="button"
            className="btn-refresh"
            onClick={onRefresh}
            disabled={loadingDados}
          >
            <RefreshCw size={16} className={loadingDados ? 'status-dot' : ''} />
            {loadingDados ? 'Atualizando...' : 'Atualizar Dados'}
          </button>
        </div>
      </div>

      {/* Cards de Métricas Principais */}
      <div className="metrics-grid">
        {/* Card Receitas */}
        <div className="metric-card">
          <div className="metric-info">
            <h3>Receitas</h3>
            <div className="metric-value income">{formatarMoeda(resumo.totalReceitas)}</div>
          </div>
          <div className="metric-icon-box income">
            <TrendingUp size={24} />
          </div>
        </div>

        {/* Card Despesas */}
        <div className="metric-card">
          <div className="metric-info">
            <h3>Despesas</h3>
            <div className="metric-value expense">{formatarMoeda(resumo.totalDespesas)}</div>
          </div>
          <div className="metric-icon-box expense">
            <TrendingDown size={24} />
          </div>
        </div>

        {/* Card Saldo Líquido */}
        <div className="metric-card">
          <div className="metric-info">
            <h3>Saldo Atual</h3>
            <div className={`metric-value ${resumo.saldo >= 0 ? 'positive' : 'negative'}`}>
              {formatarMoeda(resumo.saldo)}
            </div>
          </div>
          <div className="metric-icon-box balance">
            <Wallet size={24} />
          </div>
        </div>
      </div>

      {/* Painéis Inferiores */}
      <div className="dashboard-grid">
        {/* Distribuição por Categoria com Gráfico Donut */}
        <div className="panel-card">
          <div className="panel-header">
            <h3>
              <ChartPieIcon size={18} color="var(--primary)" />
              Distribuição por Categoria
            </h3>
            <div className="chart-toggle-group">
              <button
                type="button"
                className={`btn-chart-toggle ${tipoGraficoDashboard === 'DESPESA' ? 'active danger' : ''}`}
                onClick={() => onChangeTipoGrafico('DESPESA')}
              >
                Despesas
              </button>
              <button
                type="button"
                className={`btn-chart-toggle ${tipoGraficoDashboard === 'RECEITA' ? 'active success' : ''}`}
                onClick={() => onChangeTipoGrafico('RECEITA')}
              >
                Receitas
              </button>
            </div>
          </div>

          {dadosGraficoDashboard && dadosGraficoDashboard.length > 0 ? (
            <>
              <div className="chart-container">
                <ResponsiveContainer width="100%" height={240}>
                  <PieChart>
                    <Pie
                      data={dadosGraficoDashboard}
                      dataKey="total"
                      nameKey="nome"
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={85}
                      paddingAngle={4}
                    >
                      {dadosGraficoDashboard.map((entry, index) => (
                        <Cell
                          key={`cell-${entry.categoriaId || index}`}
                          fill={
                            entry.cor ||
                            (tipoGraficoDashboard === 'DESPESA' ? '#E53E3E' : '#38A169')
                          }
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value, name, props) => {
                        const perc = props?.payload?.percentual;
                        const texto =
                          perc !== undefined
                            ? `${formatarMoeda(value)} (${perc}%)`
                            : formatarMoeda(value);
                        return [texto, name];
                      }}
                      contentStyle={{
                        backgroundColor: 'var(--bg-card)',
                        borderRadius: '8px',
                        border: '1px solid var(--border-color)',
                        boxShadow: 'var(--shadow-md)',
                        color: 'var(--text-main)',
                        fontSize: '0.85rem',
                      }}
                      itemStyle={{
                        color: 'var(--text-main)',
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="categories-list">
                {dadosGraficoDashboard.map((cat) => (
                  <div key={cat.categoriaId} className="category-item">
                    <div className="category-row">
                      <span className="category-label">
                        <span
                          className="color-dot"
                          style={{
                            backgroundColor:
                              cat.cor ||
                              (tipoGraficoDashboard === 'DESPESA' ? '#E53E3E' : '#38A169'),
                          }}
                        ></span>
                        {cat.nome}
                      </span>
                      <div className="category-amounts">
                        <span>{formatarMoeda(cat.total)}</span>
                        <span className="category-percentage">{cat.percentual}%</span>
                      </div>
                    </div>
                    <div className="progress-track">
                      <div
                        className="progress-fill"
                        style={{
                          width: `${cat.percentual}%`,
                          backgroundColor:
                            cat.cor ||
                            (tipoGraficoDashboard === 'DESPESA' ? '#E53E3E' : '#38A169'),
                        }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="empty-state">
              <p>
                Nenhuma {tipoGraficoDashboard === 'DESPESA' ? 'despesa' : 'receita'} registrada para o período selecionado.
              </p>
            </div>
          )}
        </div>

        {/* Últimas Movimentações */}
        <div className="panel-card">
          <div className="panel-header">
            <h3>
              <ArrowLeftRight size={18} color="var(--primary)" />
              Movimentações Recentes
            </h3>
          </div>

          {resumo.movimentacoesRecentes && resumo.movimentacoesRecentes.length > 0 ? (
            <div className="transactions-list">
              {resumo.movimentacoesRecentes.map((mov) => {
                const isReceita = mov.tipo === 'RECEITA';
                return (
                  <div key={mov.id} className="transaction-item">
                    <div className="transaction-left">
                      <div className={`transaction-icon ${isReceita ? 'income' : 'expense'}`}>
                        {isReceita ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
                      </div>
                      <div className="transaction-details">
                        <span className="transaction-desc">{mov.descricao}</span>
                        <div className="transaction-meta">
                          <span>{formatarData(mov.data)}</span>
                          {mov.categoria && (
                            <span className="category-pill">
                              <span
                                className="color-dot"
                                style={{ backgroundColor: mov.categoria.cor || '#718096' }}
                              ></span>
                              {mov.categoria.nome}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className={`transaction-amount ${isReceita ? 'income' : 'expense'}`}>
                      {isReceita ? '+' : '-'} {formatarMoeda(mov.valor)}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="empty-state">
              <p>Nenhuma movimentação registrada até o momento.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
