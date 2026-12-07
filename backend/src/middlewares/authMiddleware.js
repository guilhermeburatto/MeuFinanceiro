import jwt from 'jsonwebtoken';

export const AUTH_COOKIE_NAME = 'token';

export const AUTH_COOKIE_BASE_OPTIONS = {
  httpOnly: true,
  sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production',
  path: '/',
};

export const AUTH_COOKIE_OPTIONS = {
  ...AUTH_COOKIE_BASE_OPTIONS,
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 dias
};

// Middleware que valida o token JWT no cookie HttpOnly e injeta req.usuarioId
export const authMiddleware = (req, res, next) => {
  try {
    const token = req.cookies?.[AUTH_COOKIE_NAME];

    if (!token) {
      return res.status(401).json({
        erro: 'Sessão não autenticada. Faça login para continuar.',
      });
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) {
      console.error('Erro crítico: variável JWT_SECRET não configurada no .env.');
      return res.status(500).json({
        erro: 'Erro de configuração interna de autenticação.',
      });
    }

    const payload = jwt.verify(token, secret);
    const usuarioId = Number(payload?.usuarioId);

    if (!Number.isInteger(usuarioId) || usuarioId <= 0) {
      res.clearCookie(AUTH_COOKIE_NAME, AUTH_COOKIE_BASE_OPTIONS);
      return res.status(401).json({
        erro: 'Token de sessão inválido. Faça login novamente.',
      });
    }

    req.usuarioId = usuarioId;
    return next();
  } catch (error) {
    res.clearCookie(AUTH_COOKIE_NAME, AUTH_COOKIE_BASE_OPTIONS);
    return res.status(401).json({
      erro: 'Sessão inválida ou expirada. Faça login novamente.',
    });
  }
};

export default authMiddleware;
