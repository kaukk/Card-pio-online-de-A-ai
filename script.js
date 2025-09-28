document.addEventListener('DOMContentLoaded', () => {

    // --- HORÁRIO DE FUNCIONAMENTO (EDITÁVEL) ---
    // 0 = Domingo, 1 = Segunda, ..., 6 = Sábado
    // null = Fechado o dia todo
    const operatingHours = {
        0: { open: '14:00', close: '22:00' }, // Domingo
        1: null,                             // Segunda (Fechado)
        2: { open: '14:00', close: '22:00' }, // Terça
        3: { open: '14:00', close: '22:00' }, // Quarta
        4: { open: '14:00', close: '22:00' }, // Quinta
        5: { open: '14:00', close: '22:00' }, // Sexta
        6: { open: '14:00', close: '22:00' }  // Sábado
    };

    // --- VARIÁVEIS GLOBAIS ---
    let carrinho = [];
    let orderType = 'Retirada';
    let currentProduct = {};

    // --- SELETORES DE ELEMENTOS (DOM) ---
    const modal = document.getElementById('product-modal');
    const cartSidebar = document.getElementById('cart-sidebar');
    const cartIcon = document.getElementById('cart-icon');
    const closeCartBtn = document.getElementById('close-cart-btn');
    const deliveryAddressForm = document.getElementById('delivery-address-form');
    const cartItemsContainer = document.getElementById('cart-items');
    const categoryButtons = document.querySelectorAll('.category-btn');
    const orderTypeButtons = document.querySelectorAll('.order-type-btn');

    // --- FUNÇÕES ---

    function checkStoreStatus() {
        const now = new Date();
        const dayOfWeek = now.getDay();
        const currentTime = now.toTimeString().slice(0, 5);

        const statusElement = document.querySelector('.status');
        const statusTextElement = document.getElementById('status-text');
        const addButtons = document.querySelectorAll('.add-btn');
        const closedBanner = document.getElementById('store-closed-banner');

        const todayHours = operatingHours[dayOfWeek];
        let isOpen = false;

        if (todayHours) {
            if (currentTime >= todayHours.open && currentTime < todayHours.close) {
                isOpen = true;
            }
        }

        if (isOpen) {
            statusTextElement.textContent = 'Aberto';
            statusElement.classList.add('open');
            statusElement.classList.remove('closed');
            closedBanner.style.display = 'none';
            addButtons.forEach(button => button.disabled = false);
        } else {
            statusTextElement.textContent = 'Fechado';
            statusElement.classList.add('closed');
            statusElement.classList.remove('open');
            closedBanner.style.display = 'block';
            addButtons.forEach(button => button.disabled = true);
        }
    }

    function updateTotalPrice() {
        let total = currentProduct.basePrice || 0;
        if (currentProduct.hasOptions) {
            modal.querySelectorAll('#modal-options input:checked').forEach(option => total += parseFloat(option.value));
        }
        document.getElementById('modal-total-price').textContent = total.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    }

    function updateCartDisplay() {
        cartItemsContainer.innerHTML = '';
        if (carrinho.length === 0) {
            cartItemsContainer.innerHTML = '<p class="cart-empty-message">Seu carrinho está vazio.</p>';
            document.getElementById('finalize-order-btn').disabled = true;
        } else {
            carrinho.forEach((item, index) => {
                const itemElement = document.createElement('div');
                itemElement.classList.add('cart-item');
                let optionsText = item.options.length > 0 ? `<div class="cart-item-options">${item.options.join(', ')}</div>` : '';
                itemElement.innerHTML = `<div class="cart-item-header"><div class="cart-item-info"><span>${item.name}</span></div><div class="cart-item-price-and-delete"><span>${item.price.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span><button class="cart-item-delete-btn" data-index="${index}"><i class="fas fa-trash-alt"></i></button></div></div>${optionsText}`;
                cartItemsContainer.appendChild(itemElement);
            });
            document.getElementById('finalize-order-btn').disabled = false;
        }
        const totalPrice = carrinho.reduce((sum, item) => sum + item.price, 0);
        document.getElementById('cart-total-price').textContent = totalPrice.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
        const cartBadge = document.getElementById('cart-badge');
        cartBadge.textContent = carrinho.length;
        cartBadge.style.display = carrinho.length > 0 ? 'flex' : 'none';
    }
    
    function removeItemFromCart(index) {
        carrinho.splice(index, 1);
        updateCartDisplay();
    }

    // --- FUNÇÕES GLOBAIS (PARA O HTML ONCLICK) ---
    // Funções que são chamadas diretamente do HTML precisam estar no escopo global (window)
    window.openModal = function(productName, price, hasOptions = true) {
        currentProduct = { name: productName, basePrice: price, hasOptions: hasOptions };
        document.getElementById('modal-product-name').textContent = productName;
        document.getElementById('modal-options').style.display = hasOptions ? 'block' : 'none';
        if (hasOptions) {
             modal.querySelectorAll('input[type="radio"], input[type="checkbox"]').forEach(input => {
                if (input.type === 'radio' && input.value === "0") input.checked = true;
                else if (input.type === 'checkbox') input.checked = false;
            });
        }
        updateTotalPrice();
        modal.style.display = 'flex';
    }

    window.closeModal = function() {
        modal.style.display = 'none';
    }

    window.addToCart = function() {
        const totalText = document.getElementById('modal-total-price').textContent;
        const finalPrice = parseFloat(totalText.replace('R$', '').replace('.', '').replace(',', '.').trim());
        const item = { name: currentProduct.name, price: finalPrice, options: [] };
        if (currentProduct.hasOptions) {
             modal.querySelectorAll('#modal-options input:checked').forEach(option => item.options.push(option.dataset.text));
        }
        carrinho.push(item);
        updateCartDisplay();
        closeModal();
        cartSidebar.classList.add('open');
    }

    // --- EVENT LISTENERS (OUVINTES DE EVENTOS) ---

    categoryButtons.forEach(button => {
        button.addEventListener('click', () => {
            document.querySelectorAll('.category-btn').forEach(btn => btn.classList.remove('active'));
            document.querySelectorAll('.menu-category').forEach(cat => cat.classList.remove('active'));
            button.classList.add('active');
            document.getElementById(button.dataset.category).classList.add('active');
        });
    });

    orderTypeButtons.forEach(button => {
        button.addEventListener('click', () => {
            orderTypeButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');
            orderType = button.dataset.type;
            deliveryAddressForm.style.display = (orderType === 'Delivery') ? 'block' : 'none';
        });
    });

    modal.querySelector('.modal-content').addEventListener('change', updateTotalPrice);

    cartIcon.addEventListener('click', () => cartSidebar.classList.add('open'));
    closeCartBtn.addEventListener('click', () => cartSidebar.classList.remove('open'));

    cartItemsContainer.addEventListener('click', (event) => {
        const deleteButton = event.target.closest('.cart-item-delete-btn');
        if (deleteButton) {
            const itemIndex = parseInt(deleteButton.dataset.index, 10);
            removeItemFromCart(itemIndex);
        }
    });

    document.getElementById('finalize-order-btn').addEventListener('click', () => {
        const customerName = document.getElementById('customer-name').value.trim();
        if (!customerName) {
            alert("Por favor, preencha o seu nome.");
            return;
        }
        let address = {};
        if (orderType === 'Delivery') {
            address = {
                street: document.getElementById('address-street').value.trim(),
                number: document.getElementById('address-number').value.trim(),
                neighborhood: document.getElementById('address-neighborhood').value.trim(),
                reference: document.getElementById('address-reference').value.trim()
            };
            if (!address.street || !address.number || !address.neighborhood) {
                alert("Para delivery, por favor, preencha a Rua, Número e Bairro.");
                return;
            }
        }
        
        const paymentMethod = document.querySelector('input[name="payment"]:checked').value;
        const seuNumeroWhatsApp = '5531993318614';
        let mensagem = `*-- NOVO PEDIDO --*\n\n`;
        mensagem += `*Cliente:* ${customerName}\n`;
        mensagem += `*Tipo de Pedido:* ${orderType}\n`;
        mensagem += `*Forma de Pagamento:* ${paymentMethod}\n\n`;

        if (orderType === 'Delivery') {
            mensagem += `*Endereço de Entrega:*\n`;
            mensagem += `  - Rua: ${address.street}, Nº ${address.number}\n`;
            mensagem += `  - Bairro: ${address.neighborhood}\n`;
            if (address.reference) mensagem += `  - Referência: ${address.reference}\n`;
            mensagem += `\n`;
        }
        mensagem += `*Itens do Pedido:*\n`;
        carrinho.forEach(item => {
            mensagem += `*- ${item.name}*\n`;
            if (item.options.length > 0) mensagem += `  (_Adicionais: ${item.options.join(', ')}_)\n`;
            mensagem += `  *Preço:* ${item.price.toLocaleString('pt-BR', { style: 'currency', 'currency': 'BRL' })}\n`;
        });
        const totalPedido = carrinho.reduce((sum, item) => sum + item.price, 0);
        mensagem += `\n*TOTAL DO PEDIDO: ${totalPedido.toLocaleString('pt-BR', { style: 'currency', 'currency': 'BRL' })}*`;
        const linkWhatsApp = `https://wa.me/${seuNumeroWhatsApp}?text=${encodeURIComponent(mensagem)}`;
        window.open(linkWhatsApp, '_blank');
    });

    // --- INICIALIZAÇÃO ---
    updateCartDisplay();
    checkStoreStatus();
    setInterval(checkStoreStatus, 60000); // Re-verifica a cada minuto
});