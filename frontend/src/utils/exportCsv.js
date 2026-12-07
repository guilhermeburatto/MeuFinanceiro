import { formatarData } from './formatters';

function escaparCelulaCsv(valor) {
  const texto = String(valor ?? '');
  if (texto.includes(';') || texto.includes('"') || texto.includes('\n')) {
    return `"${texto.replace(/"/g, '""')}"`;
  }
  return texto;
}

/**
 * Gera e dispara o download de um arquivo CSV (UTF-8 com BOM, separador ";")
 * compatível com Microsoft Excel em português e Google Sheets.
 */
export function exportarMovimentacoesCsv(movimentacoes) {
  if (!movimentacoes || movimentacoes.length === 0) return false;

  const cabecalho = ['Data', 'Descrição', 'Tipo', 'Categoria', 'Valor (R$)'];

  const linhas = movimentacoes.map((mov) => {
    const dataFmt = formatarData(mov.data);
    const tipoFmt = mov.tipo === 'RECEITA' ? 'Receita' : 'Despesa';
    const categoriaNome = mov.categoria?.nome || 'Sem categoria';
    const valorNum = Number(mov.valor || 0);
    const valorSinal = mov.tipo === 'DESPESA' ? -valorNum : valorNum;
    const valorFmt = valorSinal.toFixed(2).replace('.', ',');

    return [
      escaparCelulaCsv(dataFmt),
      escaparCelulaCsv(mov.descricao),
      escaparCelulaCsv(tipoFmt),
      escaparCelulaCsv(categoriaNome),
      escaparCelulaCsv(valorFmt),
    ].join(';');
  });

  // BOM UTF-8 (\uFEFF) garante acentuação correta ao abrir direto no Excel do Windows
  const conteudoCsv = '\uFEFF' + [cabecalho.join(';'), ...linhas].join('\r\n');
  const blob = new Blob([conteudoCsv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const hojeIso = new Date().toISOString().split('T')[0];
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `meufinanceiro-extrato-${hojeIso}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);

  return true;
}
