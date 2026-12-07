import { Router } from 'express';
import { authMiddleware } from '../middlewares/authMiddleware.js';
import { obterResumo, obterEvolucao } from '../controllers/dashboardController.js';

const router = Router();

// Todas as rotas do dashboard exigem usuário autenticado
router.use(authMiddleware);

// Endpoint de resumo consolidado para o Dashboard
router.get('/resumo', obterResumo);

// Endpoint de série histórica mensal (Receitas x Despesas) dos últimos N meses
router.get('/evolucao', obterEvolucao);

export default router;
