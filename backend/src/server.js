import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import 'dotenv/config';

import authRoutes from './routes/authRoutes.js';
import categoriaRoutes from './routes/categoriaRoutes.js';
import movimentacaoRoutes from './routes/movimentacaoRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';
import cartaoRoutes from './routes/cartaoRoutes.js';

const app = express();
const PORT = process.env.PORT || 3000;
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';

// Middlewares essenciais
app.use(
  cors({
    origin: FRONTEND_URL,
    credentials: true,
  })
);
app.use(express.json());
app.use(cookieParser());

// Rota de verificação do status da API
app.get('/api/status', (req, res) => {
  res.json({
    status: 'ok',
    message: 'Servidor MeuFinanceiro operacional',
    timestamp: new Date().toISOString(),
  });
});

// Rotas da aplicação
app.use('/api/auth', authRoutes);
app.use('/api/categorias', categoriaRoutes);
app.use('/api/movimentacoes', movimentacaoRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/cartoes', cartaoRoutes);

// Inicialização do servidor
app.listen(PORT, () => {
  console.log(`Servidor MeuFinanceiro rodando na porta ${PORT}`);
  console.log(`CORS habilitado com credenciais para: ${FRONTEND_URL}`);
  console.log(`Endpoint de teste: http://localhost:${PORT}/api/status`);
  console.log(`Endpoint de autenticação: http://localhost:${PORT}/api/auth`);
  console.log(`Endpoint de categorias: http://localhost:${PORT}/api/categorias`);
  console.log(`Endpoint de movimentações: http://localhost:${PORT}/api/movimentacoes`);
  console.log(`Endpoint de dashboard: http://localhost:${PORT}/api/dashboard/resumo`);
  console.log(`Endpoint de cartões: http://localhost:${PORT}/api/cartoes`);
});
