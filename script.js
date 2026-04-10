class TextScramble {
    constructor(el) {
        this.el = el;
        this.chars = '!<>-_\\/[]{}—=+*^?#________';
        this.update = this.update.bind(this);
        
        // إنشاء كائن الصوت
        this.staticSound = new Audio('https://www.soundjay.com/communication/static-noise-01.mp3');
        this.staticSound.volume = 0.1; // جعل الصوت خفيفاً جداً
    }
    setText(newText) {
        const oldText = this.el.innerText;
        const length = Math.max(oldText.length, newText.length);

        // تشغيل الصوت وإيقافه بعد ثانية واحدة
        this.staticSound.currentTime = 0;
        this.staticSound.play().catch(() => {
            // منع ظهور خطأ في الكونسول إذا منع المتصفح التشغيل التلقائي
        });
        setTimeout(() => this.staticSound.pause(), 1000);

        const promise = new Promise((resolve) => (this.resolve = resolve));
        this.queue = [];
        for (let i = 0; i < length; i++) {
            const from = oldText[i] || '';
            const to = newText[i] || '';
            const start = Math.floor(Math.random() * 40);
            const end = start + Math.floor(Math.random() * 40);
            this.queue.push({ from, to, start, end });
        }
        cancelAnimationFrame(this.frameRequest);
        this.frame = 0;
        this.update();
        return promise;
    }
    update() {
        let output = '';
        let complete = 0;
        for (let i = 0, n = this.queue.length; i < n; i++) {
            let { from, to, start, end, char } = this.queue[i];
            if (this.frame >= end) {
                complete++;
                output += to;
            } else if (this.frame >= start) {
                if (!char || Math.random() < 0.28) {
                    char = this.randomChar();
                    this.queue[i].char = char;
                }
                output += `<span class="dud">${char}</span>`;
            } else {
                output += from;
            }
        }
        this.el.innerHTML = output;
        this.el.setAttribute('data-text', this.el.textContent);
        if (complete === this.queue.length) {
            this.resolve();
        } else {
            this.frameRequest = requestAnimationFrame(this.update);
            this.frame++;
        }
    }
    randomChar() {
        return this.chars[Math.floor(Math.random() * this.chars.length)];
    }
}

document.addEventListener('DOMContentLoaded', () => {
    // Text Scramble for Hero H1
    const heroHeading = document.querySelector('.hero h1');
    if (heroHeading) {
        const fx = new TextScramble(heroHeading);
        const originalText = heroHeading.innerText;
        fx.setText(originalText);
    }

    // Welcome Modal Logic
    const welcomeModal = document.getElementById('welcome-modal');
    const closeWelcomeBtn = document.getElementById('close-welcome');

    // وظيفة إخفاء النافذة
    const hideWelcomeModal = () => {
        if (welcomeModal) {
            welcomeModal.style.opacity = '0';
            setTimeout(() => {
                welcomeModal.style.display = 'none';
            }, 500);
        }
    };

    // إغلاق عند الضغط على الزر
    if (closeWelcomeBtn) {
        closeWelcomeBtn.addEventListener('click', hideWelcomeModal);
    }

    // إغلاق تلقائي بعد 15 ثانية
    setTimeout(hideWelcomeModal, 15000);

    // Shopping Cart Logic
    const cartIcon = document.getElementById('cart-icon');
    const closeCartBtn = document.getElementById('close-cart');
    const cartPanel = document.getElementById('cart-side-panel');
    const cartItemsContainer = document.getElementById('cart-items-container');
    const cartTotalPriceSpan = document.getElementById('cart-total-price');
    const cartBadge = document.getElementById('cart-badge');
    const clearCartButton = document.getElementById('clear-cart-btn');
    const addCartButtons = document.querySelectorAll('.card button');
    
    // إنشاء كائن صوت النقرة (Click Sound)
    const clickSound = new Audio('https://www.soundjay.com/buttons/button-16.mp3');
    clickSound.volume = 0.2; // مستوى صوت هادئ

    // Load cart from localStorage or initialize as empty
    let cartItems = JSON.parse(localStorage.getItem('cartItems')) || [];

    // Function to save cart to localStorage
    const saveCartToLocalStorage = () => {
        localStorage.setItem('cartItems', JSON.stringify(cartItems));
    };

    // Function to open the cart
    const openCart = () => {
        if (cartPanel) {
            cartPanel.classList.add('open');
        }
    };

    // Function to close the cart
    const closeCart = () => {
        if (cartPanel) {
            cartPanel.classList.remove('open');
        }
    };

    // Event listeners for opening and closing the cart
    if (cartIcon) {
        cartIcon.addEventListener('click', openCart);
    }
    if (closeCartBtn) {
        closeCartBtn.addEventListener('click', closeCart);
    }

    // Function to clear the entire cart
    const clearCart = () => {
        cartItems = []; // Empty the cartItems array
        saveCartToLocalStorage(); // Save the empty cart
        renderCart(); // Update the UI
        closeCart(); // Close the cart panel after clearing
    };

    if (clearCartButton) {
        clearCartButton.addEventListener('click', clearCart);
    }

    // Function to update the cart UI
    const renderCart = () => {
        if (!cartItemsContainer) return;

        cartItemsContainer.innerHTML = ''; // Clear existing items

        if (cartItems.length === 0) {
            cartItemsContainer.innerHTML = '<p style="text-align:center; padding:20px; color:#666;">Your cart is empty</p>';
        } else {
            cartItems.forEach((item, index) => {
                const cartItemDiv = document.createElement('div');
                cartItemDiv.classList.add('cart-item');
                cartItemDiv.innerHTML = `
                    <img src="${item.image}" alt="${item.name}">
                    <div class="cart-item-info">
                        <h4>${item.name}</h4>
                        <p>$${item.price.toFixed(2)}</p>
                    </div>
                    <div class="quantity-controls">
                        <button class="qty-btn minus" data-index="${index}">-</button>
                        <span>${item.quantity}</span>
                        <button class="qty-btn plus" data-index="${index}">+</button>
                    </div>
                    <button class="remove-item-btn" data-index="${index}">✖</button>
                `;
                cartItemsContainer.appendChild(cartItemDiv);
            });
        }
        updateCartTotal();
        updateCartBadge();
    };

    // Function to update the cart badge count
    const updateCartBadge = () => {
        const totalQuantity = cartItems.reduce((sum, item) => sum + item.quantity, 0);
        if (cartBadge) {
            cartBadge.textContent = totalQuantity;
            if (totalQuantity > 0) {
                cartBadge.classList.add('active');
            } else {
                cartBadge.classList.remove('active');
            }
        }
    };

    // Function to update the total price
    const updateCartTotal = () => {
        let total = 0;
        cartItems.forEach(item => {
            total += Number(item.price) * Number(item.quantity);
        });
        if (cartTotalPriceSpan) {
            cartTotalPriceSpan.textContent = total.toFixed(2);
        }
    };

    // Function to add an item to the cart
    const addToCart = (product) => {
        // تشغيل صوت النقرة فور الإضافة
        clickSound.currentTime = 0;
        clickSound.play().catch(() => { /* تجنب أخطاء المتصفح في حال عدم التفاعل */ });

        const existingItem = cartItems.find(item => item.name === product.name);

        if (existingItem) {
            existingItem.quantity++;
        } else {
            cartItems.push({ ...product, quantity: 1 });
        }
        saveCartToLocalStorage(); // Save cart after adding an item
        renderCart();

        // إضافة تأثير الاهتزاز للأيقونة
        const cartWrapper = document.querySelector('.cart-icon-wrapper');
        if (cartWrapper) {
            cartWrapper.classList.remove('shake');
            void cartWrapper.offsetWidth; // Force reflow to restart animation
            cartWrapper.classList.add('shake');
        }
        
        // إضافة تأخير بسيط جداً لضمان تحديث الواجهة قبل بدء حركة الفتح الانسيابية
        setTimeout(openCart, 50); 
    };

    // Event listeners for "Add to Cart" buttons
    addCartButtons.forEach(button => {
        button.addEventListener('click', (event) => {
            const card = event.target.closest('.card');
            if (card) {
                const productName = card.querySelector('h3').textContent;
                const productPriceText = card.querySelector('p').textContent; // e.g., "60$"
                const productPrice = parseFloat(productPriceText.replace(/[^0-9.]/g, ''));
                const productImage = card.querySelector('img').src;

                const product = {
                    name: productName,
                    price: productPrice,
                    image: productImage
                };
                addToCart(product);
            }
        });
    });

    // Event listener for removing items from the cart (delegation)
    if (cartItemsContainer) {
        cartItemsContainer.addEventListener('click', (event) => {
            const index = parseInt(event.target.dataset.index);
            if (isNaN(index)) return;

            if (event.target.classList.contains('remove-item-btn')) {
                cartItems.splice(index, 1);
            } else if (event.target.classList.contains('plus')) {
                cartItems[index].quantity++;
            } else if (event.target.classList.contains('minus')) {
                if (cartItems[index].quantity > 1) {
                    cartItems[index].quantity--;
                } else {
                    cartItems.splice(index, 1); // إزالة المنتج إذا نقص عن 1
                }
            }
            saveCartToLocalStorage();
            renderCart();
        });
    }

    // Initial render of the cart to display loaded items
    renderCart();
});