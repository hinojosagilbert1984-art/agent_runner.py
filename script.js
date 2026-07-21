const cart = new Map();

const menuToggle = document.getElementById('menuToggle');
const mainNav = document.getElementById('mainNav');
const cartTrigger = document.getElementById('cartTrigger');
const closeCart = document.getElementById('closeCart');
const cartPanel = document.getElementById('cartPanel');
const cartOverlay = document.getElementById('cartOverlay');
const cartItems = document.getElementById('cartItems');
const cartTotal = document.getElementById('cartTotal');
const cartCount = document.getElementById('cartCount');
const toast = document.getElementById('toast');
const contactForm = document.getElementById('contactForm');

let toastTimer;

function showToast(message) {
  clearTimeout(toastTimer);
  toast.classList.remove('show');
  // Force a reflow so screen readers detect the content change in the aria-live region
  // eslint-disable-next-line no-unused-expressions
  toast.offsetHeight;
  toast.textContent = message;
  toast.classList.add('show');
  toastTimer = setTimeout(() => toast.classList.remove('show'), 3000);
}

function openCart() {
  cartPanel.classList.add('open');
  cartPanel.setAttribute('aria-hidden', 'false');
  cartOverlay.classList.add('open');
  cartTrigger.setAttribute('aria-expanded', 'true');
}

function closeCartPanel() {
  cartPanel.classList.remove('open');
  cartPanel.setAttribute('aria-hidden', 'true');
  cartOverlay.classList.remove('open');
  cartTrigger.setAttribute('aria-expanded', 'false');
}

function updateCartView() {
  const entries = [...cart.values()];
  const totalQty = entries.reduce((sum, item) => sum + item.qty, 0);
  const totalPrice = entries.reduce((sum, item) => sum + item.qty * item.price, 0);

  cartCount.textContent = totalQty;
  cartTotal.textContent = `$${totalPrice.toFixed(2)}`;

  cartItems.innerHTML = '';

  if (!entries.length) {
    const p = document.createElement('p');
    p.className = 'empty';
    p.textContent = 'No tickets selected yet.';
    cartItems.appendChild(p);
    return;
  }

  entries.forEach((item) => {
    const div = document.createElement('div');
    div.className = 'cart-item';

    const strong = document.createElement('strong');
    strong.textContent = item.name;

    const p = document.createElement('p');
    p.textContent = `$${item.price.toFixed(2)}`;

    const qtyControls = document.createElement('div');
    qtyControls.className = 'qty-controls';

    const decreaseBtn = document.createElement('button');
    decreaseBtn.dataset.action = 'decrease';
    decreaseBtn.dataset.name = item.name;
    decreaseBtn.setAttribute('aria-label', 'Decrease quantity');
    decreaseBtn.textContent = '−';

    const qtySpan = document.createElement('span');
    qtySpan.textContent = item.qty;

    const increaseBtn = document.createElement('button');
    increaseBtn.dataset.action = 'increase';
    increaseBtn.dataset.name = item.name;
    increaseBtn.setAttribute('aria-label', 'Increase quantity');
    increaseBtn.textContent = '+';

    const removeBtn = document.createElement('button');
    removeBtn.dataset.action = 'remove';
    removeBtn.dataset.name = item.name;
    removeBtn.setAttribute('aria-label', 'Remove item');
    removeBtn.textContent = '✕';

    qtyControls.append(decreaseBtn, qtySpan, increaseBtn, removeBtn);
    div.append(strong, p, qtyControls);
    cartItems.appendChild(div);
  });
}

function addToCart(name, price) {
  const existing = cart.get(name);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.set(name, { name, price, qty: 1 });
  }
  updateCartView();
}

menuToggle.addEventListener('click', () => {
  const isOpen = mainNav.classList.toggle('open');
  menuToggle.setAttribute('aria-expanded', String(isOpen));
});

mainNav.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    mainNav.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
  });
});

document.addEventListener('click', (event) => {
  if (
    mainNav.classList.contains('open') &&
    !mainNav.contains(event.target) &&
    !menuToggle.contains(event.target)
  ) {
    mainNav.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
  }
});

cartTrigger.addEventListener('click', openCart);
closeCart.addEventListener('click', closeCartPanel);
cartOverlay.addEventListener('click', closeCartPanel);

document.querySelectorAll('.add-cart').forEach((button) => {
  button.addEventListener('click', () => {
    const name = button.dataset.name;
    const price = Number(button.dataset.price);
    addToCart(name, price);
    openCart();
  });
});

cartItems.addEventListener('click', (event) => {
  const target = event.target;
  if (!(target instanceof HTMLElement)) return;

  const name = target.dataset.name;
  const action = target.dataset.action;
  if (!name || !action) return;

  const item = cart.get(name);
  if (!item) return;

  if (action === 'increase') item.qty += 1;
  if (action === 'decrease') item.qty -= 1;
  if (action === 'remove' || item.qty <= 0) cart.delete(name);

  updateCartView();
});

document.getElementById('checkoutBtn').addEventListener('click', () => {
  if (!cart.size) {
    showToast('Your cart is empty.');
    return;
  }
  cart.clear();
  updateCartView();
  closeCartPanel();
  showToast('🎟️ Order confirmed! Check your email for tickets.');
});

if (contactForm) {
  contactForm.addEventListener('submit', (event) => {
    event.preventDefault();
    contactForm.reset();
    showToast('✉️ Message sent! We\'ll get back to you shortly.');
  });
}

updateCartView();
