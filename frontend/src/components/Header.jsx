import { Wallet } from 'lucide-react';

/**
 * Cabeçalho principal da aplicação com marca e indicador de status da API.
 */
export default function Header({ backendStatus, statusMessage }) {
  return (
    <header className="header">
      <div className="header-content">
        <div className="logo-area">
          <div className="logo-icon">
            <Wallet size={24} />
          </div>
          <div className="logo-text">
            <h1>MeuFinanceiro</h1>
            <span>Controle Financeiro Pessoal</span>
          </div>
        </div>

        <div className={`status-badge ${backendStatus}`} title={statusMessage}>
          <span className="status-dot"></span>
          <span>{statusMessage}</span>
        </div>
      </div>
    </header>
  );
}
