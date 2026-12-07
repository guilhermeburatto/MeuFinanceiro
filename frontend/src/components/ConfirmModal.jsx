import { AlertTriangle, X } from 'lucide-react';

/**
 * Modal de confirmação reutilizável para ações destrutivas (ex: exclusão).
 */
export default function ConfirmModal({
  aberto,
  titulo = 'Confirmar ação',
  mensagem,
  textoConfirmar = 'Confirmar',
  onConfirm,
  onCancel,
  processando = false,
}) {
  if (!aberto) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-container" style={{ maxWidth: '420px' }}>
        <div className="modal-header">
          <h3>
            <AlertTriangle size={20} color="var(--danger)" />
            {titulo}
          </h3>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onCancel}
            disabled={processando}
            aria-label="Fechar"
          >
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          <p style={{ fontSize: '0.925rem', color: 'var(--text-main)', lineHeight: 1.55 }}>
            {mensagem}
          </p>
        </div>

        <div className="modal-footer">
          <button
            type="button"
            className="btn-secondary"
            onClick={onCancel}
            disabled={processando}
          >
            Cancelar
          </button>
          <button
            type="button"
            className="btn-danger"
            onClick={onConfirm}
            disabled={processando}
          >
            {processando ? 'Excluindo...' : textoConfirmar}
          </button>
        </div>
      </div>
    </div>
  );
}
