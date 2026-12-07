import { ArrowLeftRight, TrendingDown, TrendingUp, X } from 'lucide-react';
import FeedbackAlert from './FeedbackAlert';

/**
 * Modal de criação e edição de movimentações (receitas e despesas).
 */
export default function MovimentacaoModal({
  aberto,
  movimentacaoEmEdicao,
  formMovimentacao,
  categoriasDoTipoSelecionado,
  onChangeForm,
  onTrocarTipo,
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
            <ArrowLeftRight size={20} color="var(--primary)" />
            {movimentacaoEmEdicao ? 'Editar Lançamento' : 'Novo Lançamento'}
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
            {/* Seletor de Tipo (Despesa ou Receita) */}
            <div className="type-toggle-group">
              <button
                type="button"
                className={`type-toggle-btn ${formMovimentacao.tipo === 'DESPESA' ? 'selected-despesa' : ''}`}
                onClick={() => onTrocarTipo('DESPESA')}
              >
                <TrendingDown size={18} />
                Despesa
              </button>
              <button
                type="button"
                className={`type-toggle-btn ${formMovimentacao.tipo === 'RECEITA' ? 'selected-receita' : ''}`}
                onClick={() => onTrocarTipo('RECEITA')}
              >
                <TrendingUp size={18} />
                Receita
              </button>
            </div>

            {/* Campo Descrição */}
            <div className="form-group">
              <label htmlFor="mov-desc">Descrição *</label>
              <input
                id="mov-desc"
                type="text"
                className="form-control"
                placeholder={
                  formMovimentacao.tipo === 'DESPESA'
                    ? 'Ex: Supermercado, Gasolina, Aluguel...'
                    : 'Ex: Salário, Rendimentos, Freelance...'
                }
                value={formMovimentacao.descricao}
                onChange={(e) =>
                  onChangeForm({ ...formMovimentacao, descricao: e.target.value })
                }
                maxLength={255}
                required
                autoFocus
              />
            </div>

            {/* Grid de Valor e Data lado a lado */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <div className="form-group">
                <label htmlFor="mov-valor">Valor (R$) *</label>
                <input
                  id="mov-valor"
                  type="number"
                  step="0.01"
                  min="0.01"
                  className="form-control"
                  placeholder="0,00"
                  value={formMovimentacao.valor}
                  onChange={(e) =>
                    onChangeForm({ ...formMovimentacao, valor: e.target.value })
                  }
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="mov-data">Data *</label>
                <input
                  id="mov-data"
                  type="date"
                  className="form-control"
                  value={formMovimentacao.data}
                  onChange={(e) =>
                    onChangeForm({ ...formMovimentacao, data: e.target.value })
                  }
                  required
                />
              </div>
            </div>

            {/* Campo Categoria (Filtrado pelo Tipo Selecionado) */}
            <div className="form-group">
              <label htmlFor="mov-cat">
                Categoria ({formMovimentacao.tipo === 'DESPESA' ? 'Despesas' : 'Receitas'}) *
              </label>
              <select
                id="mov-cat"
                className="form-control"
                value={formMovimentacao.categoriaId}
                onChange={(e) =>
                  onChangeForm({ ...formMovimentacao, categoriaId: e.target.value })
                }
                required
              >
                <option value="" disabled>
                  Selecione uma categoria...
                </option>
                {categoriasDoTipoSelecionado.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.nome}
                  </option>
                ))}
              </select>
              {categoriasDoTipoSelecionado.length === 0 && (
                <small style={{ color: 'var(--danger)', fontSize: '0.75rem' }}>
                  Nenhuma categoria de {formMovimentacao.tipo.toLowerCase()} cadastrada. Cadastre uma categoria primeiro na aba Categorias.
                </small>
              )}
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
              disabled={salvando || !formMovimentacao.categoriaId}
            >
              {salvando
                ? 'Salvando...'
                : movimentacaoEmEdicao
                ? 'Salvar Alterações'
                : 'Registrar Lançamento'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
