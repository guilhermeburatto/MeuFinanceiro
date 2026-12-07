import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { authService, setOnUnauthorized } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [carregandoSessao, setCarregandoSessao] = useState(true);
  const [avisoSessao, setAvisoSessao] = useState(null);

  const verificarSessao = useCallback(async () => {
    setCarregandoSessao(true);
    try {
      const res = await authService.me();
      setUsuario(res?.usuario || null);
    } catch {
      setUsuario(null);
    } finally {
      setCarregandoSessao(false);
    }
  }, []);

  useEffect(() => {
    verificarSessao();
  }, [verificarSessao]);

  // Redireciona automaticamente para o Login caso alguma chamada protegida retorne 401
  useEffect(() => {
    setOnUnauthorized(() => {
      setUsuario(null);
      setAvisoSessao({
        tipo: 'error',
        texto: 'Sua sessão expirou ou foi encerrada. Faça login novamente.',
      });
    });

    return () => setOnUnauthorized(null);
  }, []);

  const login = async ({ email, senha }) => {
    const res = await authService.login({ email, senha });
    setAvisoSessao(null);
    setUsuario(res.usuario);
    return res.usuario;
  };

  const cadastro = async ({ nome, email, senha }) => {
    const res = await authService.cadastro({ nome, email, senha });
    setAvisoSessao(null);
    setUsuario(res.usuario);
    return res.usuario;
  };

  const logout = async () => {
    try {
      await authService.logout();
    } catch (err) {
      console.warn('Erro ao encerrar sessão no backend:', err.message);
    } finally {
      setUsuario(null);
    }
  };

  const limparAvisoSessao = () => setAvisoSessao(null);

  return (
    <AuthContext.Provider
      value={{
        usuario,
        carregandoSessao,
        avisoSessao,
        limparAvisoSessao,
        login,
        cadastro,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth deve ser usado dentro de um AuthProvider');
  }
  return context;
}
