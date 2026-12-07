// Utilitários de formatação e constantes compartilhadas no frontend

export const PALETA_CORES = [
  '#E53E3E', // Vermelho
  '#DD6B20', // Laranja
  '#D69E2E', // Âmbar
  '#38A169', // Verde Folha
  '#059669', // Verde Esmeralda
  '#319795', // Teal
  '#3182CE', // Azul
  '#2563EB', // Azul Royal
  '#805AD5', // Roxo
  '#D53F8C', // Rosa
  '#718096', // Cinza Slate
  '#4A5568', // Cinza Escuro
];

/**
 * Formata um valor numérico para moeda brasileira (BRL).
 */
export const formatarMoeda = (valor) => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(valor || 0);
};

/**
 * Formata uma data ISO (YYYY-MM-DD...) para DD/MM/AAAA.
 */
export const formatarData = (dataIso) => {
  if (!dataIso) return '';
  const dataLimpa = dataIso.split('T')[0];
  const [ano, mes, dia] = dataLimpa.split('-');
  return `${dia}/${mes}/${ano}`;
};

const NOMES_MESES = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
];

/**
 * Formata mês (0-11) e ano para exibição (ex: "Dezembro 2026").
 */
export const formatarMesAno = (ano, mes) => {
  const nomeMes = NOMES_MESES[mes] || '';
  return `${nomeMes} ${ano}`;
};

/**
 * Retorna { dataInicio, dataFim } no formato YYYY-MM-DD para o mês/ano informados.
 */
export const obterIntervaloMes = (ano, mes) => {
  const mesStr = String(mes + 1).padStart(2, '0');
  const ultimoDia = new Date(ano, mes + 1, 0).getDate();
  const diaFimStr = String(ultimoDia).padStart(2, '0');
  return {
    dataInicio: `${ano}-${mesStr}-01`,
    dataFim: `${ano}-${mesStr}-${diaFimStr}`,
  };
};
