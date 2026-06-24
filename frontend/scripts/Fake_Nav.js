document.addEventListener("DOMContentLoaded", () => {
    const loggedUser = JSON.parse(localStorage.getItem("loggedUser"));

    if (!loggedUser) {
        window.location.href = "login.html";
        return;
    }

    // Desestructuramos el rol
    const { role } = loggedUser;

    // Oculta SOLO los elementos según el rol
    if (role !== "admin") {
        document.getElementById("nav-crear-ruta").style.display = "none";
        document.getElementById("nav-usuarios").style.display = "none";
    }

    // Evento cerrar sesión
    document.getElementById("logout-btn").addEventListener("click", () => {
        localStorage.removeItem("loggedUser");
        window.location.href = "login.html";
    });
});
