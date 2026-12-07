import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import prisma from '../lib/prisma.js';
import { CATEGORIAS_PADRAO } from '../constants/categoriasPadrao.js';
import {
  AUTH_COOKIE_NAME,
  AUTH_COOKIE_BASE_OPTIONS,
  AUTH_COOKIE_OPTIONS,
} from '../middlewares/authMiddleware.js';

const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const gerarTokenEGravarCookie = (res, usuarioId) => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET não configurada no ambiente.');
  }

  const token = jwt.sign({ usuarioId }, secret, { expiresIn: '7d' });
  res.cookie(AUTH_COOKIE_NAME, token, AUTH_COOKIE_OPTIONS);
};

// POST /api/auth/cadastro
export const cadastro = async (req, res) => {
  try {
    const { nome, email, senha } = req.body;

    if (!nome || typeof nome !== 'string' || nome.trim().length < 2) {
      return res.status(400).json({
        erro: 'O nome é obrigatório e deve ter pelo menos 2 caracteres.',
      });
    }

    if (nome.trim().length > 120) {
      return res.status(400).json({
        erro: 'O nome deve ter no máximo 120 caracteres.',
      });
    }

    if (!email || typeof email !== 'string' || !REGEX_EMAIL.test(email.trim())) {
      return res.status(400).json({
        erro: 'Informe um endereço de e-mail válido.',
      });
    }

    const emailNormalizado = email.trim().toLowerCase();
    if (emailNormalizado.length > 150) {
      return res.status(400).json({
        erro: 'O e-mail deve ter no máximo 150 caracteres.',
      });
    }

    if (!senha || typeof senha !== 'string' || senha.length < 6) {
      return res.status(400).json({
        erro: 'A senha é obrigatória e deve ter pelo menos 6 caracteres.',
      });
    }

    if (senha.length > 100) {
      return res.status(400).json({
        erro: 'A senha deve ter no máximo 100 caracteres.',
      });
    }

    const usuarioExistente = await prisma.usuario.findUnique({
      where: { email: emailNormalizado },
      select: { id: true },
    });

    if (usuarioExistente) {
      return res.status(409).json({
        erro: 'Já existe uma conta cadastrada com este e-mail.',
      });
    }

    const senhaHash = await bcrypt.hash(senha, 10);

    // Cria o usuário e provisiona as 12 categorias padrão de forma atômica
    const usuario = await prisma.$transaction(async (tx) => {
      const novoUsuario = await tx.usuario.create({
        data: {
          nome: nome.trim(),
          email: emailNormalizado,
          senhaHash,
        },
        select: {
          id: true,
          nome: true,
          email: true,
          criadoEm: true,
        },
      });

      await tx.categoria.createMany({
        data: CATEGORIAS_PADRAO.map((cat) => ({
          ...cat,
          usuarioId: novoUsuario.id,
        })),
      });

      return novoUsuario;
    });

    gerarTokenEGravarCookie(res, usuario.id);

    return res.status(201).json({ usuario });
  } catch (error) {
    if (error?.code === 'P2002') {
      return res.status(409).json({
        erro: 'Já existe uma conta cadastrada com este e-mail.',
      });
    }
    console.error('Erro ao cadastrar usuário:', error);
    return res.status(500).json({ erro: 'Erro interno ao realizar cadastro.' });
  }
};

// POST /api/auth/login
export const login = async (req, res) => {
  try {
    const { email, senha } = req.body;

    if (!email || typeof email !== 'string' || !senha || typeof senha !== 'string') {
      return res.status(400).json({
        erro: 'Informe e-mail e senha para entrar.',
      });
    }

    const emailNormalizado = email.trim().toLowerCase();

    const usuario = await prisma.usuario.findUnique({
      where: { email: emailNormalizado },
    });

    if (!usuario) {
      return res.status(401).json({
        erro: 'E-mail ou senha inválidos.',
      });
    }

    const senhaValida = await bcrypt.compare(senha, usuario.senhaHash);
    if (!senhaValida) {
      return res.status(401).json({
        erro: 'E-mail ou senha inválidos.',
      });
    }

    gerarTokenEGravarCookie(res, usuario.id);

    return res.json({
      usuario: {
        id: usuario.id,
        nome: usuario.nome,
        email: usuario.email,
        criadoEm: usuario.criadoEm,
      },
    });
  } catch (error) {
    console.error('Erro ao realizar login:', error);
    return res.status(500).json({ erro: 'Erro interno ao realizar login.' });
  }
};

// POST /api/auth/logout
export const logout = (req, res) => {
  res.clearCookie(AUTH_COOKIE_NAME, AUTH_COOKIE_BASE_OPTIONS);
  return res.json({ mensagem: 'Sessão encerrada com sucesso.' });
};

// GET /api/auth/me
export const me = async (req, res) => {
  try {
    const usuario = await prisma.usuario.findUnique({
      where: { id: req.usuarioId },
      select: {
        id: true,
        nome: true,
        email: true,
        criadoEm: true,
      },
    });

    if (!usuario) {
      res.clearCookie(AUTH_COOKIE_NAME, AUTH_COOKIE_BASE_OPTIONS);
      return res.status(401).json({
        erro: 'Usuário da sessão não encontrado. Faça login novamente.',
      });
    }

    return res.json({ usuario });
  } catch (error) {
    console.error('Erro ao consultar sessão atual:', error);
    return res.status(500).json({ erro: 'Erro interno ao verificar sessão.' });
  }
};
