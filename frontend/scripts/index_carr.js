const container = document.getElementById("bannerContainer");

let slides = [];
let current = 0;
let banners = [];

// ==============================
// 🔥 CARGAR DESDE BACKEND
// ==============================
async function cargarBanners() {
  try {
    const res = await fetch("/api/banner");
    const data = await res.json();

    // 👉 solo mostrar activos
    banners = data.filter(b => String(b.activo) === "true");

    if (banners.length === 0) {
      banners = [{
        titulo: "Sin banners activos",
        descripcion: "Agrega uno desde el admin",
        img: "../assets/img/banner1.jpg"
      }];
    }

    renderBanner();

  } catch (error) {
    console.error("Error cargando banners:", error);
  }
}

// ==============================
// 🎨 RENDER
// ==============================
function renderBanner() {

  // eliminar slides viejos
  const oldSlides = container.querySelectorAll(".banner-slide");
  oldSlides.forEach(s => s.remove());

  banners.forEach((b, index) => {
    const slide = document.createElement("div");
    slide.classList.add("banner-slide");

    if (index === 0) slide.classList.add("active");

    slide.innerHTML = `
      <img src="${b.img}">
      <div class="banner-text">
        <h2>${b.titulo}</h2>
        <p>${b.descripcion}</p>
      </div>
    `;

    container.prepend(slide);
  });

  slides = document.querySelectorAll(".banner-slide");
}

// ==============================
// ▶️ MOSTRAR SLIDE
// ==============================
function showSlide(i) {
  slides.forEach(s => s.classList.remove("active"));
  slides[i].classList.add("active");
}

// ==============================
// ⏭ BOTONES
// ==============================
document.querySelector(".banner-btn.next").onclick = () => {
  if (slides.length === 0) return;
  current = (current + 1) % slides.length;
  showSlide(current);
};

document.querySelector(".banner-btn.prev").onclick = () => {
  if (slides.length === 0) return;
  current = (current - 1 + slides.length) % slides.length;
  showSlide(current);
};

// ==============================
// 🔁 AUTO PLAY
// ==============================
setInterval(() => {
  if (slides.length === 0) return;
  current = (current + 1) % slides.length;
  showSlide(current);
}, 5000);

// ==============================
// 🚀 INIT
// ==============================
cargarBanners();