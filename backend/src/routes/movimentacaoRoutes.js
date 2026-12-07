import { Router } from 'express';
import { authMiddleware } from '../middlewares/authMiddleware.js';
import {
  listar,
  buscarPorId,
  criar,
  atualizar,
  excluir
} from '../controllers/movimentacaoController.js';

const router = Router();

// Todas as rotas de movimentações exigem usuário autenticado
router.use(authMiddleware);

// Endpoints da API de Movimentações
router.get('/', listar);
router.get('/:id', buscarPorId);
router.post('/', criar);
router.put('/:id', atualizar);
router.delete('/:id', excluir);

export default router;
