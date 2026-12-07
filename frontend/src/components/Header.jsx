import { LogOut, Moon, Sun, User, Wallet } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';

/**
 * Cabeçalho principal da aplicação com marca, alternador de tema,
 * indicador de status da API, identificação do usuário logado e botão Sair.
 */
export default function Header({ backendStatus, statusMessage, usuario, onLogout }) {
  const { isDark, toggleTheme } = useTheme();

  return (
    <header className="header">
      <div className="header-content">
        <div className="header-left">
          <div className="logo-area">
            <div className="logo-icon">
              <Wallet size={24} />
            </div>
            <div className="logo-text">
              <h1>MeuFinanceiro</h1>
              <span>Controle Financeiro Pessoal</span>
            </div>
          </div>

          <button
            type="button"
            className="theme-toggle-btn"
            onClick={toggleTheme}
            title={isDark ? 'Alternar para Modo Claro' : 'Alternar para Modo Escuro'}
            aria-label={isDark ? 'Alternar para Modo Claro' : 'Alternar para Modo Escuro'}
          >
            {isDark ? <Sun size={16} /> : <Moon size={16} />}
            <span>{isDark ? 'Modo Claro' : 'Modo Escuro'}</span>
          </button>
        </div>

        <div className="header-right">
          <div className={`status-badge ${backendStatus}`} title={statusMessage}>
            <span className="status-dot"></span>
            <span>{statusMessage}</span>
          </div>

          {usuario && (
            <div className="header-user-controls">
              <div className="user-chip" title={usuario.email}>
                <User size={15} />
                <span className="user-chip-name">{usuario.nome}</span>
              </div>

              <button
                type="button"
                className="logout-btn"
                onClick={onLogout}
                title="Encerrar sessão"
              >
                <LogOut size={15} />
                <span>Sair</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
