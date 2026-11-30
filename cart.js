// === КОРЗИНА ===
let cart = JSON.parse(localStorage.getItem('cart')) || [];

function saveCart() {
  localStorage.setItem('cart', JSON.stringify(cart));
  updateCartUI();
}

function addToCart(name, price, img) {
  const existing = cart.find(item => item.name === name);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ name, price, img, qty: 1 });
  }
  saveCart();
  alert(`«${name}» добавлено в корзину!`);
}

function removeFromCart(index) {
  cart.splice(index, 1);
  saveCart();
}

function changeQty(index, delta) {
  cart[index].qty += delta;
  if (cart[index].qty <= 0) {
    cart.splice(index, 1);
  }
  saveCart();
}

function updateCartUI() {
  const count = cart.reduce((sum, item) => sum + item.qty, 0);
  const cartCountEl = document.getElementById('cartCount');
  if (cartCountEl) cartCountEl.textContent = count;
  renderCartItems();
}

function renderCartItems() {
  const container = document.getElementById('cartItems');
  if (!container) return;
  
  if (cart.length === 0) {
    container.innerHTML = '<p class="empty-cart">Корзина пуста</p>';
  } else {
    container.innerHTML = cart.map((item, index) => `
      <div class="cart-item">
        <div class="cart-item-info">
          <h4>${item.name}</h4>
          <span class="price">${item.price}</span>
        </div>
        <div class="cart-item-controls">
          <button onclick="changeQty(${index}, -1)">−</button>
          <span class="qty">${item.qty}</span>
          <button onclick="changeQty(${index}, 1)">+</button>
        </div>
      </div>
    `).join('');
  }
  
  const total = cart.reduce((sum, item) => {
    const price = parseInt(item.price.replace(/\D/g, ''));
    return sum + price * item.qty;
  }, 0);
  
  const totalEl = document.getElementById('cartTotal');
  if (totalEl) totalEl.textContent = total + ' ₽';
}

function openCart() {
  document.getElementById('cartModal').classList.add('active');
  renderCartItems();
}

function closeCart() {
  document.getElementById('cartModal').classList.remove('active');
}

// === ОФОРМЛЕНИЕ ЗАКАЗА (БЕЗ TELEGRAM) ===
function placeOrder() {
  const name = document.getElementById('orderName').value.trim();
  const phone = document.getElementById('orderPhone').value.trim();
  const address = document.getElementById('orderAddress').value.trim();
  
  if (!name || !phone) {
    alert('Пожалуйста, введите имя и телефон');
    return;
  }
  
  if (cart.length === 0) {
    alert('Корзина пуста');
    return;
  }
  
  const total = cart.reduce((sum, item) => {
    const price = parseInt(item.price.replace(/\D/g, ''));
    return sum + price * item.qty;
  }, 0);
  
  const order = {
    id: Date.now(),
    date: new Date().toLocaleString('ru-RU'),
    name,
    phone,
    address: address || 'Самовывоз',
    items: [...cart],
    total: total,
    status: 'Новый'
  };
  
  // Сохраняем заказ локально
  let orders = JSON.parse(localStorage.getItem('orders')) || [];
  orders.push(order);
  localStorage.setItem('orders', JSON.stringify(orders));
  
  // Очищаем корзину
  cart = [];
  saveCart();
  closeCart();
  
  alert(`Спасибо, ${name}! Ваш заказ принят. Мы позвоним на ${phone} для подтверждения.`);
  document.getElementById('orderName').value = '';
  document.getElementById('orderPhone').value = '';
  document.getElementById('orderAddress').value = '';
}

// Инициализация при загрузке
document.addEventListener('DOMContentLoaded', () => {
  updateCartUI();
});
