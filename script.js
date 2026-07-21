const cart = new Map();

function escHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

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

  if (!entries.length) {
    cartItems.innerHTML = '<p class="empty">No tickets selected yet.</p>';
    return;
  }

  cartItems.innerHTML = entries
    .map(
      (item) => `
      <div class="cart-item">
        <strong>${escHtml(item.name)}</strong>
        <p>$${item.price.toFixed(2)}</p>
        <div class="qty-controls">
          <button data-action="decrease" data-name="${escHtml(item.name)}" aria-label="Decrease quantity for ${escHtml(item.name)}">−</button>
          <span>${item.qty}</span>
          <button data-action="increase" data-name="${escHtml(item.name)}" aria-label="Increase quantity for ${escHtml(item.name)}">+</button>
          <button data-action="remove" data-name="${escHtml(item.name)}" aria-label="Remove ${escHtml(item.name)}">✕</button>
        </div>
      </div>`
    )
    .join('');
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
});

closeCart.addEventListener('click', () => {
  cartPanel.classList.remove('open');
  cartPanel.setAttribute('aria-hidden', 'true');
});

document.querySelectorAll('.add-cart').forEach((button) => {
  button.addEventListener('click', () => {
    const name = button.dataset.name;
    const price = Number(button.dataset.price);
    addToCart(name, price);
    cartPanel.classList.add('open');
    cartPanel.setAttribute('aria-hidden', 'false');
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
