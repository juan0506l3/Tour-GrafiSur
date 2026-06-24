document.addEventListener("DOMContentLoaded", async () => {
    await cargarInscripciones();
    await cargarRutasAdmin();
    
});

// ---------------------------------------------------------------------
// 📌 Cargar rutas y mostrarlas en el panel
// ---------------------------------------------------------------------
async function cargarRutasAdmin() {
    try {
        const response = await fetch("/api/admin/rutas");
        const rutas = await response.json();

        const contenedor = document.getElementById("lista-rutas-admin");
        contenedor.innerHTML = "";

        rutas.forEach(ruta => {
            const fechas = ruta.FechaIn?.length ? ruta.FechaIn.join(", ") : "Sin fechas";
            const inscritos = inscripcionesGlobal.filter(i => i.ruta === ruta.id).length;

            const card = document.createElement("div");
            card.classList.add("admin-card");

            card.innerHTML = `
                <h3>${ruta.nombre} <small>(ID: ${ruta.id})</small></h3>

                <p><strong>Descripción:</strong> ${ruta.descripcion}</p>
                <p><strong>Duración:</strong> ${ruta.duracion} Horas</p>
                <p><strong>Nivel:</strong> ${ruta.nivel}</p>
                <p><strong>Punto de inicio:</strong> ${ruta.puntoInicio}</p>
                <p><strong>Precio:</strong> $${ruta.precio}</p>
                <p><strong>Fechas disponibles:</strong> ${fechas}</p>

                <p><strong>Personas inscritas:</strong> ${inscritos}</p>

                <button class="btn-ver" onclick="verInscritos(${ruta.id})">Ver inscritos</button>
                <button class="btn-edit" onclick="abrirModal(${ruta.id})">Editar</button>
                <button class="btn-delete" onclick="eliminarRuta(${ruta.id})">Eliminar</button>

                <div id="inscritos-${ruta.id}" class="lista-inscritos oculto"></div>
            `;

            contenedor.appendChild(card);
        });

    } catch (error) {
        console.error("❌ Error cargando rutas en admin:", error);
    }
}

// ---------------------------------------------------------------------
// 📌 Cargar todas las inscripciones
// ---------------------------------------------------------------------
let inscripcionesGlobal = [];

async function cargarInscripciones() {
    try {
        const response = await fetch("/api/admin/inscripciones");
        inscripcionesGlobal = await response.json();
    } catch (error) {
        console.error("❌ Error cargando inscripciones:", error);
    }
}

// ---------------------------------------------------------------------
// 📌 Mostrar inscritos por ruta
// ---------------------------------------------------------------------
function verInscritos(idRuta) {
    const contenedor = document.getElementById(`inscritos-${idRuta}`);
    contenedor.classList.toggle("oculto");

    const inscritos = inscripcionesGlobal.filter(ins => ins.ruta === idRuta);

    if (inscritos.length === 0) {
        contenedor.innerHTML = "<p>No hay inscritos en esta ruta.</p>";
        return;
    }

    contenedor.innerHTML = inscritos
        .map(i => `<p>👤 <strong>${i.nombre}</strong> - ${i.correo} - Fecha: ${i.fecha}</p>`)
        .join("");
}

// ---------------------------------------------------------------------
// 📌 Eliminar ruta
// ---------------------------------------------------------------------
async function eliminarRuta(id) {
    if (!confirm("¿Seguro que deseas eliminar esta ruta?")) return;

    try {
        const response = await fetch(`/api/admin/rutas/${id}`, {
            method: "DELETE"
        });

        const data = await response.json();
        alert(data.mensaje);
        cargarRutasAdmin();
    } catch (error) {
        console.error("❌ Error eliminando ruta:", error);
    }
}

// ---------------------------------------------------------------------
// 📌 Editar ruta (abrir modal)
// ---------------------------------------------------------------------
let rutaEditando = null;

function abrirModal(id) {
    rutaEditando = id;

    fetch(`/api/admin/rutas`)
        .then(res => res.json())
        .then(rutas => {
            const ruta = rutas.find(r => r.id === id);

            document.getElementById("edit-nombre").value = ruta.nombre;
            document.getElementById("edit-descripcion").value = ruta.descripcion;
            document.getElementById("edit-duracion").value = ruta.duracion;
            document.getElementById("edit-nivel").value = ruta.nivel;
            document.getElementById("edit-puntoInicio").value = ruta.puntoInicio;
            document.getElementById("edit-precio").value = ruta.precio;
            document.getElementById("edit-fechas").value = ruta.FechaIn.join(", ");

            document.getElementById("modal-editar").classList.remove("oculto");
        });
}

// ---------------------------------------------------------------------
// 📌 Guardar cambios desde el modal
// ---------------------------------------------------------------------
document.getElementById("btn-guardar-edicion").addEventListener("click", async () => {
    const editData = {
        nombre: document.getElementById("edit-nombre").value,
        descripcion: document.getElementById("edit-descripcion").value,
        duracion: document.getElementById("edit-duracion").value,
        nivel: document.getElementById("edit-nivel").value,
        puntoInicio: document.getElementById("edit-puntoInicio").value,
        precio: document.getElementById("edit-precio").value,
        FechaIn: document.getElementById("edit-fechas").value.split(",").map(f => f.trim())
    };

    try {
        const response = await fetch(`/api/admin/rutas/${rutaEditando}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(editData)
        });

        const data = await response.json();
        alert("Ruta actualizada correctamente.");

        cerrarModal();
        cargarRutasAdmin();
    } catch (error) {
        console.error("❌ Error editando ruta:", error);
    }
});

// ---------------------------------------------------------------------
// 📌 Cerrar modal
// ---------------------------------------------------------------------
function cerrarModal() {
    document.getElementById("modal-editar").classList.add("oculto");
}
