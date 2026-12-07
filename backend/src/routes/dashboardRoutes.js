import { Router } from 'express';
import { authMiddleware } from '../middlewares/authMiddleware.js';
import { obterResumo } from '../controllers/dashboardController.js';

const router = Router();

// Todas as rotas do dashboard exigem usuário autenticado
router.use(authMiddleware);

// Endpoint de resumo consolidado para o Dashboard
router.get('/resumo', obterResumo);

export default router;
