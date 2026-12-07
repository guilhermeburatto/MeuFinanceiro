import { CreditCard, X } from 'lucide-react';
import FeedbackAlert from './FeedbackAlert';
import { PALETA_CORES } from '../utils/formatters';

/**
 * Modal de criação e edição de cartões de crédito.
 */
export default function CartaoModal({
  aberto,
  cartaoEmEdicao,
  formCartao,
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
            <CreditCard size={20} color="var(--primary)" />
            {cartaoEmEdicao ? 'Editar Cartão de Crédito' : 'Novo Cartão de Crédito'}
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
              <label htmlFor="cartao-nome">Nome do Cartão *</label>
              <input
                id="cartao-nome"
                type="text"
                className="form-control"
                placeholder="Ex: Nubank, Inter Black, Itaú..."
                value={formCartao.nome}
                onChange={(e) => onChangeForm({ ...formCartao, nome: e.target.value })}
                maxLength={100}
                required
                autoFocus
              />
            </div>

            <div className="form-group">
              <label htmlFor="cartao-limite">Limite Total (R$) *</label>
              <input
                id="cartao-limite"
                type="number"
                step="0.01"
                min="0.01"
                className="form-control"
                placeholder="Ex: 3000.00"
                value={formCartao.limite}
                onChange={(e) => onChangeForm({ ...formCartao, limite: e.target.value })}
                required
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <div className="form-group">
                <label htmlFor="cartao-fechamento">Dia de Fechamento *</label>
                <input
                  id="cartao-fechamento"
                  type="number"
                  min="1"
                  max="31"
                  className="form-control"
                  placeholder="Ex: 5"
                  value={formCartao.diaFechamento}
                  onChange={(e) =>
                    onChangeForm({ ...formCartao, diaFechamento: e.target.value })
                  }
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="cartao-vencimento">Dia de Vencimento *</label>
                <input
                  id="cartao-vencimento"
                  type="number"
                  min="1"
                  max="31"
                  className="form-control"
                  placeholder="Ex: 12"
                  value={formCartao.diaVencimento}
                  onChange={(e) =>
                    onChangeForm({ ...formCartao, diaVencimento: e.target.value })
                  }
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label>Cor do Cartão</label>
              <div className="color-picker-wrapper">
                <div className="color-swatches">
                  {PALETA_CORES.map((corItem) => (
                    <button
                      key={corItem}
                      type="button"
                      className={`color-swatch-btn ${formCartao.cor === corItem ? 'selected' : ''}`}
                      style={{ backgroundColor: corItem }}
                      onClick={() => onChangeForm({ ...formCartao, cor: corItem })}
                      title={corItem}
                    />
                  ))}
                </div>

                <div className="custom-color-row">
                  <input
                    type="color"
                    className="input-color-native"
                    value={formCartao.cor || '#805AD5'}
                    onChange={(e) =>
                      onChangeForm({ ...formCartao, cor: e.target.value.toUpperCase() })
                    }
                    title="Escolha uma cor personalizada"
                  />
                  <span
                    style={{
                      fontSize: '0.85rem',
                      color: 'var(--text-muted)',
                      fontFamily: 'monospace',
                    }}
                  >
                    {formCartao.cor || '#805AD5'}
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
            <button type="submit" className="btn-primary" disabled={salvando}>
              {salvando
                ? 'Salvando...'
                : cartaoEmEdicao
                ? 'Salvar Alterações'
                : 'Cadastrar Cartão'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
