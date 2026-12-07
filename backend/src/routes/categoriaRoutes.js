import { Router } from 'express';
import { authMiddleware } from '../middlewares/authMiddleware.js';
import {
  listar,
  buscarPorId,
  criar,
  atualizar,
  excluir
} from '../controllers/categoriaController.js';

const router = Router();

// Todas as rotas de categorias exigem usuário autenticado
router.use(authMiddleware);

// Endpoints da API de Categorias
router.get('/', listar);
router.get('/:id', buscarPorId);
router.post('/', criar);
router.put('/:id', atualizar);
router.delete('/:id', excluir);

export default router;
