/**
 * Módulo de Integração HTTP com a API REST do MeuFinanceiro
 * Utiliza a Fetch API nativa moderna com suporte a Cookies HttpOnly (credentials: 'include')
 * e tratamento padronizado de erros e respostas JSON.
 */

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

let onUnauthorizedCallback = null;

/**
 * Registra um callback global disparado quando uma rota protegida retorna HTTP 401.
 */
export function setOnUnauthorized(callback) {
  onUnauthorizedCallback = callback;
}

const ROTAS_AUTH_PUBLICAS = ['/auth/login', '/auth/cadastro', '/auth/me', '/auth/logout'];

/**
 * Helper genérico para requisições HTTP com tratamento de erros
 */
async function request(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`;

  const defaultHeaders = {
    'Content-Type': 'application/json',
  };

  const config = {
    credentials: 'include',
    ...options,
    headers: {
      ...defaultHeaders,
      ...options.headers,
    },
  };

  try {
    const response = await fetch(url, config);

    // Se a resposta não tiver conteúdo (ex: 204 No Content)
    if (response.status === 204) {
      return null;
    }

    const data = await response.json().catch(() => null);

    if (!response.ok) {
      const errorMessage = data?.erro || data?.mensagem || `Erro na requisição (HTTP ${response.status})`;
      const error = new Error(errorMessage);
      error.status = response.status;
      error.details = data;

      // Se uma rota protegida responder 401, notifica o AuthContext para encerrar a sessão
      const ehRotaAuthPublica = ROTAS_AUTH_PUBLICAS.some((rota) => endpoint.startsWith(rota));
      if (response.status === 401 && !ehRotaAuthPublica && typeof onUnauthorizedCallback === 'function') {
        onUnauthorizedCallback(errorMessage);
      }

      throw error;
    }

    return data;
  } catch (error) {
    if (error.status) {
      throw error;
    }
    // Erros de conexão de rede ou servidor offline
    const networkError = new Error('Não foi possível conectar ao servidor backend. Verifique se o backend está em execução na porta 3000.');
    networkError.status = 0;
    networkError.originalError = error;
    throw networkError;
  }
}

/**
 * Serviços da API
 */

// 1. Diagnóstico do Servidor
export async function obterStatus() {
  return request('/status');
}

// 2. Autenticação e Sessão (Cookies HttpOnly + JWT)
export const authService = {
  async login({ email, senha }) {
    return request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, senha }),
    });
  },

  async cadastro({ nome, email, senha }) {
    return request('/auth/cadastro', {
      method: 'POST',
      body: JSON.stringify({ nome, email, senha }),
    });
  },

  async logout() {
    return request('/auth/logout', {
      method: 'POST',
    });
  },

  async me() {
    return request('/auth/me');
  },
};

// 3. Dashboard Analítico
export const dashboardService = {
  /**
   * Obtém o resumo financeiro com totais, saldo e distribuição por categoria
   * @param {Object} params - { dataInicio, dataFim }
   */
  async obterResumo(params = {}) {
    const query = new URLSearchParams();
    if (params.dataInicio) query.append('dataInicio', params.dataInicio);
    if (params.dataFim) query.append('dataFim', params.dataFim);

    const queryString = query.toString();
    const endpoint = queryString ? `/dashboard/resumo?${queryString}` : '/dashboard/resumo';
    return request(endpoint);
  },

  /**
   * Obtém a evolução mensal comparativa (Receitas x Despesas) dos últimos N meses
   * @param {Object} params - { meses, ano, mes }
   */
  async obterEvolucao(params = {}) {
    const query = new URLSearchParams();
    if (params.meses) query.append('meses', String(params.meses));
    if (params.ano) query.append('ano', String(params.ano));
    if (params.mes) query.append('mes', String(params.mes));

    const queryString = query.toString();
    const endpoint = queryString ? `/dashboard/evolucao?${queryString}` : '/dashboard/evolucao';
    return request(endpoint);
  },
};

// 4. Gestão de Categorias
export const categoriaService = {
  /**
   * Lista categorias cadastradas, com filtro opcional por tipo (RECEITA / DESPESA)
   */
  async listar(tipo) {
    const endpoint = tipo ? `/categorias?tipo=${encodeURIComponent(tipo)}` : '/categorias';
    return request(endpoint);
  },

  async buscarPorId(id) {
    return request(`/categorias/${id}`);
  },

  async criar(dados) {
    return request('/categorias', {
      method: 'POST',
      body: JSON.stringify(dados),
    });
  },

  async atualizar(id, dados) {
    return request(`/categorias/${id}`, {
      method: 'PUT',
      body: JSON.stringify(dados),
    });
  },

  async excluir(id) {
    return request(`/categorias/${id}`, {
      method: 'DELETE',
    });
  },
};

// 5. Gestão de Movimentações (Receitas e Despesas)
export const movimentacaoService = {
  /**
   * Lista movimentações com suporte a filtros combináveis
   * @param {Object} filtros - { tipo, categoriaId, dataInicio, dataFim }
   */
  async listar(filtros = {}) {
    const query = new URLSearchParams();
    if (filtros.tipo) query.append('tipo', filtros.tipo);
    if (filtros.categoriaId) query.append('categoriaId', filtros.categoriaId);
    if (filtros.dataInicio) query.append('dataInicio', filtros.dataInicio);
    if (filtros.dataFim) query.append('dataFim', filtros.dataFim);

    const queryString = query.toString();
    const endpoint = queryString ? `/movimentacoes?${queryString}` : '/movimentacoes';
    return request(endpoint);
  },

  async buscarPorId(id) {
    return request(`/movimentacoes/${id}`);
  },

  async criar(dados) {
    return request('/movimentacoes', {
      method: 'POST',
      body: JSON.stringify(dados),
    });
  },

  async atualizar(id, dados) {
    return request(`/movimentacoes/${id}`, {
      method: 'PUT',
      body: JSON.stringify(dados),
    });
  },

  async excluir(id) {
    return request(`/movimentacoes/${id}`, {
      method: 'DELETE',
    });
  },
};

// 6. Gestão de Cartões de Crédito, Compras Parceladas e Faturas
export const cartaoService = {
  async listar() {
    return request('/cartoes');
  },

  async criar(dados) {
    return request('/cartoes', {
      method: 'POST',
      body: JSON.stringify(dados),
    });
  },

  async atualizar(id, dados) {
    return request(`/cartoes/${id}`, {
      method: 'PUT',
      body: JSON.stringify(dados),
    });
  },

  async excluir(id) {
    return request(`/cartoes/${id}`, {
      method: 'DELETE',
    });
  },

  async listarCompras(cartaoId) {
    return request(`/cartoes/${cartaoId}/compras`);
  },

  async criarCompra(cartaoId, dados) {
    return request(`/cartoes/${cartaoId}/compras`, {
      method: 'POST',
      body: JSON.stringify(dados),
    });
  },

  async excluirCompra(compraId) {
    return request(`/cartoes/compras/${compraId}`, {
      method: 'DELETE',
    });
  },

  async obterFatura(cartaoId, { mes, ano }) {
    const query = new URLSearchParams();
    if (mes) query.append('mes', String(mes));
    if (ano) query.append('ano', String(ano));
    return request(`/cartoes/${cartaoId}/fatura?${query.toString()}`);
  },

  async pagarFatura(cartaoId, dados) {
    return request(`/cartoes/${cartaoId}/fatura/pagar`, {
      method: 'POST',
      body: JSON.stringify(dados),
    });
  },

  async estornarFatura(cartaoId, dados) {
    return request(`/cartoes/${cartaoId}/fatura/estornar`, {
      method: 'POST',
      body: JSON.stringify(dados),
    });
  },
};

export default {
  obterStatus,
  auth: authService,
  dashboard: dashboardService,
  categorias: categoriaService,
  movimentacoes: movimentacaoService,
  cartoes: cartaoService,
};
