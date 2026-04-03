document.addEventListener('DOMContentLoaded', () => {
    const apiBase = (window.location.protocol === 'file:') ? 'http://127.0.0.1:5000' : '';
    // State management
    let cart = JSON.parse(localStorage.getItem('natura_cart')) || [];
    let currentCategory = 'all';
    let searchQuery = '';
    
    // Professional Product State
    let productsList = []; 
    
    // Function to load products from backend
    async function loadProducts() {
        try {
            const res = await fetch(`${apiBase}/api/products`);
            const data = await res.json();
            if (Array.isArray(data)) {
                productsList = data;
                window.appData.products = data; // Sync for other functions
                renderProducts();
            }
        } catch (err) {
            console.error('Failed to load products from backend:', err);
            // Fallback to local products will be handled by original script
        }
    }
    
    // Load products on startup
    loadProducts();

    // Theme Management
    const themeToggleBtn = document.getElementById('theme-toggle');
    const themeIcon = document.getElementById('theme-icon');
    
    function applyTheme(isDark) {
        if (isDark) {
            document.body.classList.add('dark-mode');
            if (themeIcon) {
                // Moon icon for dark mode
                themeIcon.innerHTML = `<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>`;
            }
        } else {
            document.body.classList.remove('dark-mode');
            if (themeIcon) {
                // Sun icon for light mode
                themeIcon.innerHTML = `<circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>`;
            }
        }
    }

    // Initialize Theme
    const savedTheme = localStorage.getItem('natura_theme');
    let isDarkMode = savedTheme === 'dark';
    applyTheme(isDarkMode);

    if (themeToggleBtn) {
        themeToggleBtn.addEventListener('click', () => {
            isDarkMode = !isDarkMode;
            applyTheme(isDarkMode);
            localStorage.setItem('natura_theme', isDarkMode ? 'dark' : 'light');
        });
    }

    // Initialize Animations
    if (typeof AOS !== 'undefined') {
        AOS.init({
            duration: 800,
            easing: 'ease-in-out',
            once: true,
            mirror: false
        });
    }

    // DOM Elements
    const productGrid = document.getElementById('product-grid');
    const noResults = document.getElementById('no-results');
    const clearSearchBtn = document.getElementById('clear-search-btn');
    const cartToggle = document.getElementById('cart-toggle');
    const cartSidebar = document.getElementById('cart-sidebar');
    const cartClose = document.getElementById('cart-close');
    const cartOverlay = document.getElementById('cart-overlay');
    const cartItemsContainer = document.getElementById('cart-items');
    const cartTotalAmount = document.getElementById('cart-total-amount');
    const cartCount = document.getElementById('cart-count');
    const filterButtons = document.querySelectorAll('.filter-btn');
    const shopSearchInput = document.getElementById('product-search');
    const headerSearchInput = document.getElementById('header-search');
    const searchToggle = document.getElementById('search-toggle');
    const searchClose = document.getElementById('search-close');
    const searchOverlay = document.getElementById('search-overlay');
    const header = document.getElementById('main-header');
    const scrollToTopBtn = document.getElementById('scroll-to-top');
    
    // Quick View Elements
    const quickViewModal = document.getElementById('quick-view-modal');
    const quickViewClose = document.getElementById('quick-view-close');
    const qvImage = document.getElementById('qv-image');
    const qvName = document.getElementById('qv-name');
    const qvPrice = document.getElementById('qv-price');
    const qvCategory = document.getElementById('qv-category');
    const qvDesc = document.getElementById('qv-desc');
    const qvBenefits = document.getElementById('qv-benefits-tags');
    const qvAddBtn = document.getElementById('qv-add-btn');

    // Checkout Elements
    const checkoutBtn = document.getElementById('checkout-btn');
    const orderSuccessOverlay = document.getElementById('order-success-overlay');
    const closeSuccessBtn = document.getElementById('close-success');
    
    // User Profile Elements
    const userProfileWidget = document.getElementById('user-profile-widget');
    const userAvatar = document.getElementById('user-avatar');
    const profileModal = document.getElementById('profile-modal');
    const profileClose = document.getElementById('profile-close');
    const profileModalImg = document.getElementById('profile-modal-img');
    const profileModalName = document.getElementById('profile-modal-name');
    const pmPhone = document.getElementById('pm-phone');
    const pmEmail = document.getElementById('pm-email');
    const logoutBtn = document.getElementById('logout-btn');

    // Multi-Step Checkout Elements
    const checkoutModal = document.getElementById('checkout-modal');
    const checkoutClose = document.getElementById('checkout-close');
    const checkoutForm = document.getElementById('checkout-form');
    const paymentTabs = document.querySelectorAll('.payment-tab');
    const paymentViews = document.querySelectorAll('.payment-view');
    const checkoutTotalVal = document.getElementById('checkout-total-val');
    const priceSort = document.getElementById('price-sort');
    let currentCheckoutStep = 1;

    // Elements for steps
    const step1 = document.getElementById('checkout-step-1');
    const step2 = document.getElementById('checkout-step-2');
    const toPaymentBtn = document.getElementById('to-payment-btn');
    const backToShippingBtn = document.getElementById('back-to-shipping-btn');
    const trackOrdersBtn = document.getElementById('track-orders-btn');
    const trackingModal = document.getElementById('tracking-modal');
    const trackingClose = document.getElementById('tracking-close');
    const simulateHandoverBtn = document.getElementById('simulate-handover-btn');

    const navMenuBtn = document.getElementById('nav-menu-btn');
    const navLinks = document.querySelector('.nav-links');
    const navOverlay = document.getElementById('nav-overlay');

    if (navMenuBtn && navLinks && navOverlay) {
        navMenuBtn.addEventListener('click', () => {
            navLinks.classList.toggle('active');
            navOverlay.classList.toggle('active');
        });

        navOverlay.addEventListener('click', () => {
            navLinks.classList.remove('active');
            navOverlay.classList.remove('active');
        });

        // Close menu on link click
        navLinks.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', () => {
                navLinks.classList.remove('active');
                navOverlay.classList.remove('active');
            });
        });
    }

    let orders = JSON.parse(localStorage.getItem('natura_orders')) || [];

    // Initialize
    renderProducts();
    updateCartUI();
    checkLoginStatus();

    // Cross-Tab Sync
    window.addEventListener('storage', (e) => {
        if (e.key === 'natura_cart') {
            cart = JSON.parse(e.newValue) || [];
            updateCartUI();
        }
        if (e.key === 'natura_userLoggedIn' || e.key === 'natura_user') {
            checkLoginStatus();
        }
    });

    // User Profile Logic
    async function checkLoginStatus() {
        if (!userProfileWidget) return;
        
        const localLoggedIn = localStorage.getItem('natura_userLoggedIn') === 'true';
        const loginNavbarLink = document.getElementById('nav-login-link');

        // Initial UI update based on localStorage (for speed)
        if (localLoggedIn) {
            userProfileWidget.classList.remove('hidden');
            if (loginNavbarLink) loginNavbarLink.style.display = 'none';
            const userDataStr = localStorage.getItem('natura_user');
            if (userDataStr) {
                try {
                    const userData = JSON.parse(userDataStr);
                    userAvatar.src = (userData.profileImg && userData.profileImg !== 'assets/default-avatar.png') 
                        ? userData.profileImg 
                        : 'https://cdn-icons-png.flaticon.com/512/149/149071.png';
                } catch(e) {}
            }
        } else {
            userProfileWidget.classList.add('hidden');
            if (loginNavbarLink) loginNavbarLink.style.display = 'block';
        }

        const apiBase = (window.location.protocol === 'file:') ? 'http://127.0.0.1:5000' : '';
        // Verify with Backend
        try {
            const response = await fetch(`${apiBase}/api/user`, {
                headers: { 'Accept': 'application/json' },
                credentials: 'include'
            });
            const result = await response.json();

            if (response.ok && result.success) {
                // Backend confirms logged in
                localStorage.setItem('natura_userLoggedIn', 'true');
                localStorage.setItem('natura_user', JSON.stringify(result.user));
                userProfileWidget.classList.remove('hidden');
                if (loginNavbarLink) loginNavbarLink.style.display = 'none';
                userAvatar.src = (result.user.profileImg && result.user.profileImg !== 'assets/default-avatar.png') 
                        ? result.user.profileImg 
                        : 'https://cdn-icons-png.flaticon.com/512/149/149071.png';
            } else if (apiBase === '') {
                // On server, if backend says no, then we trust it 100%
                localStorage.setItem('natura_userLoggedIn', 'false');
                userProfileWidget.classList.add('hidden');
                if (loginNavbarLink) loginNavbarLink.style.display = 'block';
            }
            // On file:// we don't reset login status automatically if backend fails 
            // since cookies/sessions are often blocked for file:// -> http://.
        } catch (error) {
            console.log('Backend verification failed or not running:', error);
            // Fallback to localStorage if backend is down
        }
    }

    if (userProfileWidget) {
        userProfileWidget.addEventListener('click', () => {
            const userDataStr = localStorage.getItem('natura_user');
            if (profileModalImg) profileModalImg.src = 'https://cdn-icons-png.flaticon.com/512/149/149071.png'; // default fallback
            if (userDataStr) {
                try {
                    const userData = JSON.parse(userDataStr);
                    if (userData.profileImg && userData.profileImg !== 'assets/default-avatar.png') {
                        profileModalImg.src = userData.profileImg;
                    }
                    if (profileModalName) profileModalName.textContent = userData.fullName || 'User';
                    if (pmPhone) pmPhone.textContent = userData.phone || 'Not Provided';
                    if (pmEmail) pmEmail.textContent = userData.username || 'Not Provided';
                } catch(e) {}
            } else {
                if (profileModalName) profileModalName.textContent = 'Guest User';
                if (pmPhone) pmPhone.textContent = 'N/A';
                if (pmEmail) pmEmail.textContent = 'N/A';
            }
            if (profileModal) {
                profileModal.classList.add('open');
                // Ensure quick view modal click outside behavior closes it
                profileModal.addEventListener('click', function onClickOutside(e) {
                    if (e.target === profileModal) {
                        profileModal.classList.remove('open');
                        profileModal.removeEventListener('click', onClickOutside);
                    }
                });
            }
        });
    }

    if (profileClose) {
        profileClose.addEventListener('click', () => {
            if (profileModal) profileModal.classList.remove('open');
        });
    }

    if (logoutBtn) {
        logoutBtn.addEventListener('click', async () => {
            const apiBase = (window.location.protocol === 'file:') ? 'http://127.0.0.1:5000' : '';
            try {
                await fetch(`${apiBase}/api/logout`, { 
                    method: 'POST',
                    credentials: 'include'
                });
            } catch (err) {
                console.log('Logout API call failed:', err);
            }
            localStorage.setItem('natura_userLoggedIn', 'false');
            if (profileModal) profileModal.classList.remove('open');
            checkLoginStatus();
            window.location.href = 'login.html';
        });
    }


    // Scroll Effect for Header & Back to Top
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }

        if (window.scrollY > 300) {
            scrollToTopBtn.classList.add('visible');
        } else {
            scrollToTopBtn.classList.remove('visible');
        }
    });

    scrollToTopBtn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    // Render Products
    function renderProducts() {
        let filteredProducts = window.appData.products.filter(product => {
            const matchesCategory = currentCategory === 'all' || product.category === currentCategory;
            const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase());
            return matchesCategory && matchesSearch;
        });

        // Apply Sorting
        if (priceSort && priceSort.value !== 'default') {
            const sortMethod = priceSort.value;
            filteredProducts.sort((a, b) => {
                if (sortMethod === 'low-high') return a.price - b.price;
                if (sortMethod === 'high-low') return b.price - a.price;
                if (sortMethod === 'name') return a.name.localeCompare(b.name);
                return 0;
            });
        }

        if (filteredProducts.length === 0) {
            productGrid.innerHTML = '';
            noResults.classList.remove('hidden');
        } else {
            noResults.classList.add('hidden');
            productGrid.innerHTML = filteredProducts.map(product => `
                <div class="product-card" data-aos="fade-up">
                    <div class="product-img-wrapper" onclick="openQuickView(${product.id})">
                        <img src="${product.image}" alt="${product.name}" class="product-img">
                    </div>
                    <div class="product-info">
                        <div class="product-category" onclick="openQuickView(${product.id})">${product.category.replace('-', ' ')}</div>
                        <h3 class="product-name" onclick="openQuickView(${product.id})">${product.name}</h3>
                        <div class="product-price">₹${product.price.toFixed(2)}</div>
                        <div class="product-stock ${product.stock <= 5 ? 'low-stock' : ''}">
                            ${product.stock > 0 ? `${product.stock} items left` : 'Out of Stock'}
                        </div>
                        <button class="add-to-cart-btn ${product.stock === 0 ? 'disabled' : ''}" 
                                onclick="${product.stock > 0 ? `addToCart(${product.id})` : ''}"
                                ${product.stock === 0 ? 'disabled' : ''}>
                            ${product.stock > 0 ? 'Add to Basket' : 'Out of Stock'}
                        </button>
                    </div>
                </div>
            `).join('');
        }
        
        // Refresh AOS for new elements
        if (typeof AOS !== 'undefined') {
            AOS.refresh();
        }

        // Initialize 3D Tilt for Products and Testimonials
        initializeTilt('.product-card');
        initializeTilt('.testimonial-card');
    }

    function initializeTilt(selector) {
        const elements = document.querySelectorAll(selector);
        
        elements.forEach(el => {
            el.addEventListener('mousemove', (e) => {
                const rect = el.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                
                const centerX = rect.width / 2;
                const centerY = rect.height / 2;
                
                const rotateX = ((y - centerY) / centerY) * -10; // Max 10deg
                const rotateY = ((x - centerX) / centerX) * 10;
                
                // Keep product card translateY but add tilt
                const baseTransform = selector === '.product-card' ? 'translateY(-12px)' : '';
                el.style.transform = `perspective(1000px) ${baseTransform} rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.02)`;
            });
            
            el.addEventListener('mouseleave', () => {
                el.style.transform = `perspective(1000px) translateY(0) rotateX(0deg) rotateY(0deg) scale(1)`;
            });
        });
    }

    if (priceSort) {
        priceSort.addEventListener('change', renderProducts);
    }

    clearSearchBtn.addEventListener('click', () => {
        syncSearch('');
        filterButtons[0].click(); // Reset to 'All'
    });

    // Quick View Logic
    window.openQuickView = (productId) => {
        const product = window.appData.products.find(p => p.id === productId);
        if (!product) return;

        qvImage.src = product.image;
        qvName.textContent = product.name;
        qvPrice.textContent = `₹${product.price.toFixed(2)}`;
        qvCategory.textContent = product.category.replace('-', ' ');
        qvDesc.textContent = product.description || "Indulge in the finest quality nuts and dry fruits, handpicked from the best orchards to ensure maximum nutrition and taste.";
        
        // Benefits tags
        const benefits = product.benefits || ["Organic", "High Fiber", "Premium Quality"];
        qvBenefits.innerHTML = benefits.map(b => `<span class="benefit-tag">${b}</span>`).join('');
        
        // Nutritional Stats (Mock or real)
        const stats = product.nutrition || { energy: '580 kcal', protein: '21g', fats: '49g', fiber: '12g' };
        document.getElementById('qv-energy').textContent = stats.energy;
        document.getElementById('qv-protein').textContent = stats.protein;
        document.getElementById('qv-fats').textContent = stats.fats;
        document.getElementById('qv-fiber').textContent = stats.fiber;
        
        qvAddBtn.onclick = () => {
            addToCart(product.id);
            closeQuickView();
        };

        quickViewModal.classList.add('open');
    };

    function closeQuickView() {
        quickViewModal.classList.remove('open');
    }

    quickViewClose.addEventListener('click', closeQuickView);
    quickViewModal.addEventListener('click', (e) => {
        if (e.target === quickViewModal) closeQuickView();
    });

    // Cart Logic
    window.addToCart = (productId) => {
        const product = window.appData.products.find(p => p.id === productId);
        const existingItem = cart.find(item => item.id === productId);

        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            cart.push({ ...product, quantity: 1 });
        }

        saveCart();
        updateCartUI();
        openCart();
    };

    window.updateQuantity = (productId, delta) => {
        const item = cart.find(item => item.id === productId);
        if (!item) return;

        item.quantity += delta;
        if (item.quantity <= 0) {
            cart = cart.filter(i => i.id !== productId);
        }

        saveCart();
        updateCartUI();
    };

    window.removeFromCart = (productId) => {
        cart = cart.filter(item => item.id !== productId);
        saveCart();
        updateCartUI();
    };

    function saveCart() {
        localStorage.setItem('natura_cart', JSON.stringify(cart));
    }

    function updateCartUI() {
        // Update Count
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        cartCount.textContent = totalItems;

        const emptyMsg = document.getElementById('empty-cart-msg');
        const checkoutBtn = document.getElementById('checkout-btn');

        // Update Items List
        if (cart.length === 0) {
            cartItemsContainer.innerHTML = '';
            if (emptyMsg) emptyMsg.classList.remove('hidden');
            if (checkoutBtn) {
                checkoutBtn.disabled = true;
                checkoutBtn.style.opacity = '0.5';
                checkoutBtn.style.pointerEvents = 'none';
            }
        } else {
            if (emptyMsg) emptyMsg.classList.add('hidden');
            if (checkoutBtn) {
                checkoutBtn.disabled = false;
                checkoutBtn.style.opacity = '1';
                checkoutBtn.style.pointerEvents = 'auto';
            }
            cartItemsContainer.innerHTML = cart.map(item => `
                <div class="cart-item">
                    <img src="${item.image}" alt="${item.name}" class="cart-item-img">
                    <div class="cart-item-info">
                        <h4>${item.name}</h4>
                        <div class="cart-item-price">₹${item.price.toFixed(2)}</div>
                        <div class="quantity-controls">
                            <button class="qty-btn" onclick="updateQuantity(${item.id}, -1)">-</button>
                            <span class="qty-val">${item.quantity}</span>
                            <button class="qty-btn" onclick="updateQuantity(${item.id}, 1)">+</button>
                        </div>
                    </div>
                    <button class="btn-icon" onclick="removeFromCart(${item.id})" style="color: #ef4444;">
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
                    </button>
                </div>
            `).join('');
        }

        // Update Total
        const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        cartTotalAmount.textContent = `₹${total.toFixed(2)}`;
    }

    // UI Controls
    window.openCart = function() {
        cartSidebar.classList.add('open');
        cartOverlay.classList.add('open');
    };

    window.closeCart = function() {
        cartSidebar.classList.remove('open');
        cartOverlay.classList.remove('open');
    };

    cartToggle.addEventListener('click', window.openCart);
    cartClose.addEventListener('click', window.closeCart);
    cartOverlay.addEventListener('click', window.closeCart);

    // Filtering & Searching
    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            filterButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentCategory = btn.dataset.category;
            renderProducts();
        });
    });

    function syncSearch(value) {
        searchQuery = value;
        if (shopSearchInput) shopSearchInput.value = value;
        if (headerSearchInput) headerSearchInput.value = value;
        renderProducts();
    }

    if (shopSearchInput) {
        shopSearchInput.addEventListener('input', (e) => syncSearch(e.target.value));
    }

    // Multi-Step Checkout Logic
    function openCheckout() {
        if (cart.length === 0) {
            alert('Your basket is empty! Pack it with some goodies first.');
            return;
        }
        
        // Reset Steps
        currentCheckoutStep = 1;
        if (step1) step1.classList.add('active');
        if (step2) step2.classList.remove('active');
        
        // Auto-fill User Data
        if (localStorage.getItem('natura_userLoggedIn') === 'true') {
            const userDataStr = localStorage.getItem('natura_user');
            if (userDataStr) {
                try {
                    const userData = JSON.parse(userDataStr);
                    const checkoutNameInput = document.getElementById('checkout-name');
                    const checkoutPhoneInput = document.getElementById('checkout-phone');
                    
                    if (checkoutNameInput && userData.fullName) {
                        checkoutNameInput.value = userData.fullName;
                    }
                    if (checkoutPhoneInput && userData.phone) {
                        checkoutPhoneInput.value = userData.phone;
                    }
                } catch(e) {}
            }
        }
        
        // Update Total in Modal
        const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        if (checkoutTotalVal) checkoutTotalVal.textContent = `₹${total.toFixed(2)}`;
        
        // Update Dynamic QR Code
        const upiId = "7310009080-2@ibl";
        const upiName = encodeURIComponent("Shree Shyam BaBa");
        const amount = total.toFixed(2);
        const upiUri = `upi://pay?pa=${upiId}&pn=${upiName}&am=${amount}&cu=INR&tn=Order%20Payment`;
        const qrApiUrl = `https://api.qrserver.com/v1/create-qr-code/?data=${encodeURIComponent(upiUri)}&size=150x150`;
        
        const qrImg = document.getElementById('upi-qr');
        if (qrImg) qrImg.src = qrApiUrl;

        checkoutModal.classList.add('open');
    }

    function closeCheckout() {
        checkoutModal.classList.remove('open');
    }

    function goToPayment() {
        const name = document.getElementById('checkout-name').value;
        const phone = document.getElementById('checkout-phone').value;
        const pincode = document.getElementById('checkout-pincode').value;
        const address = document.getElementById('checkout-address').value;

        if (!name || !phone || !pincode || !address) {
            alert('Please fill in all shipping details.');
            return;
        }

        currentCheckoutStep = 2;
        step1.classList.remove('active');
        step2.classList.add('active');
    }

    function backToShipping() {
        currentCheckoutStep = 1;
        step2.classList.remove('active');
        step1.classList.add('active');
    }

    if (toPaymentBtn) toPaymentBtn.addEventListener('click', goToPayment);
    if (backToShippingBtn) backToShippingBtn.addEventListener('click', backToShipping);

    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', openCheckout);
    }

    if (checkoutClose) {
        checkoutClose.addEventListener('click', closeCheckout);
    }

    // Payment Method Selection
    paymentTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const method = tab.dataset.method;
            
            // Update UI
            paymentTabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            
            // Update Views
            paymentViews.forEach(v => v.classList.remove('active'));
            const targetView = document.getElementById(`${method}-details`);
            if (targetView) targetView.classList.add('active');
        });
    });

    // Final Order Submission
    if (checkoutForm) {
        checkoutForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const submitBtn = document.getElementById('confirm-order-btn');
            submitBtn.disabled = true;
            submitBtn.textContent = 'Processing Payment...';
               // Backend Base URL detection
            const apiBase = (window.location.protocol === 'file:') ? 'http://127.0.0.1:5000' : '';
            const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
            const orderId = Math.random().toString(36).substr(2, 9).toUpperCase();
            
            const activePaymentTab = document.querySelector('.payment-tab.active');
            const paymentMethod = activePaymentTab ? activePaymentTab.dataset.method : 'cod';
            
            const newOrder = {
                fullName: document.getElementById('checkout-name').value,
                phone: document.getElementById('checkout-phone').value,
                pincode: document.getElementById('checkout-pincode').value,
                address: document.getElementById('checkout-address').value,
                paymentMethod: paymentMethod,
                items: cart.map(item => ({ id: item.id, quantity: item.quantity })),
                total: total,
                timestamp: new Date().toISOString()
            };

            fetch(`${apiBase}/api/orders`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newOrder),
                credentials: 'include'
            })
            .then(res => res.json())
            .then(result => {
                if (result.success) {
                    // Update local storage for immediate guest tracking/backup
                    orders.push(newOrder);
                    localStorage.setItem('natura_orders', JSON.stringify(orders));

                    closeCheckout();
                    
                    const successTitle = document.querySelector('#order-success-overlay h2');
                    const successMsg = document.querySelector('#order-success-overlay p');
                    const oldBtn = document.querySelector('#close-success');
                    const newBtn = oldBtn.cloneNode(true);
                    oldBtn.parentNode.replaceChild(newBtn, oldBtn);
                    
                    if (paymentMethod === 'upi') {
                        // Professional Redirect to Success Page
                        window.location.href = `success.html?orderId=${result.orderId}&total=${result.total}`;
                        return; // Stop further execution
                    } else {
                        const successTitle = document.querySelector('#order-success-overlay h2');
                        const successMsg = document.querySelector('#order-success-overlay p');
                        const oldBtn = document.querySelector('#close-success');
                        const newBtn = oldBtn.cloneNode(true);
                        oldBtn.parentNode.replaceChild(newBtn, oldBtn);

                        if (successTitle) successTitle.textContent = 'Order Placed!';
                        if (successMsg) successMsg.textContent = 'Your premium nuts & dry fruits are being prepared for delivery. Expect them soon!';
                        
                        newBtn.style.display = 'block';
                        newBtn.textContent = 'Continue Shopping';
                        newBtn.addEventListener('click', () => {
                            orderSuccessOverlay.classList.remove('active');
                        });
                        
                        orderSuccessOverlay.classList.add('active');
                        
                        // Clear Cart
                        cart = [];
                        saveCart();
                        updateCartUI();
                        
                        // Reset Form & Button
                        checkoutForm.reset();
                        submitBtn.disabled = false;
                        submitBtn.textContent = 'Confirm & Pay';
                    }
                } else {
                    // Logic to handle "Out of Stock" error professionally
                    if (result.message && result.message.includes('stock')) {
                        alert('⚠️ ' + result.message + ' Please update your basket.');
                        loadProducts(); // Refresh products to show current stock
                    } else {
                        alert('Backend error: ' + result.message);
                    }
                    submitBtn.disabled = false;
                    submitBtn.textContent = 'Confirm & Pay';
                }
            })
            .catch(err => {
                console.error('Order submission failed:', err);
                // Fallback to local simulation if backend is down
                orders.push(newOrder);
                localStorage.setItem('natura_orders', JSON.stringify(orders));
                // ... rest of success logic for fallback ...
                alert('Order saved locally (Backend Down)');
                closeCheckout();
                orderSuccessOverlay.classList.add('active');
                cart = [];
                saveCart();
                updateCartUI();
                submitBtn.disabled = false;
                submitBtn.textContent = 'Confirm & Pay';
            });
        });
    }

    if (closeSuccessBtn) {
        closeSuccessBtn.addEventListener('click', () => {
            orderSuccessOverlay.classList.remove('active');
        });
    }

    // Close menu on link click (for mobile)
    const dropdownLinks = document.querySelectorAll('.dropdown-link');
    dropdownLinks.forEach(link => {
        link.addEventListener('click', () => {
            // Dropdown menu removed - links are now inline
        });
    });
    // Order Tracking Logic
    window.openTracking = async () => {
        const apiBase = (window.location.protocol === 'file:') ? 'http://127.0.0.1:5000' : '';
        let displayOrders = orders; // Default to local orders

        // Attempt to fetch from backend
        try {
            const res = await fetch(`${apiBase}/api/orders`, { credentials: 'include' });
            const result = await res.json();
            if (result.success && result.orders.length > 0) {
                displayOrders = result.orders;
            }
        } catch (err) {
            console.log('Order fetch failed, using local history.', err);
        }

        if (displayOrders.length === 0) {
            document.getElementById('tracking-body').classList.add('hidden');
            document.getElementById('no-orders-msg').classList.remove('hidden');
        } else {
            document.getElementById('tracking-body').classList.remove('hidden');
            document.getElementById('no-orders-msg').classList.add('hidden');
            
            const latestOrder = displayOrders[0]; // Assuming backend returns DESC
            document.getElementById('track-id').textContent = latestOrder.id;
            document.getElementById('track-total').textContent = `₹${parseFloat(latestOrder.total).toFixed(2)}`;
            
            // Calculate item count from JSON if needed
            let count = latestOrder.itemsCount;
            if (!count && latestOrder.itemsJson) {
                try {
                    const items = JSON.parse(latestOrder.itemsJson);
                    count = items.reduce((sum, i) => sum + i.quantity, 0);
                } catch(e) {}
            }
            document.getElementById('track-items-count').textContent = count || '1';
            document.getElementById('track-address').textContent = latestOrder.address;
            
            updateTrackingTimeline(latestOrder.status);
        }
        trackingModal.classList.add('open');
    };

    window.closeTracking = () => {
        trackingModal.classList.remove('open');
    };

    function updateTrackingTimeline(status) {
        const statuses = ['confirmed', 'processing', 'shipped', 'handed-over'];
        const currentIdx = statuses.indexOf(status);
        const steps = document.querySelectorAll('.status-step');
        
        steps.forEach((step, idx) => {
            if (idx <= currentIdx) {
                step.classList.add('active');
            } else {
                step.classList.remove('active');
            }
        });
    }

    if (trackOrdersBtn) {
        trackOrdersBtn.addEventListener('click', () => {
            if (typeof window.openTracking === 'function') {
                window.openTracking();
            }
        });
    }
    if (trackingClose) trackingClose.addEventListener('click', closeTracking);

    // Simulation logic for handover
    if (simulateHandoverBtn) {
        simulateHandoverBtn.addEventListener('click', () => {
            if (orders.length === 0) return;
            
            const latestOrder = orders[orders.length - 1];
            const statuses = ['confirmed', 'processing', 'shipped', 'handed-over'];
            let currentIdx = statuses.indexOf(latestOrder.status);
            
            if (currentIdx < statuses.length - 1) {
                currentIdx++;
                latestOrder.status = statuses[currentIdx];
                localStorage.setItem('natura_orders', JSON.stringify(orders));
                
                // Visual feedback on button
                simulateHandoverBtn.disabled = true;
                const originalText = simulateHandoverBtn.textContent;
                simulateHandoverBtn.textContent = 'Updating Status...';
                
                setTimeout(() => {
                    updateTrackingTimeline(latestOrder.status);
                    simulateHandoverBtn.disabled = false;
                    simulateHandoverBtn.textContent = latestOrder.status === 'handed-over' ? 'Order Delivered!' : originalText;
                }, 800);
            }
        });
    }

    // Newsletter Simulation
    const newsletterForm = document.getElementById('newsletter-form');
    if (newsletterForm) {
        newsletterForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const emailInput = newsletterForm.querySelector('input');
            const submitBtn = newsletterForm.querySelector('button');
            
            // Visual feedback
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color: #10b981;"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>';
            
            setTimeout(() => {
                alert(`Perfect! ${emailInput.value} is now subscribed to Shree Shyam BaBa wellness updates.`);
                newsletterForm.reset();
                submitBtn.disabled = false;
                submitBtn.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/></svg>';
            }, 1200);
        });
    }

    // Hash Handling for External Links (e.g. from success.html)
    if (window.location.hash === '#track') {
        setTimeout(() => {
            if (typeof window.openTracking === 'function') window.openTracking();
        }, 500);
    }
});
