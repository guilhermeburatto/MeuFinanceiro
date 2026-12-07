import {
  Plus,
  Pencil,
  Trash2,
  RotateCcw,
  TrendingUp,
  TrendingDown,
  Download,
} from 'lucide-react';
import FeedbackAlert from '../components/FeedbackAlert';
import { formatarMoeda, formatarData } from '../utils/formatters';

/**
 * Aba de gerenciamento de movimentações (receitas e despesas) com filtros avançados.
 */
export default function MovimentacoesPage({
  movimentacoes,
  movimentacoesFiltradas,
  categorias,
  filtroTipo,
  onChangeFiltroTipo,
  filtroCategoria,
  onChangeFiltroCategoria,
  filtroDataInicio,
  onChangeFiltroDataInicio,
  filtroDataFim,
  onChangeFiltroDataFim,
  temFiltroAtivo,
  onLimparFiltros,
  totalFiltradoReceitas,
  totalFiltradoDespesas,
  onNovaMovimentacao,
  onEditarMovimentacao,
  onExcluirMovimentacao,
  onExportarCsv,
  feedbackMensagem,
  onFecharFeedback,
}) {
  return (
    <div>
      <FeedbackAlert mensagem={feedbackMensagem} onClose={onFecharFeedback} />

      {/* Barra de Ações Superior */}
      <div className="section-toolbar">
        <div>
          <h2 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--text-main)' }}>
            Gerenciamento de Lançamentos
          </h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            Registre, filtre e acompanhe todas as suas receitas e despesas
          </p>
        </div>

        <div className="mov-toolbar-actions">
          <button
            type="button"
            className="btn-secondary"
            onClick={onExportarCsv}
            disabled={movimentacoesFiltradas.length === 0}
            title={
              movimentacoesFiltradas.length === 0
                ? 'Sem lançamentos para exportar'
                : 'Baixar extrato filtrado em formato CSV (Excel)'
            }
          >
            <Download size={16} />
            Exportar CSV
          </button>

          <button
            type="button"
            className="btn-primary"
            onClick={onNovaMovimentacao}
          >
            <Plus size={18} />
            Novo Lançamento
          </button>
        </div>
      </div>

      {/* Barra de Filtros Avançados */}
      <div className="filter-bar-advanced">
        <div className="filter-row">
          {/* Filtro por Tipo */}
          <div className="filter-group">
            <button
              type="button"
              className={`filter-btn ${filtroTipo === 'TODOS' ? 'active' : ''}`}
              onClick={() => onChangeFiltroTipo('TODOS')}
            >
              Todas ({movimentacoes.length})
            </button>
            <button
              type="button"
              className={`filter-btn ${filtroTipo === 'DESPESA' ? 'active' : ''}`}
              onClick={() => onChangeFiltroTipo('DESPESA')}
            >
              Despesas ({movimentacoes.filter((m) => m.tipo === 'DESPESA').length})
            </button>
            <button
              type="button"
              className={`filter-btn ${filtroTipo === 'RECEITA' ? 'active' : ''}`}
              onClick={() => onChangeFiltroTipo('RECEITA')}
            >
              Receitas ({movimentacoes.filter((m) => m.tipo === 'RECEITA').length})
            </button>
          </div>

          {/* Filtro por Categoria */}
          <div className="filter-item">
            <label htmlFor="filter-cat">Categoria:</label>
            <select
              id="filter-cat"
              className="filter-select"
              value={filtroCategoria}
              onChange={(e) => onChangeFiltroCategoria(e.target.value)}
            >
              <option value="">Todas as categorias</option>
              {categorias.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  [{cat.tipo === 'RECEITA' ? 'Receita' : 'Despesa'}] {cat.nome}
                </option>
              ))}
            </select>
          </div>

          {/* Filtro por Período De / Até */}
          <div className="filter-item">
            <label htmlFor="filter-inicio">De:</label>
            <input
              id="filter-inicio"
              type="date"
              className="filter-date-input"
              value={filtroDataInicio}
              onChange={(e) => onChangeFiltroDataInicio(e.target.value)}
            />
          </div>

          <div className="filter-item">
            <label htmlFor="filter-fim">Até:</label>
            <input
              id="filter-fim"
              type="date"
              className="filter-date-input"
              value={filtroDataFim}
              onChange={(e) => onChangeFiltroDataFim(e.target.value)}
            />
          </div>

          {/* Botão para Limpar Filtros */}
          {temFiltroAtivo && (
            <button
              type="button"
              className="btn-clear-filters"
              onClick={onLimparFiltros}
              title="Redefinir todos os filtros"
            >
              <RotateCcw size={14} />
              Limpar Filtros
            </button>
          )}
        </div>

        {/* Linha de Resumo Consolidado do Filtro */}
        <div className="filter-summary-bar">
          <span>
            Exibindo <strong>{movimentacoesFiltradas.length}</strong> de {movimentacoes.length} lançamentos
          </span>
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <span>
              Receitas: <strong style={{ color: 'var(--success)' }}>+{formatarMoeda(totalFiltradoReceitas)}</strong>
            </span>
            <span>
              Despesas: <strong style={{ color: 'var(--danger)' }}>-{formatarMoeda(totalFiltradoDespesas)}</strong>
            </span>
          </div>
        </div>
      </div>

      {/* Tabela / Lista de Lançamentos Interativa */}
      {movimentacoesFiltradas.length > 0 ? (
        <div className="panel-card">
          <div className="transactions-list">
            {movimentacoesFiltradas.map((mov) => {
              const isReceita = mov.tipo === 'RECEITA';
              return (
                <div key={mov.id} className="transaction-item">
                  <div className="transaction-left">
                    <div className={`transaction-icon ${isReceita ? 'income' : 'expense'}`}>
                      {isReceita ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
                    </div>
                    <div className="transaction-details">
                      <span className="transaction-desc" style={{ fontSize: '0.95rem' }}>
                        {mov.descricao}
                      </span>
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

                  <div className="transaction-right">
                    <div className={`transaction-amount ${isReceita ? 'income' : 'expense'}`}>
                      {isReceita ? '+' : '-'} {formatarMoeda(mov.valor)}
                    </div>

                    <div className="transaction-actions">
                      <button
                        type="button"
                        className="btn-icon edit"
                        title="Editar Lançamento"
                        onClick={() => onEditarMovimentacao(mov)}
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        type="button"
                        className="btn-icon delete"
                        title="Excluir Lançamento"
                        onClick={() => onExcluirMovimentacao(mov)}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="panel-card">
          <div className="empty-state">
            <p>
              {temFiltroAtivo
                ? 'Nenhum lançamento encontrado para os filtros aplicados.'
                : 'Nenhuma movimentação cadastrada até o momento.'}
            </p>
            {temFiltroAtivo && (
              <button
                type="button"
                className="btn-secondary"
                style={{ marginTop: '0.75rem' }}
                onClick={onLimparFiltros}
              >
                Limpar Filtros
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
