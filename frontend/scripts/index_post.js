document.addEventListener("DOMContentLoaded", () => {

  let posts = [];

  const contenedorPosts = document.getElementById("postsContainer");

  // ==============================
  // CARGAR POSTS
  // ==============================
  async function cargarPosts() {
    try {
      const res = await fetch("/api/posts");

      if (!res.ok) throw new Error("Error al cargar");

      const data = await res.json();

      posts = Array.isArray(data) ? data : [];

      renderPosts();

    } catch (error) {
      console.error(error);
      contenedorPosts.innerHTML = "<p>Error cargando posts</p>";
    }
  }

  // ==============================
  // RENDER POSTS (ADMIN)
  // ==============================
  function renderPosts() {

    contenedorPosts.innerHTML = "";

    if (posts.length === 0) {
      contenedorPosts.innerHTML = "<p>No hay posts</p>";
      return;
    }

    posts
        .filter(p => p.activo)
        .sort((a, b) => new Date(b.fecha) - new Date(a.fecha))
        .forEach((p) => {

      const card = document.createElement("div");
      card.classList.add("post-card");

      let imgUrl = p.img ? p.img : "../assets/img/default.jpg";

      card.innerHTML = `
        <img src="${imgUrl}">

        <div class="info">
            <span class="badge ${p.tipo || 'general'}">
                ${p.tipo || 'General'}
            </span>

            <h3>${p.titulo}</h3>

            <p style="font-size:12px; color:#999;">
                ${new Date(p.fecha).toLocaleDateString()}
            </p>

            <p>${p.descripcion}</p>
        </div>
      `;

      contenedorPosts.appendChild(card);
    });
  }
  
  // ==============================
  // INIT
  // ==============================
  cargarPosts();

});