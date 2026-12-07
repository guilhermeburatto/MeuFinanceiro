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
