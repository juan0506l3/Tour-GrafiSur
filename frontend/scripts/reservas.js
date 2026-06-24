let rutasGuardadas = []; // para usar la info luego

document.addEventListener("DOMContentLoaded", () => {
    cargarRutas();

    // Evento para cargar fechas cuando cambie la ruta seleccionada
    document.getElementById("ruta").addEventListener("change", cargarFechas);
});

async function cargarRutas() {
    try {
        const response = await fetch("/api/rutas");
        const rutas = await response.json();

        rutasGuardadas = rutas; // guardamos rutas en memoria

        const selectRuta = document.getElementById("ruta");
        selectRuta.innerHTML = ""; // Limpia “Cargando rutas…”

        if (rutas.length === 0) {
            const opt = document.createElement("option");
            opt.textContent = "No hay rutas disponibles";
            opt.value = "";
            selectRuta.appendChild(opt);
            return;
        }

        rutas.forEach((ruta, index) => {
            const option = document.createElement("option");
            option.value = ruta.id; // usamos índice para buscar rutasGuardadas
            option.textContent = ruta.nombre;
            selectRuta.appendChild(option);
        });

    } catch (error) {
        console.error("Error cargando rutas", error);
        alert("Error cargando las rutas");
    }
}

function cargarFechas() {
    const selectRuta = document.getElementById("ruta");
    const selectFecha = document.getElementById("fecha");

    const index = selectRuta.value;

    selectFecha.innerHTML = '<option value="">Seleccione una fecha</option>'; // limpiar fechas

    if (index === "") return; // si no seleccionó ruta

    const rutaSeleccionada = rutasGuardadas.find(r => r.id == index);

    if (!rutaSeleccionada || !rutaSeleccionada.FechaIn) return;

    rutaSeleccionada.FechaIn.forEach(fecha => {
        const option = document.createElement("option");
        option.value = fecha;
        option.textContent = fecha;
        selectFecha.appendChild(option);
    });
}
