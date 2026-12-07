import { Router } from 'express';
import { authMiddleware } from '../middlewares/authMiddleware.js';
import {
  listarCartoes,
  criarCartao,
  atualizarCartao,
  excluirCartao,
  listarCompras,
  criarCompra,
  excluirCompra,
  obterFatura,
  pagarFatura,
  estornarFatura,
} from '../controllers/cartaoController.js';

const router = Router();

// Todas as rotas de cartões de crédito exigem usuário autenticado
router.use(authMiddleware);

// CRUD de Cartões
router.get('/', listarCartoes);
router.post('/', criarCartao);
router.put('/:id', atualizarCartao);
router.delete('/:id', excluirCartao);

// Exclusão de compra por ID (registrada antes de /:id/... para clareza)
router.delete('/compras/:compraId', excluirCompra);

// Compras do Cartão (à vista e parceladas)
router.get('/:id/compras', listarCompras);
router.post('/:id/compras', criarCompra);

// Fatura Mensal (consulta, pagamento e estorno)
router.get('/:id/fatura', obterFatura);
router.post('/:id/fatura/pagar', pagarFatura);
router.post('/:id/fatura/estornar', estornarFatura);

export default router;
