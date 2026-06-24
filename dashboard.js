/**
 * dashboard.js
 * JavaScript para o Dashboard Administrativo da Eva Shoes NS.
 * Modo estrito, Vanilla JS, sem dependências externas.
 * Comentários em português.
 */

'use strict';

/* Aguarda o carregamento completo do DOM antes de iniciar */
document.addEventListener('DOMContentLoaded', function () {

    /* ============================================================
       1. SELETORES DE ELEMENTOS DO DOM
       ============================================================ */
    const sidebar         = document.getElementById('sidebar');
    const sidebarToggle   = document.getElementById('sidebarToggle');

    const notificationsBtn     = document.getElementById('notificationsBtn');
    const notificationsDropdown = document.getElementById('notificationsDropdown');
    const notificationsBadge   = document.getElementById('notificationsBadge');

    const currentDateTime = document.getElementById('currentDateTime');
    const refreshBtn      = document.getElementById('refreshBtn');

    const filterButtons   = document.querySelectorAll('.filter-btn');
    const ordersTableBody = document.querySelector('#ordersTable tbody');

    const orderModal      = document.getElementById('orderModal');
    const modalOverlay    = document.getElementById('modalOverlay');
    const closeModal      = document.getElementById('closeModal');

    const kpiCards        = document.querySelectorAll('.kpi-card');

    /* Elementos internos do modal de detalhes do pedido */
    const modalOrderId      = document.getElementById('modalOrderId');
    const modalCustomer     = document.getElementById('modalCustomer');
    const modalDate         = document.getElementById('modalDate');
    const modalStatus       = document.getElementById('modalStatus');
    const modalTotal        = document.getElementById('modalTotal');
    const modalAddress      = document.getElementById('modalAddress');
    const modalItems        = document.getElementById('modalItems');

    /* KPIs de resumo */
    const kpiVendas        = document.getElementById('kpiVendas');
    const kpiPedidos       = document.getElementById('kpiPedidos');
    const kpiClientes      = document.getElementById('kpiClientes');
    const kpiConversao     = document.getElementById('kpiConversao');

    /* ============================================================
       2. DADOS SIMULADOS
       ============================================================ */
    const notificacoes = [
        { titulo: 'Novo pedido', mensagem: 'Pedido #1050 recebido agora.', tempo: '1 min atrás' },
        { titulo: 'Pagamento confirmado', mensagem: 'Pedido #1048 pago com sucesso.', tempo: '15 min atrás' },
        { titulo: 'Estoque baixo', mensagem: 'Tênis Eva Run 41 está acabando.', tempo: '1 h atrás' }
    ];

    const pedidos = [
        { id: 1050, cliente: 'Ana Souza',     data: '2024-05-20', valor: 349.90, status: 'processando', endereco: 'Rua das Flores, 123 - São Paulo, SP', itens: ['Tênis Eva Run - 38', 'Meia esportiva'] },
        { id: 1049, cliente: 'Bruno Lima',    data: '2024-05-19', valor: 289.50, status: 'enviado',     endereco: 'Av. Brasil, 456 - Rio de Janeiro, RJ', itens: ['Tênis Eva Lite - 42'] },
        { id: 1048, cliente: 'Carla Mendes',  data: '2024-05-18', valor: 599.00, status: 'entregue',    endereco: 'Rua XV de Novembro, 78 - Curitiba, PR', itens: ['Tênis Eva Pro - 37', 'Tênis Eva Pro - 39'] },
        { id: 1047, cliente: 'Daniela Rocha', data: '2024-05-17', valor: 199.90, status: 'entregue',    endereco: 'Rua Beira Mar, 12 - Fortaleza, CE', itens: ['Chinelo Eva Confort - 36'] },
        { id: 1046, cliente: 'Eduardo Pires', data: '2024-05-16', valor: 459.80, status: 'processando', endereco: 'Av. Paulista, 1000 - São Paulo, SP', itens: ['Tênis Eva Run - 41', 'Boné Eva'] },
        { id: 1045, cliente: 'Fernanda Dias', data: '2024-05-15', valor: 320.00, status: 'enviado',     endereco: 'Rua do Sol, 55 - Belo Horizonte, MG', itens: ['Tênis Eva Lite - 40'] },
        { id: 1044, cliente: 'Gabriel Alves', data: '2024-05-14', valor: 159.90, status: 'entregue',    endereco: 'Rua Central, 88 - Porto Alegre, RS', itens: ['Meia kit 3 pares'] }
    ];

    let filtroAtual = 'todos';

    /* ============================================================
       3. SIDEBAR TOGGLE EM MOBILE
       ============================================================ */
    if (sidebarToggle && sidebar) {
        sidebarToggle.addEventListener('click', function () {
            sidebar.classList.toggle('open');
        });
    }

    /* ============================================================
       4. NOTIFICAÇÕES
       ============================================================ */
    function renderizarNotificacoes() {
        if (!notificationsDropdown) return;

        notificationsDropdown.innerHTML = '';

        notificacoes.forEach(function (notificacao) {
            const item = document.createElement('div');
            item.className = 'notification-item';
            item.innerHTML =
                '<strong>' + notificacao.titulo + '</strong>' +
                '<p>' + notificacao.mensagem + '</p>' +
                '<span class="notification-time">' + notificacao.tempo + '</span>';
            notificationsDropdown.appendChild(item);
        });
    }

    if (notificationsBtn && notificationsDropdown) {
        renderizarNotificacoes();

        notificationsBtn.addEventListener('click', function (evento) {
            evento.stopPropagation();
            notificationsDropdown.classList.toggle('active');

            /* Remove o badge de contagem ao abrir */
            if (notificationsBadge) {
                notificationsBadge.style.display = 'none';
            }
        });

        /* Fecha o dropdown ao clicar fora dele */
        document.addEventListener('click', function (evento) {
            if (!notificationsDropdown.contains(evento.target) && !notificationsBtn.contains(evento.target)) {
                notificationsDropdown.classList.remove('active');
            }
        });
    }

    /* ============================================================
       5. DATA E HORA ATUAL NO HEADER
       ============================================================ */
    function atualizarDataHora() {
        if (!currentDateTime) return;

        const agora = new Date();
        currentDateTime.textContent = agora.toLocaleString('pt-BR', {
            dateStyle: 'medium',
            timeStyle: 'short'
        });
    }

    atualizarDataHora();
    setInterval(atualizarDataHora, 60000); // Atualiza a cada minuto

    /* ============================================================
       6. FILTRO DE PEDIDOS POR STATUS
       ============================================================ */
    function renderizarPedidos(status) {
        if (!ordersTableBody) return;

        ordersTableBody.innerHTML = '';

        const pedidosFiltrados = pedidos.filter(function (pedido) {
            return status === 'todos' || pedido.status === status;
        });

        if (pedidosFiltrados.length === 0) {
            const linhaVazia = document.createElement('tr');
            linhaVazia.innerHTML = '<td colspan="5" class="text-center">Nenhum pedido encontrado.</td>';
            ordersTableBody.appendChild(linhaVazia);
            return;
        }

        pedidosFiltrados.forEach(function (pedido) {
            const linha = document.createElement('tr');
            linha.className = 'order-row';
            linha.setAttribute('data-id', pedido.id);

            linha.innerHTML =
                '<td>#' + pedido.id + '</td>' +
                '<td>' + pedido.cliente + '</td>' +
                '<td>' + formatarData(pedido.data) + '</td>' +
                '<td>' + formatarMoeda(pedido.valor) + '</td>' +
                '<td><span class="status-badge status-' + pedido.status + '">' + capitalizar(pedido.status) + '</span></td>';

            /* Abre modal ao clicar na linha */
            linha.addEventListener('click', function () {
                abrirModal(pedido.id);
            });

            ordersTableBody.appendChild(linha);
        });
    }

    filterButtons.forEach(function (botao) {
        botao.addEventListener('click', function () {
            filterButtons.forEach(function (btn) {
                btn.classList.remove('active');
            });
            botao.classList.add('active');

            filtroAtual = botao.getAttribute('data-status');
            renderizarPedidos(filtroAtual);
        });
    });

    /* Renderiza todos os pedidos ao iniciar */
    renderizarPedidos(filtroAtual);

    /* ============================================================
       7. MODAL DE DETALHES DO PEDIDO
       ============================================================ */
    function abrirModal(idPedido) {
        const pedido = pedidos.find(function (p) {
            return p.id === idPedido;
        });

        if (!pedido || !orderModal) return;

        if (modalOrderId)  modalOrderId.textContent  = '#' + pedido.id;
        if (modalCustomer) modalCustomer.textContent = pedido.cliente;
        if (modalDate)     modalDate.textContent     = formatarData(pedido.data);
        if (modalStatus) {
            modalStatus.textContent = capitalizar(pedido.status);
            modalStatus.className = 'status-badge status-' + pedido.status;
        }
        if (modalTotal)    modalTotal.textContent    = formatarMoeda(pedido.valor);
        if (modalAddress)  modalAddress.textContent  = pedido.endereco;

        if (modalItems) {
            modalItems.innerHTML = pedido.itens.map(function (item) {
                return '<li>' + item + '</li>';
            }).join('');
        }

        orderModal.classList.add('active');
        if (modalOverlay) modalOverlay.classList.add('active');
    }

    function fecharModal() {
        if (orderModal) orderModal.classList.remove('active');
        if (modalOverlay) modalOverlay.classList.remove('active');
    }

    if (closeModal) {
        closeModal.addEventListener('click', fecharModal);
    }

    if (modalOverlay) {
        modalOverlay.addEventListener('click', fecharModal);
    }

    /* Fecha modal ao pressionar ESC */
    document.addEventListener('keydown', function (evento) {
        if (evento.key === 'Escape') {
            fecharModal();
        }
    });

    /* ============================================================
       8. TOOLTIPS NOS CARDS DE KPI
       ============================================================ */
    const tooltip = document.createElement('div');
    tooltip.className = 'custom-tooltip';
    tooltip.style.position = 'absolute';
    tooltip.style.pointerEvents = 'none';
    tooltip.style.opacity = '0';
    tooltip.style.transition = 'opacity 0.2s ease';
    document.body.appendChild(tooltip);

    kpiCards.forEach(function (card) {
        const texto = card.getAttribute('data-tooltip');
        if (!texto) return;

        card.addEventListener('mouseenter', function () {
            tooltip.textContent = texto;
            tooltip.style.opacity = '1';
        });

        card.addEventListener('mousemove', function (evento) {
            tooltip.style.left = (evento.pageX + 12) + 'px';
            tooltip.style.top  = (evento.pageY + 12) + 'px';
        });

        card.addEventListener('mouseleave', function () {
            tooltip.style.opacity = '0';
        });
    });

    /* ============================================================
       9. REFRESH SIMULATION DOS DADOS
       ============================================================ */
    function simularRefresh() {
        if (!refreshBtn) return;

        refreshBtn.classList.add('spinning');
        refreshBtn.disabled = true;

        setTimeout(function () {
            /* Atualiza os indicadores com valores simulados */
            atualizarKPIs();

            /* Re-renderiza a lista de pedidos */
            renderizarPedidos(filtroAtual);

            refreshBtn.classList.remove('spinning');
            refreshBtn.disabled = false;

            mostrarToast('Dados atualizados com sucesso');
        }, 1500);
    }

    if (refreshBtn) {
        refreshBtn.addEventListener('click', simularRefresh);
    }

    function atualizarKPIs() {
        if (kpiVendas) {
            kpiVendas.textContent = formatarMoeda(aleatorioEntre(12000, 25000));
        }
        if (kpiPedidos) {
            kpiPedidos.textContent = aleatorioInteiro(120, 350);
        }
        if (kpiClientes) {
            kpiClientes.textContent = aleatorioInteiro(15, 80);
        }
        if (kpiConversao) {
            kpiConversao.textContent = aleatorioInteiro(20, 45) + '%';
        }
    }

    /* ============================================================
       UTILITÁRIOS
       ============================================================ */
    function formatarMoeda(valor) {
        return 'R$ ' + valor.toFixed(2).replace('.', ',');
    }

    function formatarData(dataString) {
        const partes = dataString.split('-');
        return partes[2] + '/' + partes[1] + '/' + partes[0];
    }

    function capitalizar(texto) {
        if (!texto) return '';
        return texto.charAt(0).toUpperCase() + texto.slice(1);
    }

    function aleatorioEntre(min, max) {
        return Math.random() * (max - min) + min;
    }

    function aleatorioInteiro(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    }

    function mostrarToast(mensagem) {
        const toast = document.createElement('div');
        toast.className = 'toast-message';
        toast.textContent = mensagem;
        toast.style.position = 'fixed';
        toast.style.bottom = '20px';
        toast.style.right = '20px';
        toast.style.padding = '12px 20px';
        toast.style.backgroundColor = '#28a745';
        toast.style.color = '#fff';
        toast.style.borderRadius = '6px';
        toast.style.boxShadow = '0 4px 12px rgba(0,0,0,0.2)';
        toast.style.zIndex = '10000';
        toast.style.transition = 'opacity 0.5s ease';
        document.body.appendChild(toast);

        setTimeout(function () {
            toast.style.opacity = '0';
            setTimeout(function () {
                toast.remove();
            }, 500);
        }, 3000);
    }
});