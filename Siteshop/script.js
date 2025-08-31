document.addEventListener('DOMContentLoaded', () => {
    const filterBtn = document.getElementById('filter-btn');
    const cartCountBadge = document.getElementById('cart-count');
    const cartModalOverlay = document.getElementById('cart-modal-overlay');
    const filterFrame = document.getElementById('filter-frame');
    const categoryBtn = document.getElementById('category-btn');
    const categoryFrame = document.getElementById('category-frame');
    const productsContainer = document.getElementById('products-container');
    const filterButtonsContainer = document.querySelector('#filter-frame .filter-options');
    const mainCategoryButtonsContainer = document.querySelector('#category-frame .filter-options');
    const cartContent = document.getElementById('cart-content');
    const cartTotal = document.getElementById('cart-total');
    const searchInput = document.querySelector('.search-input');
    const searchBtn = document.querySelector('.search-btn');
    const productModalOverlay = document.getElementById('product-modal-overlay');
    const productModal = document.getElementById('product-modal');
    const modalCloseBtn = document.getElementById('modal-close-btn');
    const modalContent = document.getElementById('modal-content');
    const cartBtn = document.getElementById('cart-btn');
    const cartModalCloseBtn = document.getElementById('cart-modal-close-btn');
    const cart = [];
    function updateCartCount() {
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        cartCountBadge.textContent = totalItems;
        if (totalItems > 0) {
            cartCountBadge.style.display = 'block';
        } else {
            cartCountBadge.style.display = 'none';
        }
    }
    function addToCart(product, quantity) {
        const existingProduct = cart.find(item => item.name === product.name);
        if (existingProduct) {
            existingProduct.quantity += quantity;
        } else {
            cart.push({ ...product, quantity: quantity });
        }
        updateCartCount();
    }
    function removeFromCart(productName) {
        const productIndex = cart.findIndex(item => item.name === productName);
        if (productIndex !== -1) {
            if (cart[productIndex].quantity > 1) {
                cart[productIndex].quantity--;
            } else {
                cart.splice(productIndex, 1);
            }
            updateCartCount();
            renderCartItems();
            renderProducts(products); 
        }
    }
    function renderCartItems() {
        cartContent.innerHTML = '';
        let totalSum = 0;
        if (cart.length === 0) {
            cartContent.innerHTML = '<p>Кошик порожній.</p>';
        } else {
            cart.forEach(item => {
                const itemElement = document.createElement('div');
                itemElement.classList.add('cart-item');
                
                const priceValue = parseFloat(item.price.replace(' грн', '').replace(',', '.'));
                const itemTotal = priceValue * item.quantity;
                totalSum += itemTotal;
                
                itemElement.innerHTML = `
                    <img src="${item.image}" class="cart-item-image">
                    <div class="cart-item-details">
                        <p class="cart-item-name">${item.name}</p>
                        <p class="cart-item-quantity">Кількість: ${item.quantity}</p>
                        <p class="cart-item-price">${itemTotal.toFixed(0)} грн</p>
                    </div>
                    <div class="cart-item-controls">
                        <button class="quantity-btn" data-action="decrement" data-product-name="${item.name}">-</button>
                    </div>
                `;
                cartContent.appendChild(itemElement);
            });
        }
        cartTotal.textContent = `Загальна сума: ${totalSum.toFixed(0)} грн`;

        document.querySelectorAll('#cart-content .quantity-btn').forEach(button => {
            button.addEventListener('click', (e) => {
                const productName = e.target.dataset.productName;
                removeFromCart(productName);
            });
        });
    }
    const filterCategories = [
        { name: "Всі товари", id: "all" },
        { name: "Кабелі", id: "cables" },
        { name: "Датчики", id: "sensors" },
        { name: "Кнопки", id: "buttons" },
        { name: "Бредбоарди", id: "breadboards" },
        { name: "Плати", id: "boards" },
        { name: "Набори для підключення", id: "kits" },
        { name: "Екрани", id: "displays" }
    ];
    const mainCategories = [
        { name: "Всі товари", id: "all" },
        { name: "Комплектуючі", id: "components" },
        { name: "Набори", id: "kits" }
    ];
    function getCategoryCounts() {
        const counts = { all: products.length };
        products.forEach(product => {
            if (counts[product.category]) {
                counts[product.category]++;
            } else {
                counts[product.category] = 1;
            }
        });
        return counts;
    }
    function updateFilterButtons(counts) {
        filterButtonsContainer.innerHTML = '';
        filterCategories.forEach(category => {
            const button = document.createElement('button');
            button.classList.add('filter-category-btn');
            button.dataset.category = category.id;
            
            const count = counts[category.id] || 0;
            button.innerHTML = `
                <span>${category.name}</span>
                <span class="category-count">${count}</span>
            `;
            filterButtonsContainer.appendChild(button);
        });
        const allFilterButtons = document.querySelectorAll('#filter-frame .filter-category-btn');
        allFilterButtons.forEach(button => {
            button.addEventListener('click', () => {
                allFilterButtons.forEach(btn => btn.classList.remove('active'));
                button.classList.add('active');
                const category = button.dataset.category;
                const filteredProducts = category === 'all' ? products : products.filter(p => p.category === category);
                renderProducts(filteredProducts);
            });
        });
        document.querySelector('#filter-frame .filter-category-btn[data-category="all"]').classList.add('active');
    }
    function updateMainCategoryButtons() {
        mainCategoryButtonsContainer.innerHTML = '';
        mainCategories.forEach(category => {
            const button = document.createElement('button');
            button.classList.add('filter-category-btn');
            button.dataset.mainCategory = category.id;
            button.textContent = category.name;
            mainCategoryButtonsContainer.appendChild(button);
        });
        const allMainCategoryButtons = document.querySelectorAll('#category-frame .filter-category-btn');
        allMainCategoryButtons.forEach(button => {
            button.addEventListener('click', () => {
                allMainCategoryButtons.forEach(btn => btn.classList.remove('active'));
                button.classList.add('active');
                const mainCategory = button.dataset.mainCategory;
                if (mainCategory === 'kits') {
                    filterBtn.style.display = 'none';
                    filterFrame.classList.remove('active');
                } else {
                    filterBtn.style.display = 'inline-flex';
                }
                const filteredProducts = mainCategory === 'all' ? products : products.filter(p => p.main_category === mainCategory);
                renderProducts(filteredProducts);
            });
        });
        document.querySelector('#category-frame .filter-category-btn[data-main-category="all"]').classList.add('active');
    }
    function renderProducts(productsToRender) {
        productsContainer.innerHTML = '';
        if (productsToRender.length === 0) {
            productsContainer.innerHTML = '<p>Товарів не знайдено.</p>';
        }
        productsToRender.forEach(product => {
            const card = document.createElement('div');
            card.classList.add('product-card');
            card.dataset.productName = product.name;
            const isInCart = cart.find(item => item.name === product.name);
            const buttonText = isInCart ? 'У кошику' : 'Купити';

            card.innerHTML = `
                <div class="product-image">
                    <img src="${product.image}" class="product-img">
                </div>
                <div class="product-details">
                    <div class="product-text">
                        <p class="product-name">${product.name}</p>
                        <p class="product-description">${product.description}</p>
                        <p class="product-price">${product.price}</p>
                    </div>
                    <div class="product-controls">
                        <button class="quantity-btn" data-action="decrement">-</button>
                        <span class="quantity-display">1</span>
                        <button class="quantity-btn" data-action="increment">+</button>
                    </div>
                    <button class="buy-btn">${buttonText}</button>
                </div>
            `;
            productsContainer.appendChild(card);
        }); 
        document.querySelectorAll('.product-card').forEach(card => {
            const quantityDisplay = card.querySelector('.quantity-display');
            const buyButton = card.querySelector('.buy-btn');
            card.addEventListener('click', (e) => {
                if (e.target.classList.contains('quantity-btn')) {
                    const action = e.target.dataset.action;
                    let currentQuantity = parseInt(quantityDisplay.textContent);
                    if (action === 'increment') {
                        currentQuantity++;
                    } else if (action === 'decrement' && currentQuantity > 1) {
                        currentQuantity--;
                    }
                    quantityDisplay.textContent = currentQuantity;
                    return;
                }
                if (e.target.classList.contains('buy-btn')) {
                    const productName = card.dataset.productName;
                    const product = products.find(p => p.name === productName);
                    const quantity = parseInt(quantityDisplay.textContent);
                    if (product) {
                        addToCart(product, quantity);
                        buyButton.textContent = 'У кошику';
                    }
                    return;
                }
                const productName = card.dataset.productName;
                const product = products.find(p => p.name === productName);
                if (product) {
                    showProductModal(product);
                }
            });
        });
    }
    function showProductModal(product) {
        const isInCart = cart.find(item => item.name === product.name);
        const buttonText = isInCart ? 'У кошику' : 'Купити';
        const initialQuantity = isInCart ? isInCart.quantity : 1;

        modalContent.innerHTML = `
            <img src="${product.image}"  class="modal-product-image">
            <div class="modal-product-details">
                <div>
                    <h2 class="modal-product-name">${product.name}</h2>
                    <p class="modal-product-description">${product.description}</p>
                    <p class="modal-product-price">${product.price}</p>
                </div>
                <div class="product-controls">
                    <button class="quantity-btn" data-action="decrement">-</button>
                    <span class="quantity-display">${initialQuantity}</span>
                    <button class="quantity-btn" data-action="increment">+</button>
                </div>
                <button class="buy-btn">${buttonText}</button>
            </div>
        `;
        productModalOverlay.style.display = 'flex';
        const modalQuantityDisplay = document.querySelector('#product-modal .quantity-display');
        const modalBuyBtn = document.querySelector('#product-modal .buy-btn');
        document.querySelectorAll('#product-modal .quantity-btn').forEach(button => {
            button.addEventListener('click', (e) => {
                const action = e.target.dataset.action;
                let currentQuantity = parseInt(modalQuantityDisplay.textContent);
                if (action === 'increment') {
                    currentQuantity++;
                } else if (action === 'decrement' && currentQuantity > 1) {
                    currentQuantity--;
                }
                modalQuantityDisplay.textContent = currentQuantity;
            });
        });
        modalBuyBtn.addEventListener('click', (e) => {
            const quantity = parseInt(modalQuantityDisplay.textContent);
            addToCart(product, quantity);
            e.target.textContent = 'У кошику';
        });
    }
    modalCloseBtn.addEventListener('click', () => {
        productModalOverlay.style.display = 'none';
        renderProducts(products);
    });
    filterBtn.addEventListener('click', () => {
        if (categoryFrame.classList.contains('active')) {
            categoryFrame.classList.remove('active');
        }
        filterFrame.classList.toggle('active');
    });

    categoryBtn.addEventListener('click', () => {
        if (filterFrame.classList.contains('active')) {
            filterFrame.classList.remove('active');
        }
        categoryFrame.classList.toggle('active');
    });
    searchBtn.addEventListener('click', () => {
        const searchTerm = searchInput.value.toLowerCase();
        const filteredBySearch = products.filter(product => 
            product.name.toLowerCase().includes(searchTerm) || 
            product.description.toLowerCase().includes(searchTerm)
        );
        renderProducts(filteredBySearch);
    });
    cartBtn.addEventListener('click', () => {
        renderCartItems();
        cartModalOverlay.style.display = 'flex';
    });
    cartModalCloseBtn.addEventListener('click', () => {
        cartModalOverlay.style.display = 'none';
    });
    const counts = getCategoryCounts();
    updateFilterButtons(counts);
    updateMainCategoryButtons();
    renderProducts(products);
});