// --- AUTH STATE & DOM ELEMENTS ---
        let isLoggedIn = false;
        let userEmail = '';
        let cartItems = []; // Array to store {id, price, name} objects
        let isGiftingView = false; // NEW state tracker

        // Menu Data Structure (Mock)
        const menuData = [
            // Drinks
            { id: 1, category: 'Drinks', name: 'Jaggery Cloud Latte', description: 'Bold, coffee-forward latte topped with a cloud of foam. (New)', price: 4.50, imageUrl: 'https://placehold.co/200x200/25211e/f59e0b?text=Latte' },
            { id: 2, category: 'Drinks', name: 'Chocolate Foam Cold Brew', description: 'Signature Cold Brew topped with a chocolate cream foam.', price: 4.75, imageUrl: 'https://placehold.co/200x200/25211e/f59e0b?text=Cold+Brew' },
            { id: 3, category: 'Drinks', name: 'Iced Saffron Latte', description: 'Made from our house espresso, a signature blonde roast.', price: 5.50, imageUrl: 'https://placehold.co/200x200/25211e/f59e0b?text=Iced+Latte' },
            { id: 6, category: 'Drinks', name: 'Velvet Nitro', description: 'Nitrogen-infused cold brew, creamy finish.', price: 6.00, imageUrl: 'https://placehold.co/200x200/25211e/f59e0b?text=Nitro' },
            // Food
            { id: 4, category: 'Food', name: 'Almond & Fig Tart', description: 'Baked in-house, gluten-free option available.', price: 5.25, imageUrl: 'https://placehold.co/200x200/fcfcf5/44403c?text=Tart' },
            { id: 5, category: 'Food', name: 'Overnight Oats', description: 'Rolled oats with chia seeds, maple syrup, and berries.', price: 4.00, imageUrl: 'https://placehold.co/200x200/fcfcf5/44403c?text=Oats' },
            { id: 7, category: 'Food', name: 'Seasonal Quiche', description: 'Savory daily selection, perfect for lunch.', price: 7.50, imageUrl: 'https://placehold.co/200x200/fcfcf5/44403c?text=Quiche' },
            // Merchandise
            { id: 8, category: 'Merchandise', name: 'Single Origin Beans (12oz)', description: 'Ethiopian Yirgacheffe. Whole bean only.', price: 18.00, imageUrl: 'https://placehold.co/200x200/44403c/fcfcf5?text=Beans' },
            { id: 9, category: 'Merchandise', name: 'Minimalist Mug', description: 'Ceramic matte black design.', price: 15.00, imageUrl: 'https://placehold.co/200x200/44403c/fcfcf5?text=Mug' },
        ];

        const categories = ['Festive Specials', 'Drinks', 'Food', 'Merchandise', 'Coffee At Home', 'Ready to Eat'];
        let activeCategory = 'Drinks'; 

        // --- DOM Element Selection ---
        const mobileMenu = document.getElementById('mobile-menu');
        const menuButton = document.getElementById('menu-button');
        const fullMenuModal = document.getElementById('full-menu-modal');

        // Auth Elements
        const authModal = document.getElementById('auth-modal');
        const dynamicAuthButton = document.getElementById('dynamic-auth-button'); 
        const mobileAuthButton = document.getElementById('mobile-auth-button');

        // Page Content Elements 
        const mainCafeContent = document.getElementById('main-cafe-content');
        const giftingSection = document.getElementById('gifting-section');
        const cafeHeroContent = document.getElementById('cafe-hero-content');
        const giftingHeroContent = document.getElementById('gifting-hero-content');
        const openGiftingButton = document.getElementById('open-gifting-button');
        const backToCafeButton = document.getElementById('back-to-cafe-button');
        const logoButton = document.getElementById('logo-button');

        // Order entry points (Menu Modals)
        const desktopOrderButton = document.getElementById('desktop-order-button');
        const mobileOrderButton = document.getElementById('mobile-order-button');
        const openMenuCtaButton = document.getElementById('open-menu-cta');


        // Menu elements
        const categoryTabsContainer = document.getElementById('category-tabs');
        const productGrid = document.getElementById('product-grid');
        const menuCategoryTitle = document.getElementById('menu-category-title');
        const cartBadge = document.getElementById('cart-badge');
        const cartSummaryFooter = document.getElementById('cart-summary-footer');
        const cartCountFooter = document.getElementById('cart-count-footer'); 
        const checkoutButton = document.getElementById('checkout-button');

        // Ordering Elements
        const successModal = document.getElementById('success-modal');

        let isLoginView = true; 

        // --- UTILITY FUNCTIONS ---

        function isValidEmail(email) {
            const re = /\S+@\S+\.\S+/;
            return re.test(email);
        }

        // --- CART LOGIC ---
        function calculateCartTotal() {
            return cartItems.reduce((total, item) => total + item.price, 0);
        }

        function addToCart(itemId) {
            const item = menuData.find(p => p.id == itemId); 
            if (item) {
                cartItems.push(item);
                updateCartUI();
                console.log(`Item ${item.name} added to cart. Total items: ${cartItems.length}, Total: $${calculateCartTotal().toFixed(2)}`);
            }
        }

        function updateCartUI() {
            const totalItems = cartItems.length;
            const totalAmount = calculateCartTotal();
            const formattedTotal = totalAmount.toFixed(2);

            cartBadge.textContent = totalItems;
            cartCountFooter.innerHTML = `${totalItems} Items &bull; <span class="text-brand-accent">$${formattedTotal}</span>`;

            if (totalItems > 0) {
                cartBadge.classList.remove('opacity-0');
                cartBadge.classList.add('opacity-100');
                cartSummaryFooter.classList.remove('hidden');
                checkoutButton.disabled = false;
            } else {
                cartBadge.classList.remove('opacity-100');
                cartBadge.classList.add('opacity-0');
                cartSummaryFooter.classList.add('hidden');
                checkoutButton.disabled = true;
            }
        }

        // --- UI RENDERING FUNCTIONS ---

        function renderCategoryTabs() {
            categoryTabsContainer.innerHTML = '';
            categories.forEach(cat => {
                const isActive = cat === activeCategory;
                const button = document.createElement('button');
                button.textContent = cat;
                button.className = `px-4 py-2 text-sm font-semibold rounded-full transition duration-200 ${
                    isActive 
                    ? 'bg-brand-dark text-white shadow-lg' 
                    : 'text-brand-text hover:bg-stone-100'
                }`;
                button.addEventListener('click', () => {
                    activeCategory = cat;
                    renderCategoryTabs();
                    renderMenu(cat);
                });
                categoryTabsContainer.appendChild(button);
            });
        }

        function renderMenu(category) {
            productGrid.innerHTML = '';
            menuCategoryTitle.textContent = category;

            const filteredProducts = category === 'Festive Specials' 
                ? menuData.filter(p => p.category === 'Drinks' || p.category === 'Food')
                : menuData.filter(p => p.category === category);

            if (filteredProducts.length === 0) {
                productGrid.innerHTML = `<p class="text-xl text-center col-span-full py-10 text-brand-text/70">No items available in this category yet. Check back soon!</p>`;
                return;
            }

            filteredProducts.forEach(item => {
                const productCard = document.createElement('div');
                productCard.className = 'bg-white rounded-xl shadow-lg flex flex-col overflow-hidden transition duration-300 hover:shadow-xl hover:ring-2 ring-brand-accent/50';
                
                const placeholderUrl = `https://placehold.co/200x200/${item.category === 'Drinks' ? '25211e' : 'fcfcf5'}/${item.category === 'Drinks' ? 'f59e0b' : '44403c'}?text=${item.name.split(' ').join('+')}`;

                productCard.innerHTML = `
                    <div class="h-40 bg-gray-100 flex items-center justify-center">
                        <img src="${placeholderUrl}" alt="${item.name}" class="w-full h-full object-cover rounded-t-xl">
                    </div>
                    <div class="p-4 flex-grow flex flex-col">
                        <h4 class="text-lg font-bold text-brand-dark mb-1">${item.name}</h4>
                        <p class="text-sm text-brand-text/80 mb-3 flex-grow">${item.description}</p>
                        <div class="flex justify-between items-center pt-2">
                            <span class="text-xl font-extrabold text-brand-accent">$${item.price.toFixed(2)}</span>
                            <button data-id="${item.id}" class="add-item-btn px-4 py-2 text-sm font-bold text-white bg-brand-green rounded-full hover:bg-green-700 transition duration-300">
                                Add Item
                            </button>
                        </div>
                    </div>
                `;
                productGrid.appendChild(productCard);
            });
            
            productGrid.querySelectorAll('.add-item-btn').forEach(button => {
                button.addEventListener('click', (e) => {
                    e.stopPropagation(); 
                    const itemId = e.currentTarget.getAttribute('data-id');
                    addToCart(itemId);
                });
            });
        }

        function updateAuthUI() {
            const authIcon = dynamicAuthButton.querySelector('#auth-icon');
            const authText = dynamicAuthButton.querySelector('#auth-text');

            if (isLoggedIn) {
                const displayName = userEmail.split('@')[0];
                
                dynamicAuthButton.classList.remove('p-2', 'border-brand-dark/20');
                dynamicAuthButton.classList.add('px-3', 'py-1');
                
                authText.textContent = displayName;
                authText.classList.remove('hidden');
                
                mobileAuthButton.textContent = `Logout (${displayName})`;
            } else {
                dynamicAuthButton.classList.add('p-2', 'border-brand-dark/20');
                dynamicAuthButton.classList.remove('px-3', 'py-1');
                
                authText.textContent = 'Login';
                authText.classList.add('hidden');
                authIcon.classList.remove('hidden');

                mobileAuthButton.textContent = 'Login / Sign Up';
            }
        }

        function simulateLogin(email) {
            isLoggedIn = true;
            userEmail = email;
            updateAuthUI();
            closeModal(authModal);
        }

        function simulateLogout() {
            isLoggedIn = false;
            userEmail = '';
            updateAuthUI();
        }

        // --- MODAL & UI FUNCTIONS ---

        function openModal(modal) {
            modal.classList.remove('hidden');
            modal.classList.remove('modal-exit');
            modal.classList.add('modal-enter-active');
            document.body.style.overflow = 'hidden'; 
            
            if (modal.id === 'full-menu-modal') {
                renderCategoryTabs();
                renderMenu(activeCategory);
                updateCartUI(); 
            }
        }

        function closeModal(modal) {
            modal.classList.remove('modal-enter-active');
            modal.classList.add('modal-exit-active');
            document.body.style.overflow = ''; 

            setTimeout(() => {
                modal.classList.add('hidden');
                modal.classList.remove('modal-exit-active');
                if (modal.id === 'auth-modal') {
                    document.getElementById('auth-error-message').classList.add('hidden'); 
                }
            }, 300);
        }

        // NEW FUNCTION: Toggles between Cafe and Gifting view
        function toggleGiftingView(isGifting) {
            isGiftingView = isGifting;

            if (isGifting) {
                // Switch to Gifting View
                mainCafeContent.classList.add('hidden');
                giftingSection.classList.remove('hidden');
                cafeHeroContent.classList.add('hidden');
                giftingHeroContent.classList.remove('hidden');
            } else {
                // Switch back to Cafe View
                mainCafeContent.classList.remove('hidden');
                giftingSection.classList.add('hidden');
                cafeHeroContent.classList.remove('hidden');
                giftingHeroContent.classList.add('hidden');
            }
            // Scroll to the top of the new content area
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
        
        // --- ORDER FLOW HANDLERS ---
        
        // This handler is ONLY for the buttons that open the ORDER MODAL (Order, View Full Menu)
        function handleModalOrderClick(e) {
            e.preventDefault(); 
            openModal(fullMenuModal);
            mobileMenu.classList.add('hidden'); 
        }

        function handleCheckout(e) {
             e.preventDefault();
            if (cartItems.length === 0) return;

            closeModal(fullMenuModal);
            
            setTimeout(() => {
                openModal(successModal);
                cartItems = []; 
                updateCartUI();
            }, 50); 
        }

        function openAuthModal() {
            openModal(authModal);
            showLoginView();
        }

        function toggleAuthView() {
            isLoginView = !isLoginView;
            if (isLoginView) {
                showLoginView();
            } else {
                showSignupView();
            }
            document.getElementById('auth-error-message').classList.add('hidden'); 
        }

        function showLoginView() {
            document.getElementById('auth-title').textContent = 'Login';
            document.getElementById('login-form').classList.remove('hidden');
            document.getElementById('signup-form').classList.add('hidden');
            document.getElementById('auth-toggle-button').textContent = 'New user? Create an account.';
            isLoginView = true;
        }

        function showSignupView() {
            document.getElementById('auth-title').textContent = 'Sign Up';
            document.getElementById('login-form').classList.add('hidden');
            document.getElementById('signup-form').classList.remove('hidden');
            document.getElementById('auth-toggle-button').textContent = 'Already have an account? Login.';
            isLoginView = false;
        }
        
        // --- FORM HANDLERS (MOCK) ---

        function handleSignup(e) {
            e.preventDefault();
            const email = document.getElementById('signup-email').value;
            const password = document.getElementById('signup-password').value;
            
            const authErrorMessage = document.getElementById('auth-error-message');
            authErrorMessage.classList.add('hidden');
            
            if (!isValidEmail(email)) {
                authErrorMessage.textContent = "Please enter a valid email address.";
                authErrorMessage.classList.remove('hidden');
                return;
            }
            if (password.length < 6) {
                authErrorMessage.textContent = "Password must be at least 6 characters.";
                authErrorMessage.classList.remove('hidden');
                return;
            }
            
            simulateLogin(email);
        }

        function handleLogin(e) {
            e.preventDefault();
            const email = document.getElementById('login-email').value;

            const authErrorMessage = document.getElementById('auth-error-message');
            authErrorMessage.classList.add('hidden');
            
            if (!isValidEmail(email)) {
                authErrorMessage.textContent = "Please enter a valid email address.";
                authErrorMessage.classList.remove('hidden');
                return;
            }
            simulateLogin(email);
        }


        // --- EVENT LISTENERS ---

        // Mobile Menu Toggle
        menuButton.addEventListener('click', function() {
            mobileMenu.classList.toggle('hidden');
        });

        // Hide mobile menu when a link is clicked
        mobileMenu.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', function() {
                mobileMenu.classList.add('hidden');
            });
        });

        // NEW HANDLER: Button to switch to Gifting page
        openGiftingButton.addEventListener('click', (e) => {
            e.preventDefault();
            toggleGiftingView(true); // Switch to Gifting content
        });

        // NEW HANDLER: Button to switch back to Cafe page
        backToCafeButton.addEventListener('click', (e) => {
            e.preventDefault();
            toggleGiftingView(false); // Switch back to Cafe content
        });

        // NEW HANDLER: Logo to switch back to Cafe page
        logoButton.addEventListener('click', (e) => {
            e.preventDefault();
            toggleGiftingView(false); // Always return to Cafe view
        });

        // Existing Handlers for ORDER MODAL (These still open the modal correctly)
        desktopOrderButton.addEventListener('click', handleModalOrderClick);
        mobileOrderButton.addEventListener('click', handleModalOrderClick);
        openMenuCtaButton.addEventListener('click', handleModalOrderClick); // "View Full Menu" button


        // Menu Modal Action: Close
        document.getElementById('close-menu-modal').addEventListener('click', () => closeModal(fullMenuModal));
        fullMenuModal.addEventListener('click', (event) => {
            if (event.target === fullMenuModal) closeModal(fullMenuModal);
        });

        // Checkout Button
        checkoutButton.addEventListener('click', handleCheckout);

        // Success Modal Action: Close
        document.getElementById('close-success-modal').addEventListener('click', () => closeModal(successModal));
        successModal.addEventListener('click', (event) => {
            if (event.target === successModal) closeModal(successModal);
        });


        // Auth Modal Listeners
        document.getElementById('close-auth-modal').addEventListener('click', () => closeModal(authModal));
        document.getElementById('auth-toggle-button').addEventListener('click', toggleAuthView);
        document.getElementById('login-form').addEventListener('submit', handleLogin);
        document.getElementById('signup-form').addEventListener('submit', handleSignup);
        authModal.addEventListener('click', (event) => {
            if (event.target === authModal) closeModal(authModal);
        });

        // Consolidated click handler for the main auth buttons (Desktop & Mobile)
        function handleAuthButtonClick() {
            if (isLoggedIn) {
                simulateLogout();
            } else {
                openAuthModal();
            }
            mobileMenu.classList.add('hidden');
        }

        dynamicAuthButton.addEventListener('click', handleAuthButtonClick);
        mobileAuthButton.addEventListener('click', handleAuthButtonClick);


        // Close ANY modal on escape key
        document.addEventListener('keydown', function(event) {
            if (event.key === 'Escape') {
                if (!fullMenuModal.classList.contains('hidden')) {
                    closeModal(fullMenuModal);
                }
                if (!authModal.classList.contains('hidden')) {
                    closeModal(authModal);
                }
                if (!successModal.classList.contains('hidden')) {
                    closeModal(successModal);
                }
            }
        });

        // Initial UI update
        updateAuthUI();
        updateCartUI();