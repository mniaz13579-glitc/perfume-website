// Initialize cart state from LocalStorage
let cart = JSON.parse(localStorage.getItem('perfume_cart')) || [];

// Run when DOM loads
document.addEventListener('DOMContentLoaded', () => {
    updateCartCount();
    
    // Check which page layout is currently rendered
    if (document.querySelector('.product-grid')) {
        initShopPage();
    }
    
    if (document.getElementById('cart-items-container')) {
        renderCartPage();
    }

    if (document.getElementById('checkout-summary-items')) {
        renderCheckoutPage();
    }
});

// Update global cart badge count
function updateCartCount() {
    const cartCountElements = document.querySelectorAll('#cart-count');
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCountElements.forEach(el => el.textContent = totalItems);
}

// Save cart data to memory
function saveCart() {
    localStorage.setItem('perfume_cart', JSON.stringify(cart));
    updateCartCount();
}

// --- SHOP PAGE FUNCTIONS ---
function initShopPage() {
    const addButtons = document.querySelectorAll('.add-to-cart-btn');
    addButtons.forEach(button => {
        button.addEventListener('click', (e) => {
            const card = e.target.closest('.product-card');
            const id = card.getAttribute('data-id');
            const name = card.getAttribute('data-name');
            const price = parseFloat(card.getAttribute('data-price'));
            const img = card.getAttribute('data-img');
            
            addToCart(id, name, price, img);
            
            const originalText = e.target.textContent;
            e.target.textContent = 'Added!';
            e.target.style.backgroundColor = '#555';
            setTimeout(() => {
                e.target.textContent = originalText;
                e.target.style.backgroundColor = '#000';
            }, 1000);
        });
    });
}

function addToCart(id, name, price, img) {
    const existingItem = cart.find(item => item.id === id);
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({ id, name, price, img, quantity: 1 });
    }
    saveCart();
}

// --- CART PAGE FUNCTIONS ---
function renderCartPage() {
    const container = document.getElementById('cart-items-container');
    const summarySection = document.getElementById('cart-summary');
    
    if (cart.length === 0) {
        container.innerHTML = `<p style="text-align:center; padding: 40px 0; color: #777;">Your cart is currently empty.</p>`;
        summarySection.style.display = 'none';
        return;
    }
    
    summarySection.style.display = 'block';
    container.innerHTML = '';
    
    let total = 0;
    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;
        
        container.innerHTML += `
            <div class="cart-item">
                <img src="${item.img}" alt="${item.name}">
                <div class="cart-item-info">
                    <h4>${item.name}</h4>
                    <p>Price: $${item.price.toFixed(2)}</p>
                    <p>Qty: ${item.quantity}</p>
                    <button class="remove-btn" onclick="removeFromCart('${item.id}')">Remove</button>
                </div>
                <div class="cart-item-price">
                    <strong>$${itemTotal.toFixed(2)}</strong>
                </div>
            </div>
        `;
    });
    
    document.getElementById('cart-total-price').textContent = total.toFixed(2);
    
    // Change simple check-out alert from before to direct location shift
    const checkoutBtn = document.querySelector('.checkout-btn');
    if(checkoutBtn) {
        checkoutBtn.setAttribute('onclick', "window.location.href='checkout.html'");
    }
}

window.removeFromCart = function(id) {
    cart = cart.filter(item => item.id !== id);
    saveCart();
    renderCartPage();
};

// --- CHECKOUT PAGE FUNCTIONS ---
function renderCheckoutPage() {
    const container = document.getElementById('checkout-summary-items');
    if (cart.length === 0) {
        // Redirect back to shop if they try to access empty checkout page manually
        window.location.href = 'index.html';
        return;
    }

    container.innerHTML = '';
    let total = 0;

    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;

        container.innerHTML += `
            <div class="summary-checkout-item">
                <span>${item.name} <strong>(x${item.quantity})</strong></span>
                <span>$${itemTotal.toFixed(2)}</span>
            </div>
        `;
    });

    document.getElementById('summary-subtotal').textContent = total.toFixed(2);
    document.getElementById('summary-total').textContent = total.toFixed(2);
}

// Toggles visibility between credit card fields and PayPal description
window.togglePaymentFields = function(showCard) {
    const cardFields = document.getElementById('credit-card-fields');
    const paypalMessage = document.getElementById('paypal-message');
    
    const cardInputs = cardFields.querySelectorAll('input');

    if (showCard) {
        cardFields.style.display = 'block';
        paypalMessage.style.display = 'none';
        cardInputs.forEach(input => input.required = true);
    } else {
        cardFields.style.display = 'none';
        paypalMessage.style.display = 'block';
        cardInputs.forEach(input => {
            input.required = false;
            input.value = ''; // clear values if switched
        });
    }
};

// Form interception logic
window.handleOrderSubmit = function(event) {
    event.preventDefault(); // Stop standard page reloads
    
    alert('✨ Order Placed Successfully! Thank you for shopping with Scents N Stories');
    
    // Wipe local storage cart clean after purchase
    cart = [];
    saveCart();
    
    // Return user back to main marketplace screen
    window.location.href = 'index.html';
};