'use strict';

// === Existing Code ===
// modal variables
const modal = document.querySelector('[data-modal]');
const modalCloseBtn = document.querySelector('[data-modal-close]');
const modalCloseOverlay = document.querySelector('[data-modal-overlay]');

// modal function
const modalCloseFunc = function () { modal.classList.add('closed') }

// modal eventListener
modalCloseOverlay.addEventListener('click', modalCloseFunc);
modalCloseBtn.addEventListener('click', modalCloseFunc);

// notification toast removed

// mobile menu variables
const mobileMenuOpenBtn = document.querySelectorAll('[data-mobile-menu-open-btn]');
const mobileMenu = document.querySelectorAll('[data-mobile-menu]');
const mobileMenuCloseBtn = document.querySelectorAll('[data-mobile-menu-close-btn]');
const overlay = document.querySelector('[data-overlay]');

for (let i = 0; i < mobileMenuOpenBtn.length; i++) {
  const mobileMenuCloseFunc = function () {
    mobileMenu[i].classList.remove('active');
    overlay.classList.remove('active');
  }
  mobileMenuOpenBtn[i].addEventListener('click', function () {
    mobileMenu[i].classList.add('active');
    overlay.classList.add('active');
  });
  mobileMenuCloseBtn[i].addEventListener('click', mobileMenuCloseFunc);
  overlay.addEventListener('click', mobileMenuCloseFunc);
}

// accordion variables
const accordionBtn = document.querySelectorAll('[data-accordion-btn]');
const accordion = document.querySelectorAll('[data-accordion]');

for (let i = 0; i < accordionBtn.length; i++) {
  accordionBtn[i].addEventListener('click', function () {
    const clickedBtn = this.nextElementSibling.classList.contains('active');
    for (let i = 0; i < accordion.length; i++) {
      if (clickedBtn) break;
      if (accordion[i].classList.contains('active')) {
        accordion[i].classList.remove('active');
        accordionBtn[i].classList.remove('active');
      }
    }
    this.nextElementSibling.classList.toggle('active');
    this.classList.toggle('active');
  });
}

'use strict';

// === Existing Code (modal, menu, accordion) remains unchanged ===

// === CART SYSTEM ===
let cart = [];
const bagBtn = document.querySelector('.cart-btn');
const cartCountEl = bagBtn.querySelector('.count');
const cartDropdown = document.getElementById('cartDropdown');

// Local Storage functions
function saveCartToStorage() {
  localStorage.setItem('cart', JSON.stringify(cart));
}

function loadCartFromStorage() {
  const savedCart = localStorage.getItem('cart');
  if (savedCart) {
    cart = JSON.parse(savedCart);
  }
}

// Load cart from localStorage on page load
loadCartFromStorage();

// Update UI after loading cart from localStorage
updateCartUI();

function updateCartUI() {
  cartCountEl.textContent = cart.reduce((a, c) => a + c.qty, 0);
  
  // Save cart to localStorage whenever UI is updated
  saveCartToStorage();
  
  // Create cart header
  const cartHeader = `
    <div class="cart-header">
      <h3>Shopping Cart</h3>
      <div class="cart-count">${cart.reduce((a, c) => a + c.qty, 0)} items</div>
    </div>
  `;
  
  if (cart.length === 0) {
    cartDropdown.innerHTML = `
      ${cartHeader}
      <div class="empty-cart">Your cart is empty</div>
      <div class="cart-footer">
        <div class="cart-actions">
          <button class="cart-btn complete-shopping-btn" onclick="closeCart()">Continue Shopping</button>
        </div>
      </div>
    `;
    return;
  }
  
  const itemsHTML = cart.map(item => `
    <div class="cart-item" data-id="${item.id}">
      <img src="${item.img}" alt="${item.name}">
      <div class="cart-item-details">
        <h4>${item.name}</h4>
        <div class="price">$${item.price.toFixed(2)}</div>
      </div>
      <div class="cart-item-actions">
        <button class="decrease" data-id="${item.id}">-</button>
        <span class="quantity">${item.qty}</span>
        <button class="increase" data-id="${item.id}">+</button>
        <button class="remove" data-id="${item.id}">×</button>
      </div>
    </div>
  `).join('');

  const subtotal = cart.reduce((sum, i) => sum + i.price * i.qty, 0);
  
  cartDropdown.innerHTML = `
    ${cartHeader}
    <div class="cart-items">${itemsHTML}</div>
    <div class="cart-footer">
      <div class="cart-subtotal">
        <span>Subtotal</span>
        <span>$${subtotal.toFixed(2)}</span>
      </div>
      <div class="cart-actions">
        <button class="cart-btn clear-cart-btn" onclick="clearCart()">Clear All</button>
        <button class="cart-btn complete-shopping-btn" onclick="closeCart()">Complete Shopping</button>
      </div>
    </div>
  `;
}

function addToCart(product) {
  const exists = cart.find(item => item.id === product.id);
  if (exists) {
    exists.qty++;
  } else {
    cart.push({ ...product, qty: 1 });
  }
  updateCartUI();
  // Don't open cart when adding items from shopping (product pages)
}

function addToCartFromCart(product) {
  const exists = cart.find(item => item.id === product.id);
  if (exists) {
    exists.qty++;
  } else {
    cart.push({ ...product, qty: 1 });
  }
  updateCartUI();
  // Open cart when adding items from within the cart
  cartDropdown.classList.add('active');
}

function clearCart() {
  cart = [];
  localStorage.removeItem('cart'); // Clear from localStorage
  updateCartUI();
  // Open cart after clearing (since this is done from within cart)
  cartDropdown.classList.add('active');
}

function closeCart() {
  cartDropdown.classList.remove('active');
}

// Notification system removed

// Note: Add-to-cart functionality is handled by the global click listener below


// cart actions (delegation)
cartDropdown.addEventListener('click', (e) => {
  const id = e.target.dataset.id;
  const cartItem = e.target.closest('.cart-item');
  
  if (e.target.classList.contains('increase')) {
    const item = cart.find(p => p.id === id);
    if (item) {
      item.qty++;
      // Add animation class
      if (cartItem) {
        cartItem.classList.add('adding');
        setTimeout(() => cartItem.classList.remove('adding'), 1000);
      }
      // Open cart when increasing quantity from within cart
      cartDropdown.classList.add('active');
    }
  }
  
  if (e.target.classList.contains('decrease')) {
    const item = cart.find(p => p.id === id);
    if (item && item.qty > 1) {
      item.qty--;
      // Open cart when decreasing quantity from within cart
      cartDropdown.classList.add('active');
    } else {
      // Remove item with animation
      if (cartItem) {
        cartItem.classList.add('removing');
        setTimeout(() => {
          cart = cart.filter(p => p.id !== id);
          updateCartUI();
          // Open cart when deleting items from within cart
          cartDropdown.classList.add('active');
        }, 300);
        return;
      }
    }
  }
  
  if (e.target.classList.contains('remove')) {
    // Remove item with animation
    if (cartItem) {
      cartItem.classList.add('removing');
      setTimeout(() => {
        cart = cart.filter(p => p.id !== id);
        updateCartUI();
        // Open cart when deleting items from within cart
        cartDropdown.classList.add('active');
      }, 300);
      return;
    }
  }
  
  updateCartUI();
});

// toggle dropdown
bagBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  cartDropdown.classList.toggle('active');
});

// Close cart when clicking outside (but not when interacting with cart items)
document.addEventListener('click', (e) => {
  if (!cartDropdown.contains(e.target) && !bagBtn.contains(e.target) && 
      !e.target.classList.contains('increase') && 
      !e.target.classList.contains('decrease') && 
      !e.target.classList.contains('remove')) {
    cartDropdown.classList.remove('active');
  }
});
// === SEARCH FUNCTIONALITY ===
const searchField = document.querySelector('.search-field');
const searchBtn = document.querySelector('.search-btn');

function filterProducts(searchTerm) {
  const showcases = document.querySelectorAll('.showcase');
  const searchLower = searchTerm.toLowerCase().trim();
  
  showcases.forEach(showcase => {
    const title = showcase.querySelector('.showcase-title')?.innerText.toLowerCase() || '';
    const category = showcase.querySelector('.showcase-category')?.innerText.toLowerCase() || '';
    
    // Check if search term matches product name or category
    const matches = title.includes(searchLower) || category.includes(searchLower);
    
    if (matches) {
      showcase.style.display = 'block';
    } else {
      showcase.style.display = 'none';
    }
  });
}

function clearSearch() {
  const showcases = document.querySelectorAll('.showcase');
  showcases.forEach(showcase => {
    showcase.style.display = 'block';
  });
  searchField.value = '';
}

// Search event listeners
searchField.addEventListener('input', (e) => {
  const searchTerm = e.target.value;
  if (searchTerm.trim() === '') {
    clearSearch();
  } else {
    filterProducts(searchTerm);
  }
});

searchBtn.addEventListener('click', (e) => {
  e.preventDefault();
  const searchTerm = searchField.value;
  if (searchTerm.trim() !== '') {
    filterProducts(searchTerm);
  } else {
    clearSearch();
  }
});

// Clear search when pressing Escape
searchField.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    clearSearch();
  }
});

// === AUTH POPUP FUNCTIONALITY ===
const profileBtn = document.getElementById('profileBtn');
const authPopup = document.getElementById('authPopup');
const authPopupOverlay = document.getElementById('authPopupOverlay');
const authCloseBtn = document.getElementById('authCloseBtn');
const showSignup = document.getElementById('showSignup');
const showLogin = document.getElementById('showLogin');
const loginForm = document.getElementById('loginForm');
const signupForm = document.getElementById('signupForm');

// Open popup when clicking profile button
profileBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  authPopup.classList.add('active');
  document.body.style.overflow = 'hidden'; // Prevent background scrolling
});

// Close popup functions
function closeAuthPopup() {
  authPopup.classList.remove('active');
  document.body.style.overflow = ''; // Restore scrolling
}

// Close popup event listeners
authCloseBtn.addEventListener('click', closeAuthPopup);
authPopupOverlay.addEventListener('click', closeAuthPopup);

// Close popup when pressing Escape
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && authPopup.classList.contains('active')) {
    closeAuthPopup();
  }
});

// Switch between login and signup forms
showSignup.addEventListener('click', (e) => {
  e.preventDefault();
  loginForm.classList.remove('active');
  signupForm.classList.add('active');
});

showLogin.addEventListener('click', (e) => {
  e.preventDefault();
  signupForm.classList.remove('active');
  loginForm.classList.add('active');
});

// Form submission handlers
const loginFormElement = loginForm.querySelector('form');
const signupFormElement = signupForm.querySelector('form');

loginFormElement.addEventListener('submit', (e) => {
  e.preventDefault();
  // Add your login logic here
  console.log('Login form submitted');
  // For demo purposes, just close the popup
  closeAuthPopup();
});

signupFormElement.addEventListener('submit', (e) => {
  e.preventDefault();
  // Add your signup logic here
  console.log('Signup form submitted');
  // For demo purposes, just close the popup
  closeAuthPopup();
});

// Social login buttons
const socialBtns = document.querySelectorAll('.social-btn');
socialBtns.forEach(btn => {
  btn.addEventListener('click', (e) => {
    e.preventDefault();
    const provider = btn.classList.contains('google-btn') ? 'Google' : 'Facebook';
    console.log(`${provider} login clicked`);
    // Add your social login logic here
  });
});

// global click listener for dynamically existing buttons
document.addEventListener('click', (e) => {
  if (e.target.classList.contains('add-cart-btn')) {
    const showcase = e.target.closest('.showcase');
    if (!showcase) return;

    const name = showcase.querySelector('.showcase-title')?.innerText.trim() || "Unnamed";
    const price = parseFloat(showcase.querySelector('.price')?.innerText.replace('$','')) || 0;
    const img = showcase.querySelector('.showcase-img')?.src || "";

    addToCart({ id: name, name, price, img });
    
    // Add button animation
    e.target.style.transform = 'scale(0.95)';
    setTimeout(() => {
      e.target.style.transform = 'scale(1)';
    }, 150);
  }
});
