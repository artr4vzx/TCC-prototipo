/* =========================================================================
   Finanças+  —  protótipo de gerenciamento financeiro (TCC)
   Vanilla JavaScript — sem frameworks e sem bibliotecas externas.

   Este arquivo está organizado em blocos:
     1. Configurações e dados iniciais
     2. Estado da aplicação (variáveis que mudam durante o uso)
     3. localStorage (salvar / carregar / restaurar dados)
     4. Funções de cálculo (saldo, gastos, percentuais, insights)
     5. Funções de formatação (moeda, data)
     6. Ícones (SVG simples, sem biblioteca externa)
     7. Gráficos (rosca em SVG e barras em CSS)
     8. Renderização de cada tela
     9. Modais (nova transação / nova categoria)
    10. Navegação e inicialização (event listeners)
========================================================================= */


/* =========================================================================
   1. CONFIGURAÇÕES E DADOS INICIAIS
   O nome do app fica centralizado aqui. Troque só esta linha para renomear.
========================================================================= */
const APP_NAME = "Finanças+";

// Opções de ícone (emoji) disponíveis ao criar/editar uma categoria.
const OPCOES_ICONE = ["🍔", "🏠", "🚗", "🎮", "🎓", "❤️", "👕", "🔁", "📦", "🐾", "✈️", "🎁", "☕", "📱", "🏋️", "📚", "🎵", "💰"];

// Opções de cor disponíveis ao criar/editar uma categoria.
const OPCOES_COR = ["#FF7A59", "#4ECDC4", "#FFC857", "#B18CFF", "#5B9DFF", "#4ADE80", "#FF7AC6", "#FF9F5A", "#9AA5B8", "#F87171"];

const FORMAS_PAGAMENTO = ["Pix", "Dinheiro", "Débito", "Crédito", "Outro"];

// Categorias fictícias iniciais (podem ser editadas/removidas na interface).
const CATEGORIAS_PADRAO = [
  { id: "alimentacao", nome: "Alimentação", icone: "🍔", cor: "#FF7A59", limite: 400 },
  { id: "casa", nome: "Casa", icone: "🏠", cor: "#4ECDC4", limite: 300 },
  { id: "transporte", nome: "Transporte", icone: "🚗", cor: "#FFC857", limite: 250 },
  { id: "lazer", nome: "Lazer", icone: "🎮", cor: "#B18CFF", limite: 200 },
  { id: "educacao", nome: "Educação", icone: "🎓", cor: "#5B9DFF", limite: 150 },
  { id: "saude", nome: "Saúde", icone: "❤️", cor: "#4ADE80", limite: 100 },
  { id: "roupas", nome: "Roupas", icone: "👕", cor: "#FF7AC6", limite: null },
  { id: "assinaturas", nome: "Assinaturas", icone: "🔁", cor: "#FF9F5A", limite: null },
  { id: "outros", nome: "Outros", icone: "📦", cor: "#9AA5B8", limite: null },
];

// Transações fictícias de Agosto/2026 (mesmos dados do protótipo original).
const TRANSACOES_PADRAO = [
  { id: 1, tipo: "entrada", valor: 2000, descricao: "Salário / mesada", categoriaId: null, data: "2026-08-01", pagamento: "Outro" },
  { id: 2, tipo: "despesa", valor: 35, descricao: "Almoço", categoriaId: "alimentacao", data: "2026-08-15", pagamento: "Pix" },
  { id: 3, tipo: "despesa", valor: 120, descricao: "Mercado", categoriaId: "alimentacao", data: "2026-08-14", pagamento: "Débito" },
  { id: 4, tipo: "despesa", valor: 15, descricao: "Lanche", categoriaId: "alimentacao", data: "2026-08-12", pagamento: "Dinheiro" },
  { id: 5, tipo: "despesa", valor: 60, descricao: "Restaurante", categoriaId: "alimentacao", data: "2026-08-08", pagamento: "Crédito" },
  { id: 6, tipo: "despesa", valor: 50, descricao: "Mercado", categoriaId: "alimentacao", data: "2026-08-03", pagamento: "Débito" },
  { id: 7, tipo: "despesa", valor: 150, descricao: "Conta de luz", categoriaId: "casa", data: "2026-08-05", pagamento: "Pix" },
  { id: 8, tipo: "despesa", valor: 60, descricao: "Cinema", categoriaId: "lazer", data: "2026-08-09", pagamento: "Crédito" },
  { id: 9, tipo: "despesa", valor: 60, descricao: "Jogo", categoriaId: "lazer", data: "2026-08-16", pagamento: "Pix" },
  { id: 10, tipo: "despesa", valor: 100, descricao: "Transporte", categoriaId: "transporte", data: "2026-08-06", pagamento: "Crédito" },
  { id: 11, tipo: "despesa", valor: 60, descricao: "Material escolar", categoriaId: "educacao", data: "2026-08-02", pagamento: "Débito" },
  { id: 12, tipo: "despesa", valor: 40, descricao: "Farmácia", categoriaId: "saude", data: "2026-08-11", pagamento: "Dinheiro" },
];

// Histórico usado apenas para o gráfico comparativo e para os insights
// (meses anteriores não são editáveis no protótipo, só o mês atual).
const HISTORICO_MESES_ANTERIORES = [
  { mes: "Maio", entradas: 1800, gastos: 700 },
  { mes: "Junho", entradas: 1950, gastos: 720 },
  { mes: "Julho", entradas: 2000, gastos: 900 },
];
const GASTOS_JULHO_POR_CATEGORIA = { alimentacao: 320, casa: 150, transporte: 110, lazer: 97, educacao: 80, saude: 143 };

const DICAS_FINANCEIRAS = [
  "Antes de realizar uma compra não essencial, considere esperar 24 horas para avaliar se realmente precisa dela.",
  "Definir um limite mensal para cada categoria pode ajudar a controlar os gastos antes que eles ultrapassem o orçamento.",
  "Pequenas despesas recorrentes podem representar uma parcela significativa dos gastos ao longo do mês.",
];

const CHAVE_LOCALSTORAGE = "financasPlusDados";


/* =========================================================================
   2. ESTADO DA APLICAÇÃO
========================================================================= */
let appName = APP_NAME;
let categorias = [];
let transacoes = [];

let viewAtual = "resumo";
let categoriaSelecionadaId = null;

let filtroCategoriaAtual = "todas";
let filtroTipoAtual = "todos";

// Estado temporário dos modais (formulários)
let tipoTransacaoSelecionado = "despesa";
let categoriaPresetTransacao = null;
let iconeCategoriaSelecionado = OPCOES_ICONE[0];
let corCategoriaSelecionada = OPCOES_COR[0];


/* =========================================================================
   3. LOCALSTORAGE — salvar, carregar e restaurar dados
========================================================================= */
function salvarDados() {
  const dados = { appName: appName, categorias: categorias, transacoes: transacoes };
  localStorage.setItem(CHAVE_LOCALSTORAGE, JSON.stringify(dados));
}

function carregarDados() {
  const salvo = localStorage.getItem(CHAVE_LOCALSTORAGE);
  if (salvo) {
    try {
      const dados = JSON.parse(salvo);
      appName = dados.appName || APP_NAME;
      categorias = dados.categorias || CATEGORIAS_PADRAO;
      transacoes = dados.transacoes || TRANSACOES_PADRAO;
      return;
    } catch (erro) {
      console.warn("Não foi possível ler os dados salvos, usando dados padrão.", erro);
    }
  }
  // Nenhum dado salvo ainda: usa os dados fictícios padrão.
  restaurarDadosPadrao(false);
}

function restaurarDadosPadrao(mostrarAviso) {
  appName = APP_NAME;
  // copia os arrays para não alterar as constantes originais
  categorias = CATEGORIAS_PADRAO.map(c => ({ ...c }));
  transacoes = TRANSACOES_PADRAO.map(t => ({ ...t }));
  salvarDados();
  if (mostrarAviso) mostrarToast("Dados de exemplo restaurados.");
}


/* =========================================================================
   4. FUNÇÕES DE CÁLCULO
========================================================================= */
function calcularTotalEntradas() {
  return transacoes
    .filter(t => t.tipo === "entrada")
    .reduce((soma, t) => soma + t.valor, 0);
}

function calcularTotalGastos() {
  return transacoes
    .filter(t => t.tipo === "despesa")
    .reduce((soma, t) => soma + t.valor, 0);
}

function calcularSaldo() {
  return calcularTotalEntradas() - calcularTotalGastos();
}

// Retorna quanto foi gasto em uma categoria específica.
function calcularGastoDaCategoria(categoriaId) {
  return transacoes
    .filter(t => t.tipo === "despesa" && t.categoriaId === categoriaId)
    .reduce((soma, t) => soma + t.valor, 0);
}

// Retorna a lista de categorias já com o campo "gasto" calculado.
function obterCategoriasComGasto() {
  return categorias.map(c => ({ ...c, gasto: calcularGastoDaCategoria(c.id) }));
}

// Calcula a porcentagem do limite já utilizada. Retorna null se não há limite.
function calcularPercentualLimite(gasto, limite) {
  if (!limite) return null;
  return (gasto / limite) * 100;
}

// Define o estado do orçamento: "normal", "atencao", "excedido" ou "semlimite".
function obterEstadoOrcamento(gasto, limite) {
  if (!limite) return "semlimite";
  const percentual = calcularPercentualLimite(gasto, limite);
  if (percentual > 100) return "excedido";
  if (percentual >= 80) return "atencao";
  return "normal";
}

const TEXTO_ESTADO = {
  normal: "Dentro do limite",
  atencao: "Perto do limite",
  excedido: "Limite ultrapassado",
  semlimite: "Sem limite definido",
};

// Gera os insights (frases) a partir dos dados atuais, comparando com julho.
function gerarInsights() {
  const insights = [];
  const totalGastos = calcularTotalGastos();
  const categoriasComGasto = obterCategoriasComGasto()
    .filter(c => c.gasto > 0)
    .sort((a, b) => b.gasto - a.gasto);

  // Insight 1: categoria com maior participação nos gastos do mês.
  if (categoriasComGasto.length > 0) {
    const principal = categoriasComGasto[0];
    const percentual = totalGastos ? Math.round((principal.gasto / totalGastos) * 100) : 0;
    insights.push({
      icone: "sparkles",
      texto: `Você gastou ${percentual}% dos seus gastos do mês com ${principal.nome}, sua categoria de maior peso.`,
    });
  }

  // Insight 2: categoria com maior variação percentual em relação a julho.
  let maiorVariacao = null;
  obterCategoriasComGasto().forEach(c => {
    const gastoJulho = GASTOS_JULHO_POR_CATEGORIA[c.id];
    if (gastoJulho) {
      const variacao = ((c.gasto - gastoJulho) / gastoJulho) * 100;
      if (!maiorVariacao || Math.abs(variacao) > Math.abs(maiorVariacao.variacao)) {
        maiorVariacao = { nome: c.nome, variacao: variacao };
      }
    }
  });
  if (maiorVariacao && Math.abs(maiorVariacao.variacao) >= 1) {
    const verbo = maiorVariacao.variacao >= 0 ? "aumentaram" : "diminuíram";
    insights.push({
      icone: maiorVariacao.variacao >= 0 ? "trendingUp" : "trendingDown",
      texto: `Seus gastos com ${maiorVariacao.nome} ${verbo} ${Math.round(Math.abs(maiorVariacao.variacao))}% em relação ao mês anterior.`,
    });
  }

  // Insight 3: diferença total de gastos em relação a julho.
  const gastosJulho = HISTORICO_MESES_ANTERIORES[HISTORICO_MESES_ANTERIORES.length - 1].gastos;
  const diferenca = gastosJulho - totalGastos;
  if (Math.abs(diferenca) >= 1) {
    insights.push({
      icone: diferenca >= 0 ? "checkCircle" : "alertTriangle",
      texto: diferenca >= 0
        ? `Você gastou ${formatarMoeda(Math.abs(diferenca))} a menos este mês do que no mês passado.`
        : `Você gastou ${formatarMoeda(Math.abs(diferenca))} a mais este mês do que no mês passado.`,
    });
  }

  // Insight 4: categoria responsável pela maior parte dos gastos.
  if (categoriasComGasto.length > 0) {
    insights.push({
      icone: "wallet",
      texto: `A categoria ${categoriasComGasto[0].nome} é responsável pela maior parte dos seus gastos neste mês.`,
    });
  }

  return insights;
}


/* =========================================================================
   5. FORMATAÇÃO
========================================================================= */
function formatarMoeda(valor) {
  return (valor || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function formatarDataCurta(dataISO) {
  const partes = dataISO.split("-"); // AAAA-MM-DD
  return `${partes[2]}/${partes[1]}`;
}

function gerarIdUnico() {
  return Math.floor(Date.now() + Math.random() * 1000);
}

function dataDeHoje() {
  return new Date().toISOString().slice(0, 10);
}


/* =========================================================================
   6. ÍCONES — pequenos SVGs desenhados à mão (sem biblioteca externa)
========================================================================= */
const CAMINHOS_ICONE = {
  dashboard: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/>',
  tag: '<path d="M20.59 13.41 12 22l-9-9V3h10l9 9a2 2 0 0 1 0 2.83z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
  receipt: '<path d="M4 3h16v18l-2-1-2 1-2-1-2 1-2-1-2 1-2-1-2 1V3z"/><line x1="8" y1="8" x2="16" y2="8"/><line x1="8" y1="12" x2="16" y2="12"/>',
  lightbulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.6.6 1 1.4 1 2.5h6c0-1.1.4-1.9 1-2.5A6 6 0 0 0 12 3z"/>',
  settings: '<line x1="4" y1="6" x2="20" y2="6"/><circle cx="9" cy="6" r="2"/><line x1="4" y1="12" x2="20" y2="12"/><circle cx="15" cy="12" r="2"/><line x1="4" y1="18" x2="20" y2="18"/><circle cx="9" cy="18" r="2"/>',
  arrowLeft: '<line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/>',
  pencil: '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
  trash: '<polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/>',
  x: '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',
  filter: '<polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/>',
  chevronRight: '<polyline points="9 18 15 12 9 6"/>',
  trendingUp: '<polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/>',
  trendingDown: '<polyline points="23 18 13.5 8.5 8.5 13.5 1 6"/><polyline points="17 18 23 18 23 12"/>',
  alertTriangle: '<path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>',
  checkCircle: '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>',
  wallet: '<path d="M21 12V7H5a2 2 0 0 1 0-4h14v4"/><path d="M3 5v14a2 2 0 0 0 2 2h16v-5"/><path d="M18 12a2 2 0 0 0 0 4h4v-4Z"/>',
  arrowUpCircle: '<circle cx="12" cy="12" r="10"/><polyline points="16 12 12 8 8 12"/><line x1="12" y1="16" x2="12" y2="8"/>',
  arrowDownCircle: '<circle cx="12" cy="12" r="10"/><polyline points="8 12 12 16 16 12"/><line x1="12" y1="8" x2="12" y2="16"/>',
  rotate: '<polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/>',
  sparkles: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M18.4 5.6l-2.8 2.8M8.4 15.6l-2.8 2.8"/>',
  plus: '<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>',
};

// Retorna o HTML de um ícone SVG pronto para inserir na tela.
function icone(nome, tamanho) {
  tamanho = tamanho || 18;
  const caminho = CAMINHOS_ICONE[nome] || "";
  return `<svg width="${tamanho}" height="${tamanho}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${caminho}</svg>`;
}

// Substitui os placeholders <span data-icon="..."> do HTML pelos SVGs.
function inserirIconesEstaticos() {
  document.querySelectorAll("[data-icon]").forEach(span => {
    span.innerHTML = icone(span.getAttribute("data-icon"), 18);
  });
}


/* =========================================================================
   7. GRÁFICOS — construídos manualmente com SVG e CSS (sem biblioteca)
========================================================================= */

// Gráfico de rosca: um único círculo por categoria, usando stroke-dasharray
// para desenhar apenas o "pedaço" correspondente à fatia daquela categoria.
function criarGraficoDonut(categoriasComGasto, totalGastos) {
  const tamanho = 220;
  const raio = 92;
  const centro = tamanho / 2;
  const circunferencia = 2 * Math.PI * raio;

  let acumulado = 0; // quanto do círculo já foi "desenhado" pelas fatias anteriores
  let circulos = "";

  categoriasComGasto.forEach(c => {
    const fracao = totalGastos ? c.gasto / totalGastos : 0;
    const comprimentoFatia = fracao * circunferencia;
    const offset = circunferencia - acumulado; // desloca o início da fatia
    circulos += `
      <circle cx="${centro}" cy="${centro}" r="${raio}" fill="none"
        stroke="${c.cor}" stroke-width="26"
        stroke-dasharray="${comprimentoFatia} ${circunferencia - comprimentoFatia}"
        stroke-dashoffset="${offset}"
        transform="rotate(-90 ${centro} ${centro})" />`;
    acumulado += comprimentoFatia;
  });

  return `
    <div class="donut-row">
      <div class="donut-box">
        <svg width="${tamanho}" height="${tamanho}" viewBox="0 0 ${tamanho} ${tamanho}">
          <circle cx="${centro}" cy="${centro}" r="${raio}" fill="none" stroke="#1C2432" stroke-width="26" />
          ${circulos}
        </svg>
        <div class="donut-center">
          <div class="donut-total">${formatarMoeda(totalGastos)}</div>
          <div class="muted-sm">total do mês</div>
        </div>
      </div>
      <ul class="legend-list" id="donut-legenda"></ul>
    </div>`;
}

// Anel de porcentagem pequeno, usado nos cartões de categoria.
function criarAnelPercentual(percentual, cor, tamanho, espessura) {
  tamanho = tamanho || 44;
  espessura = espessura || 4;
  const raio = (tamanho - espessura) / 2;
  const centro = tamanho / 2;
  const circunferencia = 2 * Math.PI * raio;
  const pct = percentual === null ? 0 : Math.max(0, Math.min(percentual, 100));
  const excedeu = percentual !== null && percentual > 100;
  const corTraco = excedeu ? "var(--danger)" : cor;

  return `
    <div class="ring-wrap" style="width:${tamanho}px;height:${tamanho}px;">
      <svg width="${tamanho}" height="${tamanho}">
        <circle cx="${centro}" cy="${centro}" r="${raio}" stroke="var(--track)" stroke-width="${espessura}" fill="none" />
        <circle cx="${centro}" cy="${centro}" r="${raio}" stroke="${corTraco}" stroke-width="${espessura}" fill="none"
          stroke-linecap="round" stroke-dasharray="${circunferencia}"
          stroke-dashoffset="${circunferencia - (pct / 100) * circunferencia}"
          transform="rotate(-90 ${centro} ${centro})" class="ring-circle" />
      </svg>
      <span class="ring-pct">${percentual !== null ? Math.round(percentual) + "%" : "—"}</span>
    </div>`;
}

// Barra de progresso horizontal do orçamento (categoria x limite).
function criarBarraOrcamento(gasto, limite, cor) {
  const estado = obterEstadoOrcamento(gasto, limite);
  let largura;
  if (limite) {
    const pct = calcularPercentualLimite(gasto, limite);
    largura = Math.min(pct, 100);
  } else {
    largura = gasto > 0 ? 100 : 0;
  }
  const corFundo = estado === "semlimite" ? cor : "";
  return `
    <div class="bbar-wrap">
      <div class="bbar-track">
        <div class="bbar-fill ${estado}" style="width:${largura}%;${corFundo ? "background:" + corFundo + ";" : ""}"></div>
      </div>
    </div>`;
}

// Gráfico de barras (entradas x gastos) construído com divs + CSS (sem SVG).
function criarGraficoMensal(dadosMeses) {
  const alturaMaxima = 170; // px
  const maiorValor = Math.max(...dadosMeses.flatMap(m => [m.entradas, m.gastos]), 1);

  const grupos = dadosMeses.map(m => {
    const alturaEntradas = Math.round((m.entradas / maiorValor) * alturaMaxima);
    const alturaGastos = Math.round((m.gastos / maiorValor) * alturaMaxima);
    return `
      <div class="bar-group">
        <div class="bar-pair" style="height:${alturaMaxima}px;">
          <div class="bar entradas" style="height:${alturaEntradas}px;" title="Entradas: ${formatarMoeda(m.entradas)}"></div>
          <div class="bar gastos" style="height:${alturaGastos}px;" title="Gastos: ${formatarMoeda(m.gastos)}"></div>
        </div>
        <span class="bar-group-label">${m.mes}</span>
      </div>`;
  }).join("");

  return `
    <div class="bar-chart">${grupos}</div>
    <div class="bar-legend">
      <span><span class="sq" style="background:#4ADE80"></span> Entradas</span>
      <span><span class="sq" style="background:#F87171"></span> Gastos</span>
    </div>`;
}


/* =========================================================================
   8. RENDERIZAÇÃO DAS TELAS
========================================================================= */

function renderizarTudo() {
  document.getElementById("brand-name").textContent = appName;
  document.getElementById("brand-name-sub").textContent = appName;
  document.title = appName;
  renderizarResumo();
  renderizarCategorias();
  renderizarTransacoes();
  renderizarInsights();
  renderizarConfiguracoes();
}

/* ---------- Tela: Resumo ---------- */
function renderizarResumo() {
  const totalEntradas = calcularTotalEntradas();
  const totalGastos = calcularTotalGastos();
  const saldo = calcularSaldo();

  document.getElementById("resumo-cards").innerHTML = `
    <div class="card stat-card tone-accent">
      <div class="stat-top"><span class="stat-label">Saldo disponível</span><span class="stat-icon">${icone("wallet", 16)}</span></div>
      <div class="stat-value">${formatarMoeda(saldo)}</div>
    </div>
    <div class="card stat-card tone-ok">
      <div class="stat-top"><span class="stat-label">Entradas</span><span class="stat-icon">${icone("arrowUpCircle", 16)}</span></div>
      <div class="stat-value">${formatarMoeda(totalEntradas)}</div>
    </div>
    <div class="card stat-card tone-danger">
      <div class="stat-top"><span class="stat-label">Gastos</span><span class="stat-icon">${icone("arrowDownCircle", 16)}</span></div>
      <div class="stat-value">${formatarMoeda(totalGastos)}</div>
    </div>`;

  const categoriasComGasto = obterCategoriasComGasto().filter(c => c.gasto > 0).sort((a, b) => b.gasto - a.gasto);
  const donutContainer = document.getElementById("resumo-donut");
  if (categoriasComGasto.length === 0) {
    donutContainer.innerHTML = `<div class="empty-state">Nenhum gasto registrado ainda este mês.</div>`;
  } else {
    donutContainer.innerHTML = criarGraficoDonut(categoriasComGasto, totalGastos);
    const legenda = document.getElementById("donut-legenda");
    legenda.innerHTML = categoriasComGasto.map(c => `
      <li class="legend-item" data-cat="${c.id}">
        <span class="dot" style="background:${c.cor}"></span>
        <span class="legend-name">${c.nome}</span>
        <span class="legend-val">${formatarMoeda(c.gasto)}</span>
        ${icone("chevronRight", 16)}
      </li>`).join("");
    legenda.querySelectorAll("[data-cat]").forEach(li => {
      li.addEventListener("click", () => abrirDetalheCategoria(li.getAttribute("data-cat")));
    });
  }

  const orcamentosEl = document.getElementById("resumo-orcamentos");
  orcamentosEl.innerHTML = categoriasComGasto.map(c => renderizarMiniOrcamento(c)).join("");
  orcamentosEl.querySelectorAll("[data-cat]").forEach(el => {
    el.addEventListener("click", () => abrirDetalheCategoria(el.getAttribute("data-cat")));
  });
}

function renderizarMiniOrcamento(c) {
  const pct = calcularPercentualLimite(c.gasto, c.limite);
  return `
    <div class="budget-mini" data-cat="${c.id}">
      <div class="budget-mini-top">
        <span class="icon-badge" style="background:${c.cor}22;color:${c.cor}">${c.icone}</span>
        <span class="budget-mini-name">${c.nome}</span>
      </div>
      ${criarBarraOrcamento(c.gasto, c.limite, c.cor)}
      <div class="budget-mini-vals">
        <span>${formatarMoeda(c.gasto)}${c.limite ? " de " + formatarMoeda(c.limite) : ""}</span>
        <span class="muted-sm">${pct !== null ? Math.round(pct) + "%" : "—"}</span>
      </div>
    </div>`;
}

/* ---------- Tela: Categorias ---------- */
function renderizarCategorias() {
  const dados = obterCategoriasComGasto();
  const grid = document.getElementById("categorias-grid");
  grid.innerHTML = dados.map(c => {
    const pct = calcularPercentualLimite(c.gasto, c.limite);
    const estado = obterEstadoOrcamento(c.gasto, c.limite);
    return `
      <div class="cat-card" data-cat="${c.id}">
        <div class="cat-card-top">
          <span class="icon-badge lg" style="background:${c.cor}22;color:${c.cor}">${c.icone}</span>
          ${criarAnelPercentual(pct, c.cor, 44, 4)}
        </div>
        <div class="cat-card-name">${c.nome}</div>
        <div class="cat-card-vals">${formatarMoeda(c.gasto)}${c.limite ? `<span class="muted-sm"> / ${formatarMoeda(c.limite)}</span>` : `<span class="muted-sm"> · sem limite</span>`}</div>
        ${c.limite ? `<span class="tag ${estado}">${TEXTO_ESTADO[estado]}</span>` : ""}
      </div>`;
  }).join("");
  grid.querySelectorAll("[data-cat]").forEach(card => {
    card.addEventListener("click", () => abrirDetalheCategoria(card.getAttribute("data-cat")));
  });
}

/* ---------- Tela: Detalhe da categoria ---------- */
function abrirDetalheCategoria(id) {
  categoriaSelecionadaId = id;
  navegarPara("categoria-detalhe");
}

function renderizarCategoriaDetalhe() {
  const cat = categorias.find(c => c.id === categoriaSelecionadaId);
  const container = document.getElementById("categoria-detalhe-conteudo");
  if (!cat) { container.innerHTML = ""; return; }

  const gasto = calcularGastoDaCategoria(cat.id);
  const estado = obterEstadoOrcamento(gasto, cat.limite);
  const pct = calcularPercentualLimite(gasto, cat.limite);
  const restante = cat.limite ? cat.limite - gasto : null;

  let mensagem;
  if (!cat.limite) {
    mensagem = "Esta categoria ainda não possui um limite mensal definido.";
  } else if (restante >= 0) {
    mensagem = `Você ainda pode gastar ${formatarMoeda(restante)} dentro do limite definido para esta categoria.`;
  } else {
    mensagem = `Você ultrapassou seu limite em ${formatarMoeda(Math.abs(restante))}.`;
  }

  container.innerHTML = `
    <div class="card cat-detalhe-head" style="border-color:${cat.cor}55">
      <div class="cat-detalhe-top">
        <span class="icon-badge xl" style="background:${cat.cor}22;color:${cat.cor}">${cat.icone}</span>
        <div>
          <h2 class="cat-detalhe-titulo">${cat.nome}</h2>
          <span class="tag ${estado}">${TEXTO_ESTADO[estado]}</span>
        </div>
        <button class="btn btn-ghost" id="btn-add-despesa-categoria">${icone("plus", 16)} Despesa</button>
      </div>
      <div class="cat-detalhe-grid">
        <div><span class="muted-sm">Total gasto</span><div class="value-lg">${formatarMoeda(gasto)}</div></div>
        <div><span class="muted-sm">Limite</span><div class="value-lg">${cat.limite ? formatarMoeda(cat.limite) : "—"}</div></div>
        <div><span class="muted-sm">Utilizado</span><div class="value-lg">${pct !== null ? Math.round(pct) + "%" : "—"}</div></div>
        <div><span class="muted-sm">Valor restante</span><div class="value-lg" style="${restante < 0 ? "color:var(--danger)" : ""}">${restante !== null ? formatarMoeda(restante) : "—"}</div></div>
      </div>
      ${cat.limite ? criarBarraOrcamento(gasto, cat.limite, cat.cor) : ""}
      <p class="cat-detalhe-msg">${mensagem}</p>
    </div>

    <div class="card">
      <div class="card-head"><h3>Histórico da categoria</h3></div>
      <ul class="tx-list" id="categoria-detalhe-lista"></ul>
    </div>`;

  const lista = transacoes.filter(t => t.categoriaId === cat.id).sort((a, b) => b.data.localeCompare(a.data));
  document.getElementById("categoria-detalhe-lista").innerHTML = renderizarListaTransacoes(lista, false);

  document.getElementById("btn-add-despesa-categoria").addEventListener("click", () => {
    abrirModalTransacao(cat.id);
  });
}

/* ---------- Tela: Transações ---------- */
function popularFiltroCategorias() {
  const select = document.getElementById("filtro-categoria");
  const valorAtual = select.value || "todas";
  select.innerHTML = `<option value="todas">Todas as categorias</option>` +
    categorias.map(c => `<option value="${c.id}">${c.nome}</option>`).join("");
  select.value = valorAtual;
}

function renderizarTransacoes() {
  popularFiltroCategorias();

  const filtradas = transacoes
    .filter(t => filtroCategoriaAtual === "todas" || t.categoriaId === filtroCategoriaAtual)
    .filter(t => filtroTipoAtual === "todos" || t.tipo === filtroTipoAtual)
    .sort((a, b) => b.data.localeCompare(a.data) || b.id - a.id);

  document.getElementById("transacoes-titulo").textContent = `Histórico (${filtradas.length})`;
  document.getElementById("transacoes-lista").innerHTML = renderizarListaTransacoes(filtradas, true);
}

// Reaproveitada tanto na tela de Transações quanto no detalhe da categoria.
function renderizarListaTransacoes(lista, mostrarCategoria) {
  if (lista.length === 0) {
    return `<div class="empty-state">Nenhuma transação encontrada.</div>`;
  }
  return lista.map(t => {
    const cat = t.categoriaId ? categorias.find(c => c.id === t.categoriaId) : null;
    const iconeTx = t.tipo === "entrada" ? icone("arrowUpCircle", 18) : (cat ? cat.icone : icone("arrowDownCircle", 18));
    const detalheCategoria = mostrarCategoria && cat ? ` · ${cat.nome}` : "";
    return `
      <li class="tx-item">
        <span class="tx-icon ${t.tipo}">${iconeTx}</span>
        <div class="tx-mid">
          <div class="tx-desc">${t.descricao}</div>
          <div class="muted-sm">${formatarDataCurta(t.data)}${detalheCategoria} · ${t.pagamento}</div>
        </div>
        <span class="tx-val ${t.tipo}">${t.tipo === "entrada" ? "+ " : "− "}${formatarMoeda(t.valor)}</span>
      </li>`;
  }).join("");
}

/* ---------- Tela: Insights ---------- */
function renderizarInsights() {
  const insights = gerarInsights();
  document.getElementById("insights-lista").innerHTML = insights.map(ins => `
    <div class="insight-card">
      <span class="insight-icon">${icone(ins.icone, 18)}</span>
      <p>${ins.texto}</p>
    </div>`).join("");

  const totalGastos = calcularTotalGastos();
  const totalEntradas = calcularTotalEntradas();
  const dadosMeses = [...HISTORICO_MESES_ANTERIORES, { mes: "Agosto", entradas: totalEntradas, gastos: totalGastos }];
  document.getElementById("grafico-mensal").innerHTML = criarGraficoMensal(dadosMeses);

  document.getElementById("dicas-lista").innerHTML = DICAS_FINANCEIRAS.map(d => `
    <div class="tip-card">${icone("lightbulb", 16)}<p>${d}</p></div>`).join("");
}

/* ---------- Tela: Configurações ---------- */
function renderizarConfiguracoes() {
  document.getElementById("input-app-name").value = appName;

  const lista = document.getElementById("config-categorias-lista");
  lista.innerHTML = categorias.map(c => `
    <li class="config-cat-item">
      <span class="icon-badge" style="background:${c.cor}22;color:${c.cor}">${c.icone}</span>
      <span class="config-cat-name">${c.nome}</span>
      <span class="muted-sm">${c.limite ? "limite " + formatarMoeda(c.limite) : "sem limite"}</span>
      <button class="icon-btn" data-editar="${c.id}">${icone("pencil", 14)}</button>
      <button class="icon-btn danger" data-excluir="${c.id}">${icone("trash", 14)}</button>
    </li>`).join("");

  lista.querySelectorAll("[data-editar]").forEach(btn => {
    btn.addEventListener("click", () => abrirModalCategoria(btn.getAttribute("data-editar")));
  });
  lista.querySelectorAll("[data-excluir]").forEach(btn => {
    btn.addEventListener("click", () => excluirCategoria(btn.getAttribute("data-excluir")));
  });
}

function excluirCategoria(id) {
  categorias = categorias.filter(c => c.id !== id);
  transacoes = transacoes.filter(t => t.categoriaId !== id);
  salvarDados();
  renderizarTudo();
  mostrarToast("Categoria removida.");
}


/* =========================================================================
   9. MODAIS
========================================================================= */

/* ---------- Modal: Nova transação ---------- */
function popularSelectCategoriaTransacao() {
  const select = document.getElementById("tx-categoria");
  select.innerHTML = categorias.map(c => `<option value="${c.id}">${c.nome}</option>`).join("");
}

function abrirModalTransacao(categoriaPreset) {
  categoriaPresetTransacao = categoriaPreset || null;
  tipoTransacaoSelecionado = "despesa";
  document.getElementById("tipo-despesa").classList.add("active");
  document.getElementById("tipo-entrada").classList.remove("active");
  document.getElementById("campo-tx-categoria").classList.remove("hidden");

  popularSelectCategoriaTransacao();
  document.getElementById("tx-valor").value = "";
  document.getElementById("tx-descricao").value = "";
  document.getElementById("tx-data").value = dataDeHoje();
  document.getElementById("tx-pagamento").value = "Pix";
  if (categoriaPresetTransacao) document.getElementById("tx-categoria").value = categoriaPresetTransacao;

  document.getElementById("modal-transacao").classList.remove("hidden");
}

function fecharModalTransacao() {
  document.getElementById("modal-transacao").classList.add("hidden");
}

function selecionarTipoTransacao(tipo) {
  tipoTransacaoSelecionado = tipo;
  document.getElementById("tipo-despesa").classList.toggle("active", tipo === "despesa");
  document.getElementById("tipo-entrada").classList.toggle("active", tipo === "entrada");
  document.getElementById("campo-tx-categoria").classList.toggle("hidden", tipo === "entrada");
}

function confirmarNovaTransacao() {
  const valorTexto = document.getElementById("tx-valor").value.replace(",", ".");
  const valor = parseFloat(valorTexto);
  const descricao = document.getElementById("tx-descricao").value.trim();
  const categoriaId = tipoTransacaoSelecionado === "despesa" ? document.getElementById("tx-categoria").value : null;
  const data = document.getElementById("tx-data").value || dataDeHoje();
  const pagamento = document.getElementById("tx-pagamento").value;

  if (!valor || valor <= 0 || !descricao) {
    mostrarToast("Preencha o valor e a descrição.");
    return;
  }

  transacoes.unshift({
    id: gerarIdUnico(),
    tipo: tipoTransacaoSelecionado,
    valor: valor,
    descricao: descricao,
    categoriaId: categoriaId,
    data: data,
    pagamento: pagamento,
  });

  salvarDados();
  fecharModalTransacao();
  renderizarTudo();
  if (viewAtual === "categoria-detalhe") renderizarCategoriaDetalhe();
  mostrarToast("Transação adicionada.");
}

/* ---------- Modal: Nova / editar categoria ---------- */
function popularGradeIcones() {
  const grid = document.getElementById("cat-icone-grid");
  grid.innerHTML = OPCOES_ICONE.map(ic => `<button type="button" class="icon-pick" data-icone="${ic}">${ic}</button>`).join("");
  grid.querySelectorAll("[data-icone]").forEach(btn => {
    btn.addEventListener("click", () => {
      iconeCategoriaSelecionado = btn.getAttribute("data-icone");
      atualizarSelecaoIconeCor();
    });
  });
}

function popularGradeCores() {
  const grid = document.getElementById("cat-cor-grid");
  grid.innerHTML = OPCOES_COR.map(cor => `<button type="button" class="color-pick" data-cor="${cor}" style="background:${cor}"></button>`).join("");
  grid.querySelectorAll("[data-cor]").forEach(btn => {
    btn.addEventListener("click", () => {
      corCategoriaSelecionada = btn.getAttribute("data-cor");
      atualizarSelecaoIconeCor();
    });
  });
}

function atualizarSelecaoIconeCor() {
  document.querySelectorAll("#cat-icone-grid [data-icone]").forEach(btn => {
    const ativo = btn.getAttribute("data-icone") === iconeCategoriaSelecionado;
    btn.classList.toggle("active", ativo);
    btn.style.borderColor = ativo ? corCategoriaSelecionada : "";
  });
  document.querySelectorAll("#cat-cor-grid [data-cor]").forEach(btn => {
    btn.classList.toggle("active", btn.getAttribute("data-cor") === corCategoriaSelecionada);
  });
}

function abrirModalCategoria(idExistente) {
  const existente = idExistente ? categorias.find(c => c.id === idExistente) : null;

  document.getElementById("modal-categoria-titulo").textContent = existente ? "Editar categoria" : "Nova categoria";
  document.getElementById("cat-id").value = existente ? existente.id : "";
  document.getElementById("cat-nome").value = existente ? existente.nome : "";
  document.getElementById("cat-limite").value = existente && existente.limite ? existente.limite : "";

  iconeCategoriaSelecionado = existente ? existente.icone : OPCOES_ICONE[0];
  corCategoriaSelecionada = existente ? existente.cor : OPCOES_COR[0];

  popularGradeIcones();
  popularGradeCores();
  atualizarSelecaoIconeCor();

  document.getElementById("modal-categoria").classList.remove("hidden");
}

function fecharModalCategoria() {
  document.getElementById("modal-categoria").classList.add("hidden");
}

// Gera um id simples a partir do nome (usado para novas categorias).
function gerarIdApartirDoNome(nome) {
  return nome.trim().toLowerCase()
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "") // remove acentos
    .replace(/[^a-z0-9]+/g, "-");
}

function confirmarCategoria() {
  const idExistente = document.getElementById("cat-id").value;
  const nome = document.getElementById("cat-nome").value.trim();
  const limiteTexto = document.getElementById("cat-limite").value.replace(",", ".");
  const limite = limiteTexto ? parseFloat(limiteTexto) : null;

  if (!nome) {
    mostrarToast("Digite um nome para a categoria.");
    return;
  }

  const id = idExistente || gerarIdApartirDoNome(nome);
  const novaCategoria = { id: id, nome: nome, icone: iconeCategoriaSelecionado, cor: corCategoriaSelecionada, limite: limite };

  const indice = categorias.findIndex(c => c.id === id);
  if (indice >= 0) {
    categorias[indice] = novaCategoria;
  } else {
    categorias.push(novaCategoria);
  }

  salvarDados();
  fecharModalCategoria();
  renderizarTudo();
  mostrarToast("Categoria salva.");
}

/* ---------- Toast (aviso rápido) ---------- */
let temporizadorToast = null;
function mostrarToast(mensagem) {
  const toast = document.getElementById("toast");
  toast.textContent = mensagem;
  toast.classList.remove("hidden");
  clearTimeout(temporizadorToast);
  temporizadorToast = setTimeout(() => toast.classList.add("hidden"), 2400);
}


/* =========================================================================
   10. NAVEGAÇÃO E INICIALIZAÇÃO
========================================================================= */
const TITULOS_VIEW = {
  resumo: "Resumo",
  categorias: "Categorias",
  "categoria-detalhe": "Detalhe da categoria",
  transacoes: "Transações",
  insights: "Insights",
  config: "Configurações",
};

function navegarPara(view) {
  viewAtual = view;

  document.querySelectorAll(".view").forEach(v => v.classList.add("hidden"));
  document.getElementById("view-" + view).classList.remove("hidden");

  document.querySelectorAll(".nav-item, .bn-item").forEach(btn => {
    btn.classList.toggle("active", btn.getAttribute("data-view") === view);
  });

  let titulo = TITULOS_VIEW[view];
  if (view === "categoria-detalhe") {
    const cat = categorias.find(c => c.id === categoriaSelecionadaId);
    titulo = cat ? cat.nome : "Categoria";
    renderizarCategoriaDetalhe();
  }
  document.getElementById("topbar-title").textContent = titulo;

  window.scrollTo(0, 0);
}

function configurarEventosNavegacao() {
  document.querySelectorAll(".nav-item, .bn-item").forEach(btn => {
    btn.addEventListener("click", () => navegarPara(btn.getAttribute("data-view")));
  });
  document.getElementById("btn-voltar-categorias").addEventListener("click", () => navegarPara("categorias"));
}

function configurarEventosModalTransacao() {
  document.getElementById("btn-add-sidebar").addEventListener("click", () => abrirModalTransacao(null));
  document.getElementById("btn-add-fab").addEventListener("click", () => abrirModalTransacao(null));
  document.getElementById("btn-fechar-modal-transacao").addEventListener("click", fecharModalTransacao);
  document.getElementById("modal-transacao").addEventListener("click", fecharModalTransacao);
  document.getElementById("tipo-despesa").addEventListener("click", () => selecionarTipoTransacao("despesa"));
  document.getElementById("tipo-entrada").addEventListener("click", () => selecionarTipoTransacao("entrada"));
  document.getElementById("btn-confirmar-transacao").addEventListener("click", confirmarNovaTransacao);
}

function configurarEventosModalCategoria() {
  document.getElementById("btn-nova-categoria").addEventListener("click", () => abrirModalCategoria(null));
  document.getElementById("btn-nova-categoria-config").addEventListener("click", () => abrirModalCategoria(null));
  document.getElementById("btn-fechar-modal-categoria").addEventListener("click", fecharModalCategoria);
  document.getElementById("modal-categoria").addEventListener("click", fecharModalCategoria);
  document.getElementById("btn-confirmar-categoria").addEventListener("click", confirmarCategoria);
}

function configurarEventosFiltros() {
  document.getElementById("filtro-categoria").addEventListener("change", e => {
    filtroCategoriaAtual = e.target.value;
    renderizarTransacoes();
  });
  document.getElementById("filtro-tipo").addEventListener("change", e => {
    filtroTipoAtual = e.target.value;
    renderizarTransacoes();
  });
}

function configurarEventosConfiguracoes() {
  document.getElementById("btn-salvar-nome").addEventListener("click", () => {
    const novoNome = document.getElementById("input-app-name").value.trim();
    appName = novoNome || APP_NAME;
    salvarDados();
    renderizarTudo();
    mostrarToast("Nome atualizado.");
  });
  document.getElementById("btn-restaurar-dados").addEventListener("click", () => {
    restaurarDadosPadrao(true);
    renderizarTudo();
  });
}

// Ponto de entrada: roda quando o HTML termina de carregar.
document.addEventListener("DOMContentLoaded", () => {
  carregarDados();
  inserirIconesEstaticos();
  configurarEventosNavegacao();
  configurarEventosModalTransacao();
  configurarEventosModalCategoria();
  configurarEventosFiltros();
  configurarEventosConfiguracoes();
  renderizarTudo();
  navegarPara("resumo");
});