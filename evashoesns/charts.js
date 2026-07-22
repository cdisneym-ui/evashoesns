"use strict";

/**
 * charts.js
 * Módulo de inicialização de gráficos Chart.js v4 para o site Eva Shoes NS.
 * Oferece funções utilitárias para criar gráficos de linha, barra, pizza/donut e área
 * com a identidade visual e a paleta de cores da marca.
 */

(function (global) {
  // --------------------------------------------------------------------------
  // Paleta de cores Eva Shoes NS
  // --------------------------------------------------------------------------
  const COLORS = {
    primary: "#c97b84",
    secondary: "#2d2d2d",
    accent: "#f5e6e8",
    grid: "rgba(45, 45, 45, 0.1)",
    text: "#2d2d2d",
    white: "#ffffff",
    channels: {
      Bling: "#2563eb",
      Google: "#ea4335",
      "Mercado Livre": "#facc15",
      Shopee: "#f97316",
    },
  };

  // --------------------------------------------------------------------------
  // Configurações padrão compartilhadas entre os gráficos
  // --------------------------------------------------------------------------
  const DEFAULT_OPTIONS = {
    responsive: true,
    maintainAspectRatio: false,
    resizeDelay: 100,
    plugins: {
      legend: {
        labels: {
          color: COLORS.text,
          font: {
            family: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
            size: 13,
          },
          padding: 16,
          usePointStyle: true,
        },
      },
      tooltip: {
        backgroundColor: COLORS.secondary,
        titleColor: COLORS.white,
        bodyColor: COLORS.white,
        titleFont: { size: 14, weight: "600" },
        bodyFont: { size: 13 },
        padding: 12,
        cornerRadius: 8,
        displayColors: true,
        callbacks: {
          label: function (context) {
            const label = context.dataset.label || "";
            const value = context.parsed.y !== undefined ? context.parsed.y : context.parsed;
            return label ? `${label}: ${value}` : `${value}`;
          },
        },
      },
    },
    scales: {
      x: {
        grid: { color: COLORS.grid, drawBorder: false },
        ticks: { color: COLORS.text, font: { size: 12 } },
      },
      y: {
        beginAtZero: true,
        grid: { color: COLORS.grid, drawBorder: false },
        ticks: { color: COLORS.text, font: { size: 12 } },
      },
    },
  };

  // --------------------------------------------------------------------------
  // Funções utilitárias internas
  // --------------------------------------------------------------------------

  /**
   * Verifica se a biblioteca Chart.js está disponível no escopo global.
   * @returns {boolean}
   */
  function isChartLoaded() {
    return typeof global.Chart !== "undefined" && global.Chart !== null;
  }

  /**
   * Retorna a cor associada a um canal de venda específico.
   * Caso o canal não esteja mapeado, retorna a cor primária da marca.
   * @param {string} label - Nome do canal (ex: "Bling", "Google").
   * @returns {string}
   */
  function getChannelColor(label) {
    if (!label) return COLORS.primary;
    return COLORS.channels[label] || COLORS.primary;
  }

  /**
   * Gera uma paleta de cores para os datasets com base nos rótulos fornecidos.
   * @param {string[]} labels - Rótulos dos dados.
   * @returns {string[]}
   */
  function generateColorPalette(labels) {
    return labels.map((label) => getChannelColor(label));
  }

  /**
   * Valida os argumentos obrigatórios para criação de um gráfico.
   * @param {string} canvasId - ID do elemento <canvas>.
   * @param {number[]} data - Array de valores numéricos.
   * @param {string[]} labels - Array de rótulos.
   * @throws {Error} Se algum argumento for inválido ou Chart.js não estiver carregado.
   */
  function validateInputs(canvasId, data, labels) {
    if (!isChartLoaded()) {
      throw new Error(
        "Chart.js não está carregado. Inclua a biblioteca Chart.js v4 antes de executar charts.js."
      );
    }

    if (typeof canvasId !== "string" || canvasId.trim() === "") {
      throw new Error("O argumento canvasId deve ser uma string não vazia.");
    }

    const canvas = document.getElementById(canvasId);
    if (!canvas) {
      throw new Error(`Elemento <canvas> com id "${canvasId}" não foi encontrado no DOM.");
    }

    if (!Array.isArray(data)) {
      throw new Error("O argumento data deve ser um array de números.");
    }

    if (!Array.isArray(labels)) {
      throw new Error("O argumento labels deve ser um array de strings.");
    }

    if (data.length !== labels.length) {
      throw new Error("Os arrays data e labels devem possuir o mesmo tamanho.");
    }
  }

  /**
   * Cria o dataset padrão com as cores da marca e estilo de preenchimento.
   * @param {number[]} data - Array de valores.
   * @param {string[]} labels - Array de rótulos.
   * @param {boolean} [fill=false] - Indica se a área abaixo da linha deve ser preenchida.
   * @returns {object}
   */
  function createDefaultDataset(data, labels, fill = false) {
    return {
      label: "Eva Shoes NS",
      data: data,
      borderColor: COLORS.primary,
      backgroundColor: fill
        ? createGradient(document.getElementById(""), COLORS.primary, COLORS.accent)
        : COLORS.accent,
      borderWidth: 2,
      pointBackgroundColor: COLORS.white,
      pointBorderColor: COLORS.primary,
      pointHoverBackgroundColor: COLORS.primary,
      pointHoverBorderColor: COLORS.white,
      pointRadius: 5,
      pointHoverRadius: 7,
      fill: fill,
      tension: 0.4, // Linhas suavizadas
    };
  }

  /**
   * Cria um gradiente linear para preenchimento de área.
   * @param {HTMLCanvasElement} canvas - Elemento canvas de referência.
   * @param {string} startColor - Cor inicial (topo).
   * @param {string} endColor - Cor final (base).
   * @returns {CanvasGradient|string}
   */
  function createGradient(canvas, startColor, endColor) {
    if (!canvas || !(canvas instanceof HTMLCanvasElement)) {
      return endColor;
    }
    const ctx = canvas.getContext("2d");
    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradient.addColorStop(0, startColor);
    gradient.addColorStop(1, endColor);
    return gradient;
  }

  // --------------------------------------------------------------------------
  // Funções públicas de inicialização de gráficos
  // --------------------------------------------------------------------------

  /**
   * Inicializa um gráfico de linhas.
   * @param {string} canvasId - ID do elemento <canvas>.
   * @param {number[]} data - Array de valores numéricos.
   * @param {string[]} labels - Array de rótulos para o eixo X.
   * @returns {Chart} Instância do gráfico Chart.js.
   */
  function initLineChart(canvasId, data, labels) {
    validateInputs(canvasId, data, labels);
    const canvas = document.getElementById(canvasId);

    return new global.Chart(canvas, {
      type: "line",
      data: {
        labels: labels,
        datasets: [createDefaultDataset(data, labels)],
      },
      options: DEFAULT_OPTIONS,
    });
  }

  /**
   * Inicializa um gráfico de barras.
   * @param {string} canvasId - ID do elemento <canvas>.
   * @param {number[]} data - Array de valores numéricos.
   * @param {string[]} labels - Array de rótulos para o eixo X.
   * @returns {Chart} Instância do gráfico Chart.js.
   */
  function initBarChart(canvasId, data, labels) {
    validateInputs(canvasId, data, labels);
    const canvas = document.getElementById(canvasId);
    const backgroundColors = generateColorPalette(labels);

    return new global.Chart(canvas, {
      type: "bar",
      data: {
        labels: labels,
        datasets: [
          {
            label: "Eva Shoes NS",
            data: data,
            backgroundColor: backgroundColors,
            borderColor: backgroundColors.map((color) => color),
            borderWidth: 1,
            borderRadius: 6,
            barPercentage: 0.6,
          },
        ],
      },
      options: DEFAULT_OPTIONS,
    });
  }

  /**
   * Inicializa um gráfico de pizza/donut.
   * @param {string} canvasId - ID do elemento <canvas>.
   * @param {number[]} data - Array de valores numéricos.
   * @param {string[]} labels - Array de rótulos para cada fatia.
   * @param {boolean} [donut=true] - Se true, renderiza como donut; caso contrário, pizza.
   * @returns {Chart} Instância do gráfico Chart.js.
   */
  function initPieChart(canvasId, data, labels, donut = true) {
    validateInputs(canvasId, data, labels);
    const canvas = document.getElementById(canvasId);
    const backgroundColors = generateColorPalette(labels);

    const pieOptions = {
      ...DEFAULT_OPTIONS,
      cutout: donut ? "60%" : "0%",
      plugins: {
        ...DEFAULT_OPTIONS.plugins,
        legend: {
          ...DEFAULT_OPTIONS.plugins.legend,
          position: "bottom",
        },
      },
    };

    // Remove as escalas dos gráficos circulares, pois não são necessárias
    delete pieOptions.scales;

    return new global.Chart(canvas, {
      type: "doughnut",
      data: {
        labels: labels,
        datasets: [
          {
            data: data,
            backgroundColor: backgroundColors,
            borderColor: COLORS.white,
            borderWidth: 2,
            hoverOffset: 10,
          },
        ],
      },
      options: pieOptions,
    });
  }

  /**
   * Inicializa um gráfico de área (linha com preenchimento abaixo da linha).
   * @param {string} canvasId - ID do elemento <canvas>.
   * @param {number[]} data - Array de valores numéricos.
   * @param {string[]} labels - Array de rótulos para o eixo X.
   * @returns {Chart} Instância do gráfico Chart.js.
   */
  function initAreaChart(canvasId, data, labels) {
    validateInputs(canvasId, data, labels);
    const canvas = document.getElementById(canvasId);

    const dataset = createDefaultDataset(data, labels, true);
    // Atualiza o gradiente após a criação do canvas estar garantida
    dataset.backgroundColor = createGradient(canvas, "rgba(201, 123, 132, 0.5)", "rgba(245, 230, 232, 0.05)");

    return new global.Chart(canvas, {
      type: "line",
      data: {
        labels: labels,
        datasets: [dataset],
      },
      options: DEFAULT_OPTIONS,
    });
  }

  // --------------------------------------------------------------------------
  // Exposição das funções no escopo global
  // --------------------------------------------------------------------------
  global.EvaCharts = {
    isChartLoaded,
    initLineChart,
    initBarChart,
    initPieChart,
    initAreaChart,
    colors: COLORS,
  };
})(window);