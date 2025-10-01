// scripts.js

const modal = document.getElementById('modal');
const modalTitle = document.getElementById('modalTitle');
const success = document.getElementById('success');

// Abrir modal de agendamiento
function openBooking(preselect) {
  modal.style.display = 'flex';
  modal.setAttribute('aria-hidden', 'false');

  if (preselect) {
    document.getElementById('route').value = preselect;
    modalTitle.textContent = 'Agendar: ' + preselect;
  } else {
    document.getElementById('route').value = '';
    modalTitle.textContent = 'Agendar ruta';
  }

  success.style.display = 'none';
}

// Cerrar modal
function closeBooking() {
  modal.style.display = 'none';
  modal.setAttribute('aria-hidden', 'true');
  document.getElementById('bookingForm').reset();
}

// Manejar envío del formulario de agendamiento
function handleBooking(e) {
  e.preventDefault();
  // En una implementación real aquí enviarías a un backend vía fetch/ajax.
  success.style.display = 'block';

  // Simular confirmación y limpiar formulario después de 1.2s
  setTimeout(() => {
    closeBooking();
    alert('Reserva enviada (simulada).');
  }, 1200);
}

// Cerrar modal con tecla ESC
document.addEventListener('keydown', (ev) => {
  if (ev.key === 'Escape') {
    closeBooking();
  }
});

// Simulación de inicio de sesión
function login() {
  alert('Aquí se abriría el formulario de inicio de sesión.');
}
