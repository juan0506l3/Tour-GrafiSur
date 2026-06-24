document.addEventListener("DOMContentLoaded", async () => {

  // ----------------------------
  // 1. CONTROL DE ACCESO (botones por rol)
  // ----------------------------
  const usuario = JSON.parse(localStorage.getItem("usuario"));
  const esSuperadmin = usuario && usuario.role === "superadmin";

  const btnCrearRuta = document.getElementById("btnCrearRuta");
  const btnUsuarios = document.getElementById("btnUsuarios");
  const btnAdminPanel = document.getElementById("btnAdminPanel");

  if (!esSuperadmin) {
    if (btnCrearRuta) btnCrearRuta.style.display = "none";
    if (btnUsuarios) btnUsuarios.style.display = "none";
    if (btnAdminPanel) btnAdminPanel.style.display = "none";
  }

  // ----------------------------
  // 2. CARGA DINÁMICA DE RUTAS (solo en index.html)
  // ----------------------------
  const rutasContainer = document.getElementById("rutasContainer");
  if (rutasContainer) {
    try {
      const response = await fetch('http://localhost:5000/api/rutas');
      if (!response.ok) throw new Error('Error al cargar rutas');

      const rutas = await response.json();
      rutasContainer.innerHTML = ''; // limpiar "Cargando..."

      if (rutas.length === 0) {
        rutasContainer.innerHTML = '<p>No hay rutas disponibles por el momento.</p>';
        return;
      }

      rutas.forEach(ruta => {
        let imagenHTML = '';

        if (!ruta.imagenes || ruta.imagenes.length === 0) {
          // Sin imágenes
          imagenHTML = `<img src="https://via.placeholder.com/400x200?text=Sin+imagen" 
                           alt="Sin imagen" style="width:100%; height:160px; object-fit:cover; border-radius:6px;">`;
        } else if (ruta.imagenes.length === 1) {
          // Una imagen
          const src = `/uploads/rutas/${ruta.imagenes[0]}`;
          imagenHTML = `<img src="${src}" 
                           alt="${ruta.nombre}" 
                           style="width:100%; height:160px; object-fit:cover; border-radius:6px;"
                           onerror="this.src='https://via.placeholder.com/400x200?text=Imagen+no+disponible'">`;
        } else {
          // Múltiples imágenes → carrusel
          const carouselId = `carousel-${ruta.id}`;
          let imagesHTML = '';
          let dotsHTML = '';

          ruta.imagenes.forEach((img, index) => {
            const isActive = index === 0 ? 'active' : '';
            imagesHTML += `
              <div class="carousel-slide ${isActive}" data-index="${index}">
                <img src="/uploads/rutas/${img}" 
                     alt="${ruta.nombre} - Imagen ${index + 1}"
                     onerror="this.parentElement.style.display='none'">
              </div>
            `;
            dotsHTML += `<span class="carousel-dot ${isActive}" data-index="${index}"></span>`;
          });

          imagenHTML = `
            <div class="carousel" id="${carouselId}">
              <div class="carousel-slides">
                ${imagesHTML}
              </div>
              <div class="carousel-dots">
                ${dotsHTML}
              </div>
              <button class="carousel-btn prev" data-dir="-1">‹</button>
              <button class="carousel-btn next" data-dir="1">›</button>
            </div>
          `;
        }

        const routeEl = document.createElement('article');
        routeEl.classList.add('route');
        routeEl.innerHTML = `
          <div style="margin-bottom:12px;">
            ${imagenHTML}
          </div>
          <h3>${ruta.nombre}</h3>
          <div class="meta">Duración: ${ruta.duracion} horas · Nivel: ${ruta.nivel}</div>
          <p>${ruta.descripcion}</p>
          ${ruta.FechaIn.length > 0 
            ? `<p style="font-size:0.85em; color:#666; margin:6px 0;">Fechas: ${ruta.FechaIn.slice(0, 2).join(', ')}${ruta.FechaIn.length > 2 ? ' + más' : ''}</p>` 
            : ''}
          <a href="form_reservas.html?ruta=${encodeURIComponent(ruta.nombre)}&id=${ruta.id}" class="btn">Agendar ruta</a>
        `;

        rutasContainer.appendChild(routeEl);
      });

      // --- Activar todos los carruseles ---
      document.querySelectorAll('.carousel').forEach(carousel => {
        const slides = carousel.querySelectorAll('.carousel-slide');
        const dots = carousel.querySelectorAll('.carousel-dot');
        const prevBtn = carousel.querySelector('.carousel-btn.prev');
        const nextBtn = carousel.querySelector('.carousel-btn.next');

        function goToSlide(index) {
          if (slides.length === 0) return;
          index = ((index % slides.length) + slides.length) % slides.length; // normalizar

          slides.forEach(s => s.classList.remove('active'));
          dots.forEach(d => d.classList.remove('active'));

          slides[index].classList.add('active');
          dots[index].classList.add('active');
        }

        dots.forEach(dot => {
          dot.addEventListener('click', () => {
            const index = parseInt(dot.getAttribute('data-index'));
            goToSlide(index);
          });
        });

        prevBtn?.addEventListener('click', () => {
          const current = carousel.querySelector('.carousel-slide.active');
          if (current) {
            const currentIndex = parseInt(current.getAttribute('data-index'));
            goToSlide(currentIndex - 1);
          }
        });

        nextBtn?.addEventListener('click', () => {
          const current = carousel.querySelector('.carousel-slide.active');
          if (current) {
            const currentIndex = parseInt(current.getAttribute('data-index'));
            goToSlide(currentIndex + 1);
          }
        });
      });

    } catch (error) {
      console.error('Error al cargar rutas:', error);
      rutasContainer.innerHTML = '<p>Error al cargar las rutas.</p>';
    }
  }

  // ----------------------------
  // 3. MANEJO DEL FORMULARIO DE RESERVAS (solo en form_reservas.html)
  // ----------------------------
  const form = document.getElementById("formReserva");
  if (form) {
    const urlParams = new URLSearchParams(window.location.search);
    const nombreRuta = urlParams.get('ruta');

    if (nombreRuta) {
      const rutaInput = document.getElementById('ruta');
      if (rutaInput) {
        fetch('http://localhost:5000/api/rutas')
          .then(res => res.json())
          .then(rutas => {
            const index = rutas.findIndex(r => r.nombre === nombreRuta);
            if (index !== -1) {
              rutaInput.value = index;
            }
          })
          .catch(err => console.error('Error al buscar índice de ruta:', err));
      }
    }

    form.addEventListener("submit", async (e) => {
      e.preventDefault();

      const reserva = {
        nombre: document.getElementById("nombre").value,
        correo: document.getElementById("correo").value,
        ruta: document.getElementById("ruta").value,
        fecha: document.getElementById("fecha").value,
      };

      try {
        const respuesta = await fetch("http://localhost:5000/api/reservas", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(reserva)
        });

        if (respuesta.ok) {
          alert("✅ Reserva guardada con éxito");
          form.reset();
        } else {
          alert("❌ Error al guardar la reserva");
        }
      } catch (error) {
        console.error("Error de conexión:", error);
        alert("⚠️ No se pudo conectar con el servidor");
      }
    });
  }
});