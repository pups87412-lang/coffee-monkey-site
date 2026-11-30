const TELEGRAM_USERNAME = 'maykin_sell';

let cart = JSON.parse(localStorage.getItem('cart')) || [];
let favorites = JSON.parse(localStorage.getItem('favorites')) || [];
let userProfile = JSON.parse(localStorage.getItem('userProfile')) || { name: '', phone: '', email: '' };

function saveCart() {
  localStorage.setItem('cart', JSON.stringify(cart));
  updateCartUI();
}
function saveFavorites() {
  localStorage.setItem('favorites', JSON.stringify(favorites));
}
function saveProfile() {
  localStorage.setItem('userProfile', JSON.stringify(userProfile));
}
function addToCart(name, price, img) {
  const existing = cart.find(item => item.name === name);
  if (existing) existing.qty += 1;
  else cart.push({ name, price, img, qty: 1 });
  saveCart();
  alert(`«${name}» добавлено в корзину!`);
}
function changeQty(index, delta) {
  cart[index].qty += delta;
  if (cart[index].qty <= 0) cart.splice(index, 1);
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
  const total = cart.reduce((sum, item) => sum + parseInt(item.price.replace(/\D/g, '')) * item.qty, 0);
  const totalEl = document.getElementById('cartTotal');
  if (totalEl) totalEl.textContent = total + ' ₽';
}
function openCart() { document.getElementById('cartModal').classList.add('active'); renderCartItems(); }
function closeCart() { document.getElementById('cartModal').classList.remove('active'); }

function placeOrder() {
  const name = document.getElementById('orderName').value.trim();
  const phone = document.getElementById('orderPhone').value.trim();
  if (!name || !phone) return alert('Введите имя и телефон');
  if (cart.length === 0) return alert('Корзина пуста');
  const total = cart.reduce((sum, item) => sum + parseInt(item.price.replace(/\D/g, '')) * item.qty, 0);
  const orderText = `
🛒 НОВЫЙ ЗАКАЗ (Самовывоз)
👤 Имя: ${name}
📞 Телефон: ${phone}
🍽 Состав:
${cart.map(item => `• ${item.name} × ${item.qty} = ${parseInt(item.price.replace(/\D/g, '')) * item.qty} ₽`).join('\n')}
💰 Итого: ${total} ₽
⏰ Время: ${new Date().toLocaleString('ru-RU')}
  `.trim();
  const encodedText = encodeURIComponent(orderText);
  window.open(`https://t.me/${TELEGRAM_USERNAME}?text=${encodedText}`, '_blank');
  const order = {
    id: Date.now(),
    date: new Date().toLocaleString('ru-RU'),
    name, phone, address: 'Самовывоз',
    items: [...cart], total, status: 'Новый'
  };
  let orders = JSON.parse(localStorage.getItem('orders')) || [];
  orders.push(order);
  localStorage.setItem('orders', JSON.stringify(orders));
  userProfile.name = name;
  userProfile.phone = phone;
  saveProfile();
  cart = [];
  saveCart();
  closeCart();
  alert(`Спасибо, ${name}! Сейчас откроется Telegram — отправьте заказ.`);
}

function openAccount() {
  document.getElementById('accountModal').classList.add('active');
  renderAccount();
}
function closeAccount() {
  document.getElementById('accountModal').classList.remove('active');
}
function renderAccount() {
  document.getElementById('accName').value = userProfile.name || '';
  document.getElementById('accPhone').value = userProfile.phone || '';
  document.getElementById('accEmail').value = userProfile.email || '';
  const orders = JSON.parse(localStorage.getItem('orders')) || [];
  const ordersContainer = document.getElementById('accountOrders');
  if (orders.length === 0) {
    ordersContainer.innerHTML = '<p style="color:var(--text-muted); text-align:center;">Заказов пока нет.</p>';
  } else {
    ordersContainer.innerHTML = orders.reverse().map(order => `
      <div style="background:var(--bg); padding:12px; border-radius:12px; margin-bottom:8px; font-size:14px;">
        <strong>Заказ #${order.id}</strong> от ${order.date}<br>
        Сумма: ${order.total} ₽ | Статус: ${order.status}
      </div>
    `).join('');
  }
  const favContainer = document.getElementById('accountFavorites');
  if (favorites.length === 0) {
    favContainer.innerHTML = '<p style="color:var(--text-muted); text-align:center;">Нет избранных блюд.</p>';
  } else {
    favContainer.innerHTML = favorites.map(fav => `
      <div style="display:flex; justify-content:space-between; padding:8px 0; border-bottom:1px dashed var(--bg-dark);">
        <span>${fav.name}</span>
        <span style="color:var(--brown); font-weight:700;">${fav.price}</span>
      </div>
    `).join('');
  }
}
function saveAccountData() {
  userProfile.name = document.getElementById('accName').value.trim();
  userProfile.phone = document.getElementById('accPhone').value.trim();
  userProfile.email = document.getElementById('accEmail').value.trim();
  saveProfile();
  alert('Данные сохранены!');
  renderAccount();
}
function toggleFavorite(name, price, img) {
  const index = favorites.findIndex(f => f.name === name);
  if (index === -1) {
    favorites.push({ name, price, img });
    alert(`«${name}» добавлено в избранное!`);
  } else {
    favorites.splice(index, 1);
    alert(`«${name}» удалено из избранного.`);
  }
  saveFavorites();
}
document.addEventListener('DOMContentLoaded', () => {
  updateCartUI();
});
