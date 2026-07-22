/**
 * cart.js
 * Módulo de carrinho de compras da Eva Shoes NS.
 * Vanilla JavaScript em modo estrito, sem dependências externas.
 */

(function () {
  'use strict';

  // --------------------------------------------------
  // Constantes e configurações
  // --------------------------------------------------
  const STORAGE_KEY = 'eva_shoes_cart';
  const FREE_SHIPPING_THRESHOLD = 199.90;
  const SHIPPING_COST = 19.90;

  // --------------------------------------------------
  // Estado interno do carrinho
  // --------------------------------------------------
  let items = [];
  let initialized = false;

  // --------------------------------------------------
  // Utilitários internos
  // --------------------------------------------------

  /**
   * Gera um identificador único para um item do carrinho,
   * combinando os dados do produto, tamanho e cor.
   */
  function generateItemId(productId, size, color) {
    return [productId, size, color].filter(Boolean).join('|');
  }

  /**
   * Arredonda um valor numérico para duas casas decimais.
   */
  function roundMoney(value) {
    return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
  }

  /**
   * Busca um item no carrinho pelo seu identificador único.
   */
  function findItem(itemId) {
    return items.find(function (item) {
      return item.id === itemId;
    });
  }

  /**
   * Valida os dados obrigatórios de um produto antes de adicionar.
   */
  function validateProduct(product) {
    if (!product || typeof product !== 'object') {
      throw new Error('O produto deve ser um objeto válido.');
    }
    if (!product.id) {
      throw new Error('O produto deve possuir um identificador (id).');
    }
    if (typeof product.price !== 'number' || product.price < 0) {
      throw new Error('O produto deve possuir um preço numérico válido.');
    }
    if (typeof product.quantity !== 'number' || product.quantity < 1) {
      throw new Error('A quantidade deve ser um número maior ou igual a 1.');
    }
  }

  // --------------------------------------------------
  // Persistência no localStorage
  // --------------------------------------------------

  /**
   * Salva o carrinho atual no localStorage.
   */
  function saveToStorage() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch (error) {
      console.error('Erro ao salvar o carrinho no localStorage:', error);
    }
  }

  /**
   * Carrega o carrinho previamente salvo no localStorage.
   */
  function loadFromStorage() {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        items = JSON.parse(stored);
        if (!Array.isArray(items)) {
          items = [];
        }
      }
    } catch (error) {
      console.error('Erro ao carregar o carrinho do localStorage:', error);
      items = [];
    }
  }

  // --------------------------------------------------
  // Notificações e atualização da interface
  // --------------------------------------------------

  /**
   * Dispara um evento customizado para que a interface
   * possa reagir às alterações do carrinho.
   */
  function notifyUpdate() {
    try {
      const event = new CustomEvent('cart:updated', {
        detail: {
          items: getItems(),
          subtotal: getSubtotal(),
          shipping: getShipping(),
          total: getTotal(),
          count: getItemCount()
        }
      });
      document.dispatchEvent(event);
    } catch (error) {
      console.error('Erro ao disparar evento de atualização do carrinho:', error);
    }
  }

  /**
   * Atualiza o badge de quantidade no ícone do carrinho.
   */
  function updateBadge() {
    const badges = document.querySelectorAll('[data-cart-badge]');
    const count = getItemCount();

    badges.forEach(function (badge) {
      badge.textContent = count > 99 ? '99+' : String(count);
      badge.setAttribute('data-cart-count', String(count));
      badge.hidden = count === 0;
    });
  }

  /**
   * Renderiza o conteúdo do mini-carrinho, caso o elemento exista.
   */
  function renderMiniCart() {
    const container = document.querySelector('[data-mini-cart-items]');
    if (!container) {
      return;
    }

    const cartItems = getItems();
    container.innerHTML = '';

    if (cartItems.length === 0) {
      container.innerHTML = '<p class="mini-cart-empty">Seu carrinho está vazio.</p>';
      updateMiniCartTotals();
      return;
    }

    const list = document.createElement('ul');
    list.className = 'mini-cart-list';

    cartItems.forEach(function (item) {
      const listItem = document.createElement('li');
      listItem.className = 'mini-cart-item';
      listItem.setAttribute('data-cart-item-id', item.id);

      listItem.innerHTML =
        '<div class="mini-cart-item__info">' +
          '<span class="mini-cart-item__name">' + escapeHtml(item.name) + '</span>' +
          '<span class="mini-cart-item__variant">' +
            escapeHtml(item.size) + ' / ' + escapeHtml(item.color) +
          '</span>' +
          '<span class="mini-cart-item__price">' +
            'R$ ' + formatMoney(item.price) + ' x ' + item.quantity +
          '</span>' +
        '</div>' +
        '<div class="mini-cart-item__actions">' +
          '<button type="button" class="mini-cart-item__remove" data-remove-cart-item="' + item.id + '">' +
            'Remover' +
          '</button>' +
        '</div>';

      list.appendChild(listItem);
    });

    container.appendChild(list);
    updateMiniCartTotals();
    bindMiniCartRemoveButtons();
  }

  /**
   * Atualiza os totais exibidos no mini-carrinho.
   */
  function updateMiniCartTotals() {
    const subtotalEl = document.querySelector('[data-mini-cart-subtotal]');
    const shippingEl = document.querySelector('[data-mini-cart-shipping]');
    const totalEl = document.querySelector('[data-mini-cart-total]');
    const freeShippingEl = document.querySelector('[data-mini-cart-free-shipping]');

    const subtotal = getSubtotal();
    const shipping = getShipping();
    const total = getTotal();
    const remaining = roundMoney(FREE_SHIPPING_THRESHOLD - subtotal);

    if (subtotalEl) {
      subtotalEl.textContent = 'R$ ' + formatMoney(subtotal);
    }
    if (shippingEl) {
      shippingEl.textContent = shipping === 0 ? 'Grátis' : 'R$ ' + formatMoney(shipping);
    }
    if (totalEl) {
      totalEl.textContent = 'R$ ' + formatMoney(total);
    }
    if (freeShippingEl) {
      if (shipping === 0) {
        freeShippingEl.textContent = 'Você ganhou frete grátis!';
      } else {
        freeShippingEl.textContent =
          'Faltam R$ ' + formatMoney(remaining) + ' para frete grátis.';
      }
    }
  }

  /**
   * Conecta os botões de remoção dentro do mini-carrinho.
   */
  function bindMiniCartRemoveButtons() {
    const buttons = document.querySelectorAll('[data-remove-cart-item]');
    buttons.forEach(function (button) {
      button.addEventListener('click', function () {
        const itemId = button.getAttribute('data-remove-cart-item');
        if (itemId) {
          removeItem(itemId);
        }
      });
    });
  }

  /**
   * Escapa caracteres especiais para evitar injeção de HTML.
   */
  function escapeHtml(value) {
    if (value == null) {
      return '';
    }
    const str = String(value);
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  /**
   * Formata um número como moeda brasileira (R$).
   */
  function formatMoney(value) {
    return value.toFixed(2).replace('.', ',');
  }

  // --------------------------------------------------
  // API pública do carrinho
  // --------------------------------------------------

  /**
   * Inicializa o carrinho, carregando dados do localStorage
   * e conectando eventos da interface.
   */
  function init() {
    if (initialized) {
      return;
    }

    loadFromStorage();
    bindCartToggle();
    updateBadge();
    renderMiniCart();
    notifyUpdate();

    initialized = true;
  }

  /**
   * Adiciona um produto ao carrinho.
   * Se o mesmo produto, tamanho e cor já existirem, incrementa a quantidade.
   *
   * Exemplo de objeto esperado:
   * {
   *   id: 'sapato-001',
   *   name: 'Scarpin Preto',
   *   price: 149.90,
   *   quantity: 1,
   *   size: '37',
   *   color: 'Preto',
   *   image: 'caminho/para/imagem.jpg' // opcional
   * }
   */
  function addItem(product) {
    validateProduct(product);

    const itemId = generateItemId(product.id, product.size, product.color);
    const existingItem = findItem(itemId);

    if (existingItem) {
      existingItem.quantity += product.quantity;
    } else {
      items.push({
        id: itemId,
        productId: product.id,
        name: product.name || 'Produto',
        price: roundMoney(product.price),
        quantity: product.quantity,
        size: product.size || 'Único',
        color: product.color || 'Única',
        image: product.image || '',
        addedAt: Date.now()
      });
    }

    saveToStorage();
    updateBadge();
    renderMiniCart();
    notifyUpdate();
  }

  /**
   * Remove um item do carrinho pelo seu identificador único.
   */
  function removeItem(itemId) {
    if (!itemId) {
      return;
    }

    items = items.filter(function (item) {
      return item.id !== itemId;
    });

    saveToStorage();
    updateBadge();
    renderMiniCart();
    notifyUpdate();
  }

  /**
   * Atualiza a quantidade de um item do carrinho.
   * Se a quantidade for menor ou igual a zero, o item é removido.
   */
  function updateQuantity(itemId, quantity) {
    if (!itemId) {
      return;
    }

    const quantityNumber = Number(quantity);
    if (isNaN(quantityNumber) || quantityNumber <= 0) {
      removeItem(itemId);
      return;
    }

    const item = findItem(itemId);
    if (item) {
      item.quantity = Math.floor(quantityNumber);
      saveToStorage();
      updateBadge();
      renderMiniCart();
      notifyUpdate();
    }
  }

  /**
   * Retorna uma cópia dos itens atuais do carrinho.
   */
  function getItems() {
    return items.slice();
  }

  /**
   * Calcula e retorna o subtotal dos itens do carrinho.
   */
  function getSubtotal() {
    return items.reduce(function (total, item) {
      return total + (item.price * item.quantity);
    }, 0);
  }

  /**
   * Calcula e retorna o valor do frete.
   * Frete é grátis quando o subtotal ultrapassa o limite configurado.
   */
  function getShipping() {
    const subtotal = getSubtotal();
    return subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_COST;
  }

  /**
   * Calcula e retorna o valor total da compra (subtotal + frete).
   */
  function getTotal() {
    return roundMoney(getSubtotal() + getShipping());
  }

  /**
   * Retorna a quantidade total de unidades no carrinho.
   */
  function getItemCount() {
    return items.reduce(function (count, item) {
      return count + item.quantity;
    }, 0);
  }

  /**
   * Remove todos os itens do carrinho.
   */
  function clearCart() {
    items = [];
    saveToStorage();
    updateBadge();
    renderMiniCart();
    notifyUpdate();
  }

  /**
   * Exibe ou oculta o mini-carrinho (dropdown).
   * Aceita um valor booleano opcional para forçar o estado.
   */
  function toggleMiniCart(forceState) {
    const miniCart = document.querySelector('[data-mini-cart]');
    if (!miniCart) {
      return;
    }

    const isOpen = miniCart.classList.contains('is-open');
    const shouldOpen = typeof forceState === 'boolean' ? forceState : !isOpen;

    if (shouldOpen) {
      miniCart.classList.add('is-open');
      miniCart.setAttribute('aria-hidden', 'false');
      renderMiniCart();
    } else {
      miniCart.classList.remove('is-open');
      miniCart.setAttribute('aria-hidden', 'true');
    }
  }

  /**
   * Conecta o botão de alternância do mini-carrinho.
   */
  function bindCartToggle() {
    const toggleButtons = document.querySelectorAll('[data-cart-toggle]');

    toggleButtons.forEach(function (button) {
      button.addEventListener('click', function (event) {
        event.preventDefault();
        toggleMiniCart();
      });
    });

    // Fecha o mini-carrinho ao clicar em um botão com data-cart-close.
    const closeButtons = document.querySelectorAll('[data-cart-close]');
    closeButtons.forEach(function (button) {
      button.addEventListener('click', function (event) {
        event.preventDefault();
        toggleMiniCart(false);
      });
    });

    // Fecha o mini-carrinho ao clicar fora dele.
    document.addEventListener('click', function (event) {
      const miniCart = document.querySelector('[data-mini-cart]');
      if (!miniCart) {
        return;
      }

      const target = event.target;
      const isInsideCart = miniCart.contains(target);
      const isToggleButton = Array.from(toggleButtons).some(function (button) {
        return button === target || button.contains(target);
      });

      if (!isInsideCart && !isToggleButton && miniCart.classList.contains('is-open')) {
        toggleMiniCart(false);
      }
    });
  }

  // --------------------------------------------------
  // Exposição da API no escopo global
  // --------------------------------------------------
  const EVAShoesCart = {
    init: init,
    addItem: addItem,
    removeItem: removeItem,
    updateQuantity: updateQuantity,
    clearCart: clearCart,
    getCart: getItems,
    getSubtotal: getSubtotal,
    getShipping: getShipping,
    getTotal: getTotal,
    getItemCount: getItemCount,
    toggleMiniCart: toggleMiniCart,
    renderMiniCart: renderMiniCart
  };

  window.EVAShoesCart = EVAShoesCart;

  // Inicializa automaticamente quando o DOM estiver pronto.
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();