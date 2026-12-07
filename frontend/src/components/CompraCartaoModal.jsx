import { ShoppingBag, X } from 'lucide-react';
import FeedbackAlert from './FeedbackAlert';
import { formatarMoeda } from '../utils/formatters';

/**
 * Modal para registrar uma compra à vista ou parcelada no cartão de crédito.
 */
export default function CompraCartaoModal({
  aberto,
  cartoes,
  categoriasDespesa,
  formCompra,
  onChangeForm,
  onClose,
  onSubmit,
  salvando,
  erroModal,
  onLimparErro,
}) {
  if (!aberto) return null;

  const cartaoEscolhido = cartoes.find((c) => String(c.id) === String(formCompra.cartaoId));
  const valorNum = parseFloat(formCompra.valorTotal) || 0;
  const parcelasNum = Math.max(1, parseInt(formCompra.totalParcelas, 10) || 1);
  const valorEstimadoParcela = valorNum > 0 ? valorNum / parcelasNum : 0;

  return (
    <div className="modal-overlay">
      <div className="modal-container">
        <div className="modal-header">
          <h3>
            <ShoppingBag size={20} color="var(--primary)" />
            Nova Compra no Cartão
          </h3>
          <button type="button" className="modal-close-btn" onClick={onClose}>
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
              <label htmlFor="compra-cartao">Cartão de Crédito *</label>
              <select
                id="compra-cartao"
                className="form-control"
                value={formCompra.cartaoId}
                onChange={(e) => onChangeForm({ ...formCompra, cartaoId: e.target.value })}
                required
              >
                <option value="" disabled>
                  Selecione um cartão...
                </option>
                {cartoes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nome} (Disp.: {formatarMoeda(c.limiteDisponivel)})
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="compra-desc">Descrição da Compra *</label>
              <input
                id="compra-desc"
                type="text"
                className="form-control"
                placeholder="Ex: Notebook, Supermercado, Uber..."
                value={formCompra.descricao}
                onChange={(e) => onChangeForm({ ...formCompra, descricao: e.target.value })}
                maxLength={255}
                required
                autoFocus
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <div className="form-group">
                <label htmlFor="compra-valor">Valor Total (R$) *</label>
                <input
                  id="compra-valor"
                  type="number"
                  step="0.01"
                  min="0.01"
                  className="form-control"
                  placeholder="0,00"
                  value={formCompra.valorTotal}
                  onChange={(e) => onChangeForm({ ...formCompra, valorTotal: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="compra-parcelas">Parcelas (1 a 48) *</label>
                <input
                  id="compra-parcelas"
                  type="number"
                  min="1"
                  max="48"
                  className="form-control"
                  value={formCompra.totalParcelas}
                  onChange={(e) =>
                    onChangeForm({ ...formCompra, totalParcelas: e.target.value })
                  }
                  required
                />
              </div>
            </div>

            {valorNum > 0 && (
              <div className="compra-parcela-preview">
                <span>
                  {parcelasNum === 1
                    ? `À vista: ${formatarMoeda(valorNum)}`
                    : `${parcelasNum}x de ${formatarMoeda(valorEstimadoParcela)}`}
                </span>
                {cartaoEscolhido && (
                  <small>
                    Fecha dia {cartaoEscolhido.diaFechamento} (compras a partir desse dia vão para a próxima fatura)
                  </small>
                )}
              </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <div className="form-group">
                <label htmlFor="compra-data">Data da Compra *</label>
                <input
                  id="compra-data"
                  type="date"
                  className="form-control"
                  value={formCompra.dataCompra}
                  onChange={(e) => onChangeForm({ ...formCompra, dataCompra: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="compra-cat">Categoria (Despesa) *</label>
                <select
                  id="compra-cat"
                  className="form-control"
                  value={formCompra.categoriaId}
                  onChange={(e) => onChangeForm({ ...formCompra, categoriaId: e.target.value })}
                  required
                >
                  <option value="" disabled>
                    Selecione...
                  </option>
                  {categoriasDespesa.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.nome}
                    </option>
                  ))}
                </select>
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
              disabled={salvando || !formCompra.cartaoId || !formCompra.categoriaId}
            >
              {salvando ? 'Registrando...' : 'Registrar Compra'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
