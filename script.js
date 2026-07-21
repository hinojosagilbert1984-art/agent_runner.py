const cart = new Map();

const menuToggle = document.getElementById('menuToggle');
const mainNav = document.getElementById('mainNav');
const cartTrigger = document.getElementById('cartTrigger');
const closeCart = document.getElementById('closeCart');
const cartPanel = document.getElementById('cartPanel');
const cartItems = document.getElementById('cartItems');
const cartTotal = document.getElementById('cartTotal');
const cartCount = document.getElementById('cartCount');

function createCartButton(action, name, label, text) {
  const button = document.createElement('button');
  button.dataset.action = action;
  button.dataset.name = name;
  button.setAttribute('aria-label', label);
  button.textContent = text;
  return button;
}

function createCartItem(item) {
  const wrapper = document.createElement('div');
  wrapper.className = 'cart-item';

  const title = document.createElement('strong');
  title.textContent = item.name;

  const price = document.createElement('p');
  price.textContent = `$${item.price.toFixed(2)}`;

  const controls = document.createElement('div');
  controls.className = 'qty-controls';

  controls.append(
    createCartButton('decrease', item.name, `Decrease quantity for ${item.name}`, 'Decrease')
  );

  const qty = document.createElement('span');
  qty.textContent = item.qty;
  controls.append(qty);

  controls.append(
    createCartButton('increase', item.name, `Increase quantity for ${item.name}`, 'Increase'),
    createCartButton('remove', item.name, `Remove ${item.name}`, 'Remove')
  );

  wrapper.append(title, price, controls);
  return wrapper;
}

function updateCartView() {
  const entries = [...cart.values()];
  const totalQty = entries.reduce((sum, item) => sum + item.qty, 0);
  const totalPrice = entries.reduce((sum, item) => sum + item.qty * item.price, 0);

  cartCount.textContent = totalQty;
  cartTotal.textContent = `$${totalPrice.toFixed(2)}`;

  if (!entries.length) {
    const emptyState = document.createElement('p');
    emptyState.className = 'empty';
    emptyState.textContent = 'No tickets selected yet.';
    cartItems.replaceChildren(emptyState);
    return;
  }

  cartItems.replaceChildren(...entries.map(createCartItem));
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
