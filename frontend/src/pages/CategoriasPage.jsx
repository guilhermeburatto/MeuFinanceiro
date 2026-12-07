import { Plus, Pencil, Trash2, Target } from 'lucide-react';
import FeedbackAlert from '../components/FeedbackAlert';
import { formatarMoeda } from '../utils/formatters';

/**
 * Aba de gerenciamento interativo de categorias financeiras.
 */
export default function CategoriasPage({
  categorias,
  categoriasFiltradas,
  filtroTipoCategoria,
  onChangeFiltroTipo,
  onNovaCategoria,
  onEditarCategoria,
  onExcluirCategoria,
  feedbackMensagem,
  onFecharFeedback,
}) {
  return (
    <div>
      <FeedbackAlert mensagem={feedbackMensagem} onClose={onFecharFeedback} />

      {/* Barra de Ações: Filtros por Tipo e Botão Nova Categoria */}
      <div className="section-toolbar">
        <div className="filter-group">
          <button
            type="button"
            className={`filter-btn ${filtroTipoCategoria === 'TODOS' ? 'active' : ''}`}
            onClick={() => onChangeFiltroTipo('TODOS')}
          >
            Todas ({categorias.length})
          </button>
          <button
            type="button"
            className={`filter-btn ${filtroTipoCategoria === 'DESPESA' ? 'active' : ''}`}
            onClick={() => onChangeFiltroTipo('DESPESA')}
          >
            Despesas ({categorias.filter((c) => c.tipo === 'DESPESA').length})
          </button>
          <button
            type="button"
            className={`filter-btn ${filtroTipoCategoria === 'RECEITA' ? 'active' : ''}`}
            onClick={() => onChangeFiltroTipo('RECEITA')}
          >
            Receitas ({categorias.filter((c) => c.tipo === 'RECEITA').length})
          </button>
        </div>

        <button
          type="button"
          className="btn-primary"
          onClick={onNovaCategoria}
        >
          <Plus size={18} />
          Nova Categoria
        </button>
      </div>

      {/* Grade de Cards de Categoria com Ações de Edição e Exclusão */}
      {categoriasFiltradas.length > 0 ? (
        <div className="categories-preview-grid">
          {categoriasFiltradas.map((cat) => (
            <div
              key={cat.id}
              className="cat-card-interactive"
              style={{ borderLeftColor: cat.cor || 'var(--primary)' }}
            >
              <div className="cat-card-left">
                <span
                  className="color-dot"
                  style={{ backgroundColor: cat.cor || 'var(--primary)' }}
                ></span>
                <div>
                  <span style={{ fontWeight: 600, fontSize: '0.9rem', display: 'block' }}>
                    {cat.nome}
                  </span>
                  <div className="cat-card-badges">
                    <span className={`cat-type ${cat.tipo}`}>
                      {cat.tipo}
                    </span>
                    {cat.tipo === 'DESPESA' && Number(cat.metaMensal) > 0 && (
                      <span className="cat-meta-badge" title="Meta mensal configurada">
                        <Target size={11} />
                        Meta: {formatarMoeda(Number(cat.metaMensal))}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="cat-card-actions">
                <button
                  type="button"
                  className="btn-icon edit"
                  title="Editar Categoria"
                  onClick={() => onEditarCategoria(cat)}
                >
                  <Pencil size={15} />
                </button>
                <button
                  type="button"
                  className="btn-icon delete"
                  title="Excluir Categoria"
                  onClick={() => onExcluirCategoria(cat)}
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="panel-card">
          <div className="empty-state">
            <p>Nenhuma categoria encontrada com o filtro selecionado.</p>
          </div>
        </div>
      )}
    </div>
  );
}
