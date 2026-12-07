import { Tags, X } from 'lucide-react';
import FeedbackAlert from './FeedbackAlert';
import { PALETA_CORES } from '../utils/formatters';

/**
 * Modal de criação e edição de categorias financeiras.
 */
export default function CategoriaModal({
  aberto,
  categoriaEmEdicao,
  formCategoria,
  onChangeForm,
  onClose,
  onSubmit,
  salvando,
  erroModal,
  onLimparErro,
}) {
  if (!aberto) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-container">
        <div className="modal-header">
          <h3>
            <Tags size={20} color="var(--primary)" />
            {categoriaEmEdicao ? 'Editar Categoria' : 'Nova Categoria'}
          </h3>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={onSubmit}>
          <div className="modal-body">
            <FeedbackAlert
              mensagem={erroModal ? { tipo: 'error', texto: erroModal } : null}
              onClose={onLimparErro}
            />
            <div className="form-group">
              <label htmlFor="cat-nome">Nome da Categoria *</label>
              <input
                id="cat-nome"
                type="text"
                className="form-control"
                placeholder="Ex: Alimentação, Investimentos..."
                value={formCategoria.nome}
                onChange={(e) => onChangeForm({ ...formCategoria, nome: e.target.value })}
                maxLength={100}
                required
                autoFocus
              />
            </div>

            <div className="form-group">
              <label htmlFor="cat-tipo">Tipo de Categoria *</label>
              <select
                id="cat-tipo"
                className="form-control"
                value={formCategoria.tipo}
                onChange={(e) => {
                  const novoTipo = e.target.value;
                    onChangeForm({
                      ...formCategoria,
                      tipo: novoTipo,
                      cor:
                        novoTipo === 'RECEITA' && formCategoria.cor === '#E53E3E'
                          ? '#38A169'
                          : formCategoria.cor,
                      metaMensal: novoTipo === 'RECEITA' ? '' : formCategoria.metaMensal,
                    });
                  }}
                >
                  <option value="DESPESA">Despesa (gastos/saídas)</option>
                  <option value="RECEITA">Receita (ganhos/entradas)</option>
                </select>
              </div>

              {formCategoria.tipo === 'DESPESA' && (
                <div className="form-group">
                  <label htmlFor="cat-meta">Meta Mensal de Gastos (R$) — opcional</label>
                  <input
                    id="cat-meta"
                    type="number"
                    step="0.01"
                    min="0.01"
                    className="form-control"
                    placeholder="Ex: 800,00 (deixe vazio sem teto)"
                    value={formCategoria.metaMensal ?? ''}
                    onChange={(e) =>
                      onChangeForm({ ...formCategoria, metaMensal: e.target.value })
                    }
                  />
                  <small style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>
                    Defina um teto mensal para acompanhar alertas visuais no Dashboard.
                  </small>
                </div>
              )}

            <div className="form-group">
              <label>Cor de Identificação</label>
              <div className="color-picker-wrapper">
                <div className="color-swatches">
                  {PALETA_CORES.map((corItem) => (
                    <button
                      key={corItem}
                      type="button"
                      className={`color-swatch-btn ${formCategoria.cor === corItem ? 'selected' : ''}`}
                      style={{ backgroundColor: corItem }}
                      onClick={() => onChangeForm({ ...formCategoria, cor: corItem })}
                      title={corItem}
                    />
                  ))}
                </div>

                <div className="custom-color-row">
                  <input
                    type="color"
                    className="input-color-native"
                    value={formCategoria.cor}
                    onChange={(e) =>
                      onChangeForm({ ...formCategoria, cor: e.target.value.toUpperCase() })
                    }
                    title="Escolha uma cor personalizada"
                  />
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontFamily: 'monospace' }}>
                    {formCategoria.cor}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="modal-footer">
            <button
              type="button"
              className="btn-secondary"
              onClick={onClose}
              disabled={salvando}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="btn-primary"
              disabled={salvando}
            >
              {salvando
                ? 'Salvando...'
                : categoriaEmEdicao
                ? 'Salvar Alterações'
                : 'Criar Categoria'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
