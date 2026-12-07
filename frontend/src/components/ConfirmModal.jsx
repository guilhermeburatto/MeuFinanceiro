import { AlertTriangle, CheckCircle2, X } from 'lucide-react';

/**
 * Modal de confirmação reutilizável para ações destrutivas (exclusão/estorno)
 * ou ações críticas de confirmação (ex: pagamento de fatura).
 */
export default function ConfirmModal({
  aberto,
  titulo = 'Confirmar ação',
  mensagem,
  textoConfirmar = 'Confirmar',
  textoProcessando,
  variante = 'danger', // 'danger' | 'primary'
  onConfirm,
  onCancel,
  processando = false,
}) {
  if (!aberto) return null;

  const isPrimary = variante === 'primary';
  const labelProcessando = textoProcessando || (isPrimary ? 'Processando...' : 'Excluindo...');

  return (
    <div className="modal-overlay">
      <div className="modal-container" style={{ maxWidth: '420px' }}>
        <div className="modal-header">
          <h3>
            {isPrimary ? (
              <CheckCircle2 size={20} color="var(--primary)" />
            ) : (
              <AlertTriangle size={20} color="var(--danger)" />
            )}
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
            className={isPrimary ? 'btn-primary' : 'btn-danger'}
            onClick={onConfirm}
            disabled={processando}
          >
            {processando ? labelProcessando : textoConfirmar}
          </button>
        </div>
      </div>
    </div>
  );
}
