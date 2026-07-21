const cart = new Map();

const menuToggle = document.getElementById('menuToggle');
const mainNav = document.getElementById('mainNav');
const cartTrigger = document.getElementById('cartTrigger');
const closeCart = document.getElementById('closeCart');
const cartPanel = document.getElementById('cartPanel');
const cartItems = document.getElementById('cartItems');
const cartTotal = document.getElementById('cartTotal');
const cartCount = document.getElementById('cartCount');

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

cartTrigger.addEventListener('click', () => {
  cartPanel.classList.add('open');
  cartPanel.setAttribute('aria-hidden', 'false');
  cartTrigger.setAttribute('aria-expanded', 'true');
});

closeCart.addEventListener('click', () => {
  cartPanel.classList.remove('open');
  cartPanel.setAttribute('aria-hidden', 'true');
  cartTrigger.setAttribute('aria-expanded', 'false');
});

document.querySelectorAll('.add-cart').forEach((button) => {
  button.addEventListener('click', () => {
    const name = button.dataset.name;
    const price = Number(button.dataset.price);
    addToCart(name, price);
    cartPanel.classList.add('open');
    cartPanel.setAttribute('aria-hidden', 'false');
    cartTrigger.setAttribute('aria-expanded', 'true');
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

updateCartView();
