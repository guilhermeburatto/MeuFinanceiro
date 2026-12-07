import { useState } from 'react';
import { Wallet, User, Mail, Lock, Eye, EyeOff, UserPlus, Moon, Sun, Sparkles } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import FeedbackAlert from '../components/FeedbackAlert';

/**
 * Tela de Cadastro de nova conta do MeuFinanceiro.
 */
export default function CadastroPage({ onIrParaLogin }) {
  const { cadastro } = useAuth();
  const { isDark, toggleTheme } = useTheme();

  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [confirmarSenha, setConfirmarSenha] = useState('');
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErro(null);

    if (nome.trim().length < 2) {
      setErro({ tipo: 'error', texto: 'Informe seu nome com pelo menos 2 caracteres.' });
      return;
    }

    if (senha.length < 6) {
      setErro({ tipo: 'error', texto: 'A senha deve ter pelo menos 6 caracteres.' });
      return;
    }

    if (senha !== confirmarSenha) {
      setErro({ tipo: 'error', texto: 'As senhas digitadas não coincidem.' });
      return;
    }

    setCarregando(true);
    try {
      await cadastro({ nome: nome.trim(), email: email.trim(), senha });
    } catch (err) {
      setErro({ tipo: 'error', texto: err.message || 'Não foi possível criar a conta.' });
    } finally {
      setCarregando(false);
    }
  };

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
          <h1>Criar Conta</h1>
          <p>Organize suas finanças com segurança e privacidade</p>
        </div>

        <FeedbackAlert mensagem={erro} onClose={() => setErro(null)} />

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="cad-nome">Nome completo</label>
            <div className="auth-input-wrapper">
              <User size={16} className="auth-input-icon" />
              <input
                id="cad-nome"
                type="text"
                className="form-control auth-input"
                placeholder="Ex: Guilherme Buratto"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                maxLength={120}
                autoComplete="name"
                required
                autoFocus
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="cad-email">E-mail</label>
            <div className="auth-input-wrapper">
              <Mail size={16} className="auth-input-icon" />
              <input
                id="cad-email"
                type="email"
                className="form-control auth-input"
                placeholder="seu@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                maxLength={150}
                autoComplete="email"
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="cad-senha">Senha (mínimo 6 caracteres)</label>
            <div className="auth-input-wrapper">
              <Lock size={16} className="auth-input-icon" />
              <input
                id="cad-senha"
                type={mostrarSenha ? 'text' : 'password'}
                className="form-control auth-input auth-input-password"
                placeholder="Crie uma senha segura"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                minLength={6}
                maxLength={100}
                autoComplete="new-password"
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

          <div className="form-group">
            <label htmlFor="cad-confirmar-senha">Confirmar senha</label>
            <div className="auth-input-wrapper">
              <Lock size={16} className="auth-input-icon" />
              <input
                id="cad-confirmar-senha"
                type={mostrarSenha ? 'text' : 'password'}
                className="form-control auth-input"
                placeholder="Repita a senha"
                value={confirmarSenha}
                onChange={(e) => setConfirmarSenha(e.target.value)}
                minLength={6}
                maxLength={100}
                autoComplete="new-password"
                required
              />
            </div>
          </div>

          <div className="auth-hint-box">
            <Sparkles size={15} />
            <span>Sua conta já vem pronta com 12 categorias iniciais de receitas e despesas.</span>
          </div>

          <button type="submit" className="btn-primary auth-submit-btn" disabled={carregando}>
            <UserPlus size={18} />
            {carregando ? 'Criando conta...' : 'Criar Conta'}
          </button>
        </form>

        <div className="auth-footer-switch">
          <span>Já possui uma conta?</span>
          <button type="button" className="auth-link-btn" onClick={onIrParaLogin}>
            Fazer login
          </button>
        </div>
      </div>
    </div>
  );
}
