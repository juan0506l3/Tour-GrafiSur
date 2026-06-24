// --- Gestión de fechas ---
document.getElementById("btnAgregarFecha").addEventListener("click", () => {
    const container = document.getElementById("fechas-container");
    const input = document.createElement("input");
    input.type = "date";
    input.classList.add("fecha-item");
    container.appendChild(input);
});

// --- Imágenes: arrastrar y soltar ---
let archivosImagenes = [];

const dropZone = document.getElementById('dropZone');
const fileInput = document.getElementById('fileInput');
const previewContainer = document.getElementById('previewImgs');

// Evitar comportamiento predeterminado en eventos de drag
['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
    dropZone.addEventListener(eventName, preventDefaults, false);
});

function preventDefaults(e) {
    e.preventDefault();
    e.stopPropagation();
}

// Resaltar al arrastrar sobre el área
['dragenter', 'dragover'].forEach(eventName => {
    dropZone.addEventListener(eventName, () => dropZone.classList.add('dragover'), false);
});

['dragleave', 'drop'].forEach(eventName => {
    dropZone.addEventListener(eventName, () => dropZone.classList.remove('dragover'), false);
});

// Manejar drop
dropZone.addEventListener('drop', (e) => {
    const files = e.dataTransfer.files;
    handleFiles(files);
});

// Hacer clic en el área abre el selector
dropZone.addEventListener('click', () => fileInput.click());
fileInput.addEventListener('change', () => handleFiles(fileInput.files));

function handleFiles(files) {
    const validFiles = Array.from(files).filter(file => file.type.startsWith('image/'));
    validFiles.forEach(file => {
        // Evitar duplicados por nombre y tamaño
        if (!archivosImagenes.some(f => f.name === file.name && f.size === file.size)) {
            archivosImagenes.push(file);
            previewFile(file);
        }
    });
}

function previewFile(file) {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
        const img = document.createElement('img');
        img.src = reader.result;
        img.alt = "Vista previa";
        previewContainer.appendChild(img);
    };
}

// --- Envío del formulario con FormData (incluye imágenes) ---
document.getElementById("formCrearRuta").addEventListener("submit", async function(e) {
    e.preventDefault();

    const formData = new FormData();
    
    // Campos de texto
    formData.append('nombre', document.getElementById("nombreRuta").value);
    formData.append('descripcion', document.getElementById("descripcionRuta").value);
    formData.append('duracion', document.getElementById("duracion").value);
    formData.append('nivel', document.getElementById("nivel").value);
    formData.append('puntoInicio', document.getElementById("puntoInicio").value);
    formData.append('precio', document.getElementById("precio").value);

    // Fechas (pueden ser múltiples)
    const fechas = Array.from(document.querySelectorAll(".fecha-item"))
                        .map(input => input.value)
                        .filter(value => value !== "");
    fechas.forEach(fecha => formData.append('fechas', fecha));

    // Imágenes
    archivosImagenes.forEach(img => {
        formData.append('imagenes', img);
    });

    try {
        // ⚠️ SIN headers: Content-Type lo pone el navegador automáticamente
        const respuesta = await fetch("http://localhost:5000/api/rutas", {
            method: "POST",
            body: formData  // <-- FormData, no JSON
        });

        if (respuesta.ok) {
            const data = await respuesta.json();
            alert("Ruta creada correctamente");
            this.reset();
            // Limpiar preview e imágenes
            archivosImagenes = [];
            previewContainer.innerHTML = '';
        } else {
            const errorData = await respuesta.json().catch(() => ({}));
            alert("Error al guardar la ruta: " + (errorData.error || "Desconocido"));
        }
    } catch (error) {
        console.error("Error:", error);
        alert("Error de conexión con el servidor");
    }
});