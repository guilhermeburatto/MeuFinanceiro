import { useState } from 'react';
import { Wallet, Mail, Lock, Eye, EyeOff, LogIn, Moon, Sun } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import FeedbackAlert from '../components/FeedbackAlert';

/**
 * Tela de Login do MeuFinanceiro, compatível com Modo Claro e Modo Escuro.
 */
export default function LoginPage({ onIrParaCadastro }) {
  const { login, avisoSessao, limparAvisoSessao } = useAuth();
  const { isDark, toggleTheme } = useTheme();

  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErro(null);
    limparAvisoSessao();

    if (!email.trim() || !senha) {
      setErro({ tipo: 'error', texto: 'Preencha seu e-mail e sua senha para continuar.' });
      return;
    }

    setCarregando(true);
    try {
      await login({ email: email.trim(), senha });
    } catch (err) {
      setErro({ tipo: 'error', texto: err.message || 'Não foi possível realizar o login.' });
    } finally {
      setCarregando(false);
    }
  };

  const preencherDemo = () => {
    setEmail('demo@meufinanceiro.com');
    setSenha('demo1234');
    setErro(null);
    limparAvisoSessao();
  };

  const alertaAtivo = erro || avisoSessao;

  return (
    <div className="auth-screen">
      <div className="auth-top-bar">
        <button
          type="button"
          className="theme-toggle-btn"
          onClick={toggleTheme}
          title={isDark ? 'Alternar para Modo Claro' : 'Alternar para Modo Escuro'}
        >
          {isDark ? <Sun size={16} /> : <Moon size={16} />}
          <span>{isDark ? 'Modo Claro' : 'Modo Escuro'}</span>
        </button>
      </div>

      <div className="auth-card">
        <div className="auth-header">
          <div className="logo-icon auth-logo-icon">
            <Wallet size={28} />
          </div>
          <h1>MeuFinanceiro</h1>
          <p>Entre na sua conta para acompanhar suas finanças</p>
        </div>

        <FeedbackAlert
          mensagem={alertaAtivo}
          onClose={() => {
            setErro(null);
            limparAvisoSessao();
          }}
        />

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="login-email">E-mail</label>
            <div className="auth-input-wrapper">
              <Mail size={16} className="auth-input-icon" />
              <input
                id="login-email"
                type="email"
                className="form-control auth-input"
                placeholder="seu@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
                autoFocus
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="login-senha">Senha</label>
            <div className="auth-input-wrapper">
              <Lock size={16} className="auth-input-icon" />
              <input
                id="login-senha"
                type={mostrarSenha ? 'text' : 'password'}
                className="form-control auth-input auth-input-password"
                placeholder="Digite sua senha"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                autoComplete="current-password"
                required
              />
              <button
                type="button"
                className="auth-password-toggle"
                onClick={() => setMostrarSenha((prev) => !prev)}
                title={mostrarSenha ? 'Ocultar senha' : 'Mostrar senha'}
                aria-label={mostrarSenha ? 'Ocultar senha' : 'Mostrar senha'}
              >
                {mostrarSenha ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <button type="submit" className="btn-primary auth-submit-btn" disabled={carregando}>
            <LogIn size={18} />
            {carregando ? 'Entrando...' : 'Entrar'}
          </button>
        </form>

        <div className="auth-demo-box">
          <span>Quer testar rapidamente?</span>
          <button type="button" className="auth-demo-btn" onClick={preencherDemo}>
            Usar conta demo
          </button>
        </div>

        <div className="auth-footer-switch">
          <span>Ainda não tem uma conta?</span>
          <button type="button" className="auth-link-btn" onClick={onIrParaCadastro}>
            Criar conta gratuita
          </button>
        </div>
      </div>
    </div>
  );
}
