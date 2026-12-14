// js/main.js
// Punto de entrada de la SPA. Instancia el enrutador (clase Router),
// registra la vista de inicio y pone en marcha la navegación por hash.

import { Router } from "./router.js";
import { actualizarCabecera } from "./login.js";

async function cargarAyuda() {
    try {
        const respuesta = await fetch("ayuda.txt");
        if (respuesta.ok) {
            const texto = await respuesta.text();
            const contenedor = document.querySelector("#contenido-ayuda");
            if (contenedor) {
                contenedor.textContent = texto;
            }
        }
    } catch {
        // Si falla la ayuda, no es crítico: la app sigue funcionando.
    }
}

const router = new Router({
    defaultRoute: "/inicio",
});

router.register("/inicio", async () => {
    await cargarAyuda();
    actualizarCabecera();
});

document.addEventListener("DOMContentLoaded", async () => {
    router.init();
});
