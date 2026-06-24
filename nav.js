'use strict';

(function () {
  document.addEventListener('DOMContentLoaded', function () {
    const header = document.querySelector('.header');
    const navToggle = document.querySelector('.nav-toggle');
    const navMenu = document.querySelector('.nav-menu');
    const navLinks = document.querySelectorAll('.nav-menu a');
    const dropdownToggles = document.querySelectorAll('.dropdown-toggle');

    // Cria o overlay dinamicamente se ele ainda não existir no HTML
    let overlay = document.querySelector('.nav-overlay');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.className = 'nav-overlay';
      overlay.style.position = 'fixed';
      overlay.style.inset = '0';
      overlay.style.backgroundColor = 'rgba(0, 0, 0, 0.5)';
      overlay.style.zIndex = '998';
      overlay.style.opacity = '0';
      overlay.style.visibility = 'hidden';
      overlay.style.transition = 'opacity 0.3s ease, visibility 0.3s ease';
      document.body.appendChild(overlay);
    }

    /**
     * Abre ou fecha o menu mobile.
     * @param {boolean} [forceClose] - Se true, força o fechamento do menu.
     */
    function toggleMenu(forceClose) {
      const isOpen = navMenu ? navMenu.classList.contains('is-open') : false;
      const shouldOpen = forceClose === true ? false : !isOpen;

      if (navMenu) {
        navMenu.classList.toggle('is-open', shouldOpen);
      }

      if (navToggle) {
        navToggle.classList.toggle('is-active', shouldOpen);
        navToggle.setAttribute('aria-expanded', String(shouldOpen));
      }

      document.body.classList.toggle('menu-open', shouldOpen);

      if (overlay) {
        overlay.style.opacity = shouldOpen ? '1' : '0';
        overlay.style.visibility = shouldOpen ? 'visible' : 'hidden';
      }
    }

    // 1. Menu mobile toggle (hamburguer) com animação
    if (navToggle) {
      navToggle.addEventListener('click', function (e) {
        e.preventDefault();
        toggleMenu();
      });
    }

    // 3. Fecha o menu ao clicar em qualquer link do menu mobile
    navLinks.forEach(function (link) {
      link.addEventListener('click', function () {
        if (window.innerWidth < 1024) {
          toggleMenu(true);
        }
      });
    });

    // 3. Fecha o menu ao clicar no overlay
    if (overlay) {
      overlay.addEventListener('click', function () {
        toggleMenu(true);
      });
    }

    // Fecha o menu automaticamente ao redimensionar para desktop
    window.addEventListener('resize', function () {
      if (window.innerWidth >= 1024) {
        toggleMenu(true);
      }
    });

    // 4. Adiciona sombra no header ao rolar a página
    function handleScroll() {
      if (header) {
        header.classList.toggle('is-scrolled', window.scrollY > 10);
      }
    }
    window.addEventListener('scroll', handleScroll);
    handleScroll(); // Verifica o estado inicial

    // 5. Detecta e destaca o link ativo baseado na URL atual
    function setActiveLink() {
      const currentPath = window.location.pathname;
      const currentHash = window.location.hash;

      navLinks.forEach(function (link) {
        const href = link.getAttribute('href') || '';
        const linkPath = link.pathname;
        const linkHash = link.hash;

        link.classList.remove('is-active');

        if (href.startsWith('#') && currentHash === linkHash) {
          link.classList.add('is-active');
        } else if (
          linkPath &&
          currentPath.includes(linkPath) &&
          !href.startsWith('#')
        ) {
          link.classList.add('is-active');
        }
      });
    }
    setActiveLink();

    // 6. Smooth scroll para âncoras internas
    document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
      anchor.addEventListener('click', function (e) {
        const targetId = this.getAttribute('href');
        if (!targetId || targetId === '#') return;

        const target = document.querySelector(targetId);
        if (target) {
          e.preventDefault();
          target.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
          });

          if (history.pushState) {
            history.pushState(null, null, targetId);
          }

          setActiveLink();
        }
      });
    });

    // 7. Dropdown menu (abre/fecha ao clicar)
    dropdownToggles.forEach(function (toggle) {
      toggle.addEventListener('click', function (e) {
        e.preventDefault();

        const dropdown = this.closest('.dropdown');
        if (!dropdown) return;

        const isOpen = dropdown.classList.contains('is-open');

        // Fecha outros dropdowns abertos
        document.querySelectorAll('.dropdown.is-open').forEach(function (openDropdown) {
          openDropdown.classList.remove('is-open');
        });

        dropdown.classList.toggle('is-open', !isOpen);
        this.setAttribute('aria-expanded', String(!isOpen));
      });
    });

    // Fecha dropdowns ao clicar fora deles
    document.addEventListener('click', function (e) {
      if (!e.target.closest('.dropdown')) {
        document.querySelectorAll('.dropdown.is-open').forEach(function (dropdown) {
          dropdown.classList.remove('is-open');
          const toggle = dropdown.querySelector('.dropdown-toggle');
          if (toggle) toggle.setAttribute('aria-expanded', 'false');
        });
      }
    });

    // Fecha menu e dropdowns ao pressionar a tecla Esc
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        toggleMenu(true);
        document.querySelectorAll('.dropdown.is-open').forEach(function (dropdown) {
          dropdown.classList.remove('is-open');
          const toggle = dropdown.querySelector('.dropdown-toggle');
          if (toggle) toggle.setAttribute('aria-expanded', 'false');
        });
      }
    });
  });
})();