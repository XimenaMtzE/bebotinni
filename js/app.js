// Solo ejecutar en el frontend
document.addEventListener('DOMContentLoaded', () => {
  // Popups secuenciales
  if (!localStorage.getItem('popupsShown')) {
    setTimeout(showPopups, 1000);
  }
  // Carrito con localStorage
  window.carrito = JSON.parse(localStorage.getItem('carrito')) || [];
  // Actualizar contador del carrito
  updateCartCount();
});
// Popups: Cookies → Privacidad → Términos
function showPopups() {
  const popups = [
    { title: "Política de Cookies", text: "Usamos cookies para mejorar tu experiencia.", pdf: "pdf/politica-cookies.pdf" },
    { title: "Aviso de Privacidad", text: "Tus datos están protegidos según la ley.", pdf: "pdf/aviso-privacidad.pdf" },
    { title: "Términos y Condiciones", text: "Al usar este sitio aceptas nuestras condiciones.", pdf: "pdf/terminos-condiciones.pdf" }
  ];
  let index = 0;
  function showNext() {
    if (index >= popups.length) {
      localStorage.setItem('popupsShown', 'true');
      return;
    }
    createPopup(popups[index], () => {
      index++;
      setTimeout(showNext, 500);
    });
  }
  showNext();
}
function createPopup(data, onAccept) {
  const popup = document.createElement('div');
  popup.className = 'popup';
  popup.innerHTML = `
    <div class="popup-content">
      <h3>${data.title}</h3>
      <p>${data.text}</p>
      <a href="${data.pdf}" target="_blank">Ver documento completo</a>
      <button class="btn-aceptar">Aceptar</button>
    </div>
  `;
  document.body.appendChild(popup);
  popup.querySelector('.btn-aceptar').onclick = () => {
    popup.remove();
    onAccept();
  };
}
// Carrito
function addToCart(producto) {
  window.carrito.push(producto);
  localStorage.setItem('carrito', JSON.stringify(window.carrito));
  updateCartCount();
  alert(`${producto.nombre} añadido al carrito`);
}
function updateCartCount() {
  const count = window.carrito.length;
  const badges = document.querySelectorAll('.cart-count');
  badges.forEach(badge => { badge.textContent = count; });
}
// Logout
function logout() {
  localStorage.removeItem('user');
  localStorage.removeItem('carrito');
  window.location.href = '/';
}
// Login
function login(form) {
  const email = form.email.value;
  const password = form.password.value;
  fetch('/api/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  })
  .then(res => res.json())
  .then(data => {
    if (data.success) {
      localStorage.setItem('user', JSON.stringify(data));
      window.location.href = '/home-cliente';
    } else {
      alert(data.message);
    }
  });
  return false;
}
// Registro
function register(form) {
  const email = form.email.value;
  const password = form.password.value;
  const nombre = form.nombre.value;
  fetch('/api/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password, nombre })
  })
  .then(res => res.json())
  .then(data => {
    if (data.success) {
      alert('Registro exitoso. Ahora inicia sesión.');
      window.location.href = '/login';
    } else {
      alert(data.message);
    }
  });
  return false;
}