/**
 * main.js - Eva Shoes NS
 * JavaScript vanilla completo para o site.
 * Modo estrito ativado. Sem dependências externas.
 */

'use strict';

(function () {
    // =========================================================
    // UTILITÁRIOS
    // =========================================================

    /**
     * Seleciona um único elemento.
     * @param {string} selector - Seletor CSS.
     * @param {Element|null} context - Contexto de busca (padrão: document).
     * @returns {Element|null}
     */
    function $(selector, context) {
        return (context || document).querySelector(selector);
    }

    /**
     * Seleciona todos os elementos correspondentes.
     * @param {string} selector - Seletor CSS.
     * @param {Element|null} context - Contexto de busca (padrão: document).
     * @returns {NodeList}
     */
    function $$(selector, context) {
        return (context || document).querySelectorAll(selector);
    }

    /**
     * Sanitiza texto para evitar XSS simples ao inserir HTML dinâmico.
     * @param {string} text
     * @returns {string}
     */
    function escapeHtml(text) {
        if (typeof text !== 'string') return '';
        const map = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        };
        return text.replace(/[&<>"']/g, function (m) { return map[m]; });
    }

    /**
     * Lê parâmetro da URL (query string).
     * @param {string} name
     * @returns {string|null}
     */
    function getUrlParam(name) {
        const params = new URLSearchParams(window.location.search);
        return params.get(name);
    }

    // =========================================================
    // 1. MENU MOBILE
    // =========================================================

    function initMobileMenu() {
        const menuToggle = $('.menu-toggle');
        const nav = $('.nav');
        const overlay = $('.overlay');

        if (!menuToggle || !nav) return;

        function toggleMenu() {
            nav.classList.toggle('active');
            if (overlay) overlay.classList.toggle('active');
            document.body.classList.toggle('menu-open');
        }

        function closeMenu() {
            nav.classList.remove('active');
            if (overlay) overlay.classList.remove('active');
            document.body.classList.remove('menu-open');
        }

        menuToggle.addEventListener('click', toggleMenu);

        // Fecha ao clicar em links do menu
        $$('.nav-link').forEach(function (link) {
            link.addEventListener('click', closeMenu);
        });

        // Fecha ao clicar no overlay
        if (overlay) {
            overlay.addEventListener('click', closeMenu);
        }
    }

    // =========================================================
    // 2. ANIMAÇÃO DE SCROLL (IntersectionObserver)
    // =========================================================

    function initScrollReveal() {
        const revealElements = $$('.reveal');
        if (!revealElements.length) return;

        const observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add('active');
                    // Para animar apenas uma vez, desconecta o elemento observado
                    observer.unobserve(entry.target);
                }
            });
        }, {
            root: null,
            threshold: 0.15,
            rootMargin: '0px 0px -50px 0px'
        });

        revealElements.forEach(function (el) {
            observer.observe(el);
        });
    }

    // =========================================================
    // 3. SOMBRA DO HEADER AO ROLAR
    // =========================================================

    function initHeaderShadow() {
        const header = $('.header');
        if (!header) return;

        function updateShadow() {
            if (window.scrollY > 50) {
                header.classList.add('scrolled');
            } else {
                header.classList.remove('scrolled');
            }
        }

        window.addEventListener('scroll', updateShadow, { passive: true });
        updateShadow(); // Verifica estado inicial
    }

    // =========================================================
    // 4. FORMULÁRIO DE CONTATO
    // =========================================================

    function initContactForm() {
        const form = $('#contact-form');
        if (!form) return;

        const feedback = $('.form-feedback');

        form.addEventListener('submit', function (event) {
            event.preventDefault();

            // Limpa feedback anterior
            if (feedback) {
                feedback.textContent = '';
                feedback.classList.remove('success', 'error');
            }

            // Coleta e limpa valores
            const name = form.querySelector('[name="nome"]')?.value.trim() || '';
            const email = form.querySelector('[name="email"]')?.value.trim() || '';
            const subject = form.querySelector('[name="assunto"]')?.value.trim() || '';
            const message = form.querySelector('[name="mensagem"]')?.value.trim() || '';

            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            let errorMessage = '';

            if (!name) {
                errorMessage = 'Por favor, informe seu nome.';
            } else if (!email || !emailRegex.test(email)) {
                errorMessage = 'Por favor, informe um e-mail válido.';
            } else if (!subject) {
                errorMessage = 'Por favor, informe o assunto.';
            } else if (!message || message.length < 10) {
                errorMessage = 'A mensagem deve ter pelo menos 10 caracteres.';
            }

            if (errorMessage) {
                showFeedback(errorMessage, 'error');
                return;
            }

            // Simula envio bem-sucedido
            showFeedback('Mensagem enviada com sucesso! Em breve entraremos em contato.', 'success');
            form.reset();
        });

        function showFeedback(message, type) {
            if (!feedback) {
                alert(message);
                return;
            }
            feedback.textContent = message;
            feedback.classList.remove('success', 'error');
            feedback.classList.add(type);
        }
    }

    // =========================================================
    // 5. BOTÕES "ADICIONAR AO CARRINHO"
    // =========================================================

    function initCartButtons() {
        $$('.btn-add-cart').forEach(function (button) {
            button.addEventListener('click', function () {
                const originalText = button.innerHTML;

                // Evita cliques repetidos durante o feedback
                if (button.disabled) return;

                button.disabled = true;
                button.innerHTML = '<span class="icon-check">✓</span> Adicionado';
                button.classList.add('added');

                setTimeout(function () {
                    button.innerHTML = originalText;
                    button.classList.remove('added');
                    button.disabled = false;
                }, 1500);
            });
        });
    }

    // =========================================================
    // 6. BOTÕES DE FAVORITOS
    // =========================================================

    function initFavoriteButtons() {
        $$('.btn-favorite').forEach(function (button) {
            button.addEventListener('click', function () {
                const icon = button.querySelector('.fa-heart');
                if (!icon) return;

                // Toggle entre coração vazio e preenchido
                if (icon.classList.contains('fa-regular')) {
                    icon.classList.remove('fa-regular');
                    icon.classList.add('fa-solid');
                    button.classList.add('active');
                    button.setAttribute('aria-label', 'Remover dos favoritos');
                } else {
                    icon.classList.remove('fa-solid');
                    icon.classList.add('fa-regular');
                    button.classList.remove('active');
                    button.setAttribute('aria-label', 'Adicionar aos favoritos');
                }
            });
        });
    }

    // =========================================================
    // 7. SMOOTH SCROLL PARA LINKS INTERNOS
    // =========================================================

    function initSmoothScroll() {
        $$('a[href^="#"]').forEach(function (link) {
            link.addEventListener('click', function (event) {
                const href = link.getAttribute('href');
                if (!href || href === '#' || href.length < 2) return;

                const target = document.querySelector(href);
                if (!target) return;

                event.preventDefault();
                const headerOffset = $('.header')?.offsetHeight || 0;
                const targetPosition = target.getBoundingClientRect().top + window.pageYOffset - headerOffset;

                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            });
        });
    }

    // =========================================================
    // 8. PRODUTOS: FETCH COM FALLBACK ESTÁTICO
    // =========================================================

    /**
     * Dados de produtos padrão (fallback inline).
     * Renderizados caso o products.json não esteja disponível.
     */
    const fallbackProducts = [
        {
            id: 1,
            name: 'Tênis Casual Eva',
            category: 'casual',
            price: 199.90,
            oldPrice: 249.90,
            image: 'assets/images/produto-1.jpg',
            badge: 'Novo'
        },
        {
            id: 2,
            name: 'Scarpin Elegance',
            category: 'social',
            price: 259.90,
            oldPrice: null,
            image: 'assets/images/produto-2.jpg',
            badge: ''
        },
        {
            id: 3,
            name: 'Sapatilha Confort',
            category: 'casual',
            price: 149.90,
            oldPrice: 179.90,
            image: 'assets/images/produto-3.jpg',
            badge: 'Promoção'
        },
        {
            id: 4,
            name: 'Bota Coturno NS',
            category: 'botas',
            price: 329.90,
            oldPrice: null,
            image: 'assets/images/produto-4.jpg',
            badge: ''
        },
        {
            id: 5,
            name: 'Sandália Verão',
            category: 'sandalias',
            price: 119.90,
            oldPrice: 149.90,
            image: 'assets/images/produto-5.jpg',
            badge: ''
        },
        {
            id: 6,
            name: 'Mocassim Classic',
            category: 'social',
            price: 229.90,
            oldPrice: null,
            image: 'assets/images/produto-6.jpg',
            badge: 'Novo'
        }
    ];

    /**
     * Cria o HTML de um card de produto.
     * @param {Object} product
     * @returns {string}
     */
    function createProductCard(product) {
        const price = product.price.toFixed(2).replace('.', ',');
        const oldPrice = product.oldPrice
            ? '<span class="old-price">R$ ' + product.oldPrice.toFixed(2).replace('.', ',') + '</span>'
            : '';
        const badge = product.badge
            ? '<span class="product-badge">' + escapeHtml(product.badge) + '</span>'
            : '';

        return (
            '<article class="product-card" data-category="' + escapeHtml(product.category) + '">\n' +
            '  <div class="product-image">\n' +
            '    ' + badge + '\n' +
            '    <img src="' + escapeHtml(product.image) + '" alt="' + escapeHtml(product.name) + '" loading="lazy">\n' +
            '    <button class="btn-favorite" aria-label="Adicionar aos favoritos" type="button">\n' +
            '      <i class="fa-regular fa-heart"></i>\n' +
            '    </button>\n' +
            '  </div>\n' +
            '  <div class="product-info">\n' +
            '    <h3 class="product-name">' + escapeHtml(product.name) + '</h3>\n' +
            '    <p class="product-category">' + escapeHtml(product.category) + '</p>\n' +
            '    <div class="product-price">\n' +
            '      <span class="current-price">R$ ' + price + '</span>\n' +
            '      ' + oldPrice + '\n' +
            '    </div>\n' +
            '    <button class="btn btn-add-cart" type="button">\n' +
            '      Adicionar ao carrinho\n' +
            '    </button>\n' +
            '  </div>\n' +
            '</article>'
        );
    }

    /**
     * Renderiza a lista de produtos no container.
     * @param {Array} products
     */
    function renderProducts(products) {
        const container = $('.products-grid') || $('#products-container');
        if (!container) return;

        // Filtra por categoria da URL, se houver
        const category = getUrlParam('categoria');
        const filtered = category
            ? products.filter(function (p) {
                return p.category.toLowerCase() === category.toLowerCase();
            })
            : products;

        if (!filtered.length) {
            container.innerHTML = '<p class="no-products">Nenhum produto encontrado para esta categoria.</p>';
            return;
        }

        container.innerHTML = filtered.map(createProductCard).join('');

        // Re-inicializa interações dos produtos recém-renderizados
        initCartButtons();
        initFavoriteButtons();
    }

    function initProducts() {
        fetch('assets/js/products.json')
            .then(function (response) {
                if (!response.ok) {
                    throw new Error('Falha ao carregar products.json');
                }
                return response.json();
            })
            .then(function (data) {
                const products = Array.isArray(data) ? data : data.products || [];
                renderProducts(products);
            })
            .catch(function (error) {
                console.warn('Usando fallback estático de produtos:', error.message);
                renderProducts(fallbackProducts);
            });
    }

    // =========================================================
    // INICIALIZAÇÃO
    // =========================================================

    function init() {
        initMobileMenu();
        initScrollReveal();
        initHeaderShadow();
        initContactForm();
        initCartButtons();
        initFavoriteButtons();
        initSmoothScroll();
        initProducts();
    }

    document.addEventListener('DOMContentLoaded', init);
})();