import { AlertTriangle, CheckCircle2, X } from 'lucide-react';

/**
 * Banner reutilizável para mensagens de sucesso ou erro na interface.
 */
export default function FeedbackAlert({ mensagem, onClose }) {
  if (!mensagem) return null;

  return (
    <div className={`feedback-alert ${mensagem.tipo}`}>
      <div className="feedback-alert-content">
        {mensagem.tipo === 'error' ? (
          <AlertTriangle size={18} />
        ) : (
          <CheckCircle2 size={18} />
        )}
        <span>{mensagem.texto}</span>
      </div>
      <button
        type="button"
        className="feedback-close"
        onClick={onClose}
        title="Fechar"
      >
        <X size={16} />
      </button>
    </div>
  );
}
