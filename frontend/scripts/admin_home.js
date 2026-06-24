document.addEventListener("DOMContentLoaded", () => {  

  let banners = [];
  let posts = [];
  let editIndex = null;
  let editPostIndex = null;

  const contenedorPosts = document.getElementById("lista-posts");
  const contenedor = document.getElementById("lista-banners");
  const inputFile = document.getElementById("inputBanner");
  const preview = document.getElementById("previewBanner");

  // ==============================
  // CARGAR DESDE BACKEND
  // ==============================
  async function cargarBanners() {
    try {
      const res = await fetch("/api/banner");
      banners = await res.json();
      renderBanners();
    } catch (error) {
      console.error("Error cargando banners:", error);
    }
  }

  async function cargarPosts() {
    try {
      const res = await fetch("/api/posts");
      posts = await res.json();
      renderPosts();
    } catch (error) {
      console.error("Error cargando posts:", error);
    }
  }

  // ==============================
  // RENDER
  // ==============================
  function renderBanners() {
    contenedor.innerHTML = "";

    banners.forEach((b, index) => {
      const card = document.createElement("div");
      card.classList.add("banner-card");
      card.classList.add(b.activo ? "activo" : "inactivo");

      card.innerHTML = `
        <img src="${b.img || ''}">
        <div class="info">
          <h4>${b.titulo}</h4>
          <p>${b.descripcion}</p>
          <p>${b.activo ? "🟢 Activo" : "🔴 Inactivo"}</p>

          <div class="acciones">
            <button class="btn-edit" onclick="editarBanner(${index})">Editar</button>
            <button class="btn-delete" onclick="eliminarBanner(${index})">Eliminar</button>
            <button class="btn-toggle" onclick="toggleBanner(${index})">
              ${b.activo ? "Desactivar" : "Activar"}
            </button>
          </div>
        </div>
      `;

      contenedor.appendChild(card);
    });
  }

  // ==============================
  // ABRIR MODAL
  // ==============================
  document.getElementById("btnNuevoBanner").onclick = () => {
    editIndex = null;
    limpiarModal();
    document.getElementById("modal-banner").classList.remove("oculto");
  };

  // abrir modal post
  document.getElementById("btnNuevoPost").onclick = () => {
    document.getElementById("modal-post").classList.remove("oculto");
  };

  // render
  function renderPosts() {
    contenedorPosts.innerHTML = "";

    posts.forEach((p, i) => {
      const card = document.createElement("div");
      card.classList.add("post-card");

      card.innerHTML = `
        <img src="${p.img || ''}">
        <div class="info">
          <span class="badge ${p.tipo}">${p.tipo}</span>
          <h4>${p.titulo}</h4>
          <p>${p.descripcion}</p>

          <p>
            Estado: 
            <strong style="color:${p.activo ? 'green' : 'red'}">
              ${p.activo ? 'Activo' : 'Inactivo'}
            </strong>
          </p>

          <div class="acciones">

            <button onclick="togglePost(${p.id})">
              ${p.activo ? "Desactivar" : "Activar"}
            </button>

            <button onclick="eliminarPost(${i})">
              Eliminar
            </button>

            <button onclick="editarPost(${i})">Editar</button>

          </div>
        </div>
      `;

      contenedorPosts.appendChild(card);
    });
  }

  // ==============================
  // EDITAR
  // ==============================
  window.editarBanner = (index) => {
    const b = banners[index];
    editIndex = index;

    document.getElementById("banner-titulo").value = b.titulo;
    document.getElementById("banner-desc").value = b.descripcion;
    document.getElementById("banner-activo").checked = b.activo;

    preview.innerHTML = `<img src="${b.img}">`;

    document.getElementById("modal-banner").classList.remove("oculto");
  };

  // ==============================
  // ELIMINAR 
  // ==============================
  window.eliminarBanner = async (index) => {
    if (!confirm("¿Eliminar este banner?")) return;

    const id = banners[index].id;

    try {
      const res = await fetch(`/api/banner/${id}`, {
        method: "DELETE"
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.error);
        return;
      }

      alert("🗑️ Eliminado");

      cargarBanners();

    } catch (error) {
      console.error(error);
      alert("Error eliminando");
    }
  };

  // eliminar
  window.eliminarPost = async (i) => {

    if (!confirm("¿Eliminar este post?")) return;

    const id = posts[i].id;

    try {
      const res = await fetch(`/api/posts/${id}`, {
        method: "DELETE"
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.error || "Error eliminando");
        return;
      }

      alert("🗑️ Post eliminado");

      cargarPosts(); // 🔥 recargar desde servidor

    } catch (error) {
      console.error(error);
      alert("Error eliminando post");
    }
  };

  window.togglePost = async (id) => {

    const post = posts.find(p => p.id === id);

    if (!post) return;

    try {
      const res = await fetch(`/api/posts/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          activo: !post.activo
        })
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.error || "Error");
        return;
      }

      cargarPosts(); // 🔥 recargar

    } catch (error) {
      console.error(error);
      alert("Error actualizando estado");
    }
  };

  window.editarPost = (i) => {

    const p = posts[i];

    editPostIndex = i;

    document.getElementById("post-titulo").value = p.titulo;
    document.getElementById("post-desc").value = p.descripcion;
    document.getElementById("post-tipo").value = p.tipo;
    document.getElementById("post-activo").checked = p.activo;

    document.getElementById("modal-post").classList.remove("oculto");
  };

  // ==============================
  // TOGGLE
  // ==============================
  window.toggleBanner = async (index) => {

    const banner = banners[index];

    try {
      const res = await fetch(`/api/banner/${banner.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          activo: !banner.activo
        })
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.error);
        return;
      }

      cargarBanners();

    } catch (error) {
      console.error(error);
    }
  };

  // ==============================
  // GUARDAR (🔥 CORREGIDO)
  // ==============================
  document.getElementById("guardarBanner").onclick = async () => {

    const titulo = document.getElementById("banner-titulo").value;
    const descripcion = document.getElementById("banner-desc").value;
    const activo = document.getElementById("banner-activo").checked;

    const file = inputFile.files[0];

    if (!titulo || !descripcion) {
      alert("Completa todos los campos");
      return;
    }

    const formData = new FormData();
    formData.append("titulo", titulo);
    formData.append("descripcion", descripcion);
    formData.append("activo", activo);

    if (file) {
      formData.append("imagen", file);
    }

    try {

      let res;

      // 🔥 EDITAR
      if (editIndex !== null) {

        const id = banners[editIndex].id;

        res = await fetch(`/api/banner/${id}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            titulo,
            descripcion,
            activo
          })
        });

      } else {
        // 🔥 CREAR
        res = await fetch("/api/banner", {
          method: "POST",
          body: formData
        });
      }

      const data = await res.json();

      if (!res.ok) {
        alert(data.error || "Error");
        return;
      }

      alert("✅ Guardado");

      cerrarModal();
      cargarBanners();

    } catch (error) {
      console.error(error);
      alert("Error con el servidor");
    }
  };

  // guardar
  document.getElementById("guardarPost").onclick = async () => {

    const titulo = document.getElementById("post-titulo").value;
    const descripcion = document.getElementById("post-desc").value;
    const tipo = document.getElementById("post-tipo").value;
    const activo = document.getElementById("post-activo").checked;

    const file = document.getElementById("post-img").files[0];

    if (!titulo || !descripcion) {
      alert("Completa campos");
      return;
    }

    const formData = new FormData();
    formData.append("titulo", titulo);
    formData.append("descripcion", descripcion);
    formData.append("tipo", tipo);
    formData.append("activo", activo);

    if (file) {
      formData.append("imagen", file);
    }

    try {
      let res;

      if (editPostIndex !== null) {

        const id = posts[editPostIndex].id;

        res = await fetch(`/api/posts/${id}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            titulo,
            descripcion,
            tipo,
            activo
          })
        });

      } else {

        res = await fetch("/api/posts", {
          method: "POST",
          body: formData
        });

      }

      const data = await res.json();

      if (!res.ok) {
        alert(data.error || "Error");
        return;
      }

      alert("✅ Post guardado en servidor");

      editPostIndex = null;

      cerrarModalPost();
      cargarPosts();

    } catch (error) {
      console.error(error);
      alert("Error con el servidor");
    }
  };

  // ==============================
  // DRAG & DROP
  // ==============================
  const dropZone = document.getElementById("dropBanner");

  dropZone.addEventListener("click", () => inputFile.click());

  inputFile.addEventListener("change", handleFile);

  dropZone.addEventListener("dragover", (e) => {
    e.preventDefault();
    dropZone.classList.add("dragover");
  });

  dropZone.addEventListener("dragleave", () => {
    dropZone.classList.remove("dragover");
  });

  dropZone.addEventListener("drop", (e) => {
    e.preventDefault();
    dropZone.classList.remove("dragover");

    const file = e.dataTransfer.files[0];
    handleFile({ target: { files: [file] } });
  });

  function handleFile(e) {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();

    reader.onload = () => {
      preview.innerHTML = `<img src="${reader.result}">`;
    };

    reader.readAsDataURL(file);
  }

  // ==============================
  // LIMPIAR
  // ==============================
  function limpiarModal() {
    document.getElementById("banner-titulo").value = "";
    document.getElementById("banner-desc").value = "";
    document.getElementById("banner-activo").checked = false;
    preview.innerHTML = "";
    inputFile.value = "";
  }

  // ==============================
  // CERRAR
  // ==============================
  window.cerrarModal = () => {
    document.getElementById("modal-banner").classList.add("oculto");
  };

  // cerrar
  window.cerrarModalPost = () => {
    document.getElementById("modal-post").classList.add("oculto");

    // 🔥 limpiar campos
    document.getElementById("post-titulo").value = "";
    document.getElementById("post-desc").value = "";
    document.getElementById("post-tipo").value = "promo";
    document.getElementById("post-activo").checked = false;
    document.getElementById("post-img").value = "";

    editPostIndex = null;

  };

  // ==============================
  // INIT
  // ==============================
  cargarBanners();
  cargarPosts();

});