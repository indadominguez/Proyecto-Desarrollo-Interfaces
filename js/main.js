// js/main.js
// Punto de entrada de la SPA. Instancia el enrutador (clase Router),
// registra las vistas con su ciclo de vida { iniciar, detener } y pone
// en marcha la navegación por hash.

import { Router } from "./router.js";
import { iniciarContacto, detenerContacto } from "./contacto.js";
import { iniciarIngredientes, detenerIngredientes } from "./ingredientes.js";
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

router.register("/contacto", async () => {
    actualizarCabecera();
}, {
    iniciar: iniciarContacto,
    detener: detenerContacto,
});

router.register("/ingredientes", async () => {
    actualizarCabecera();
}, {
    iniciar: iniciarIngredientes,
    detener: detenerIngredientes,
});

document.addEventListener("DOMContentLoaded", async () => {
    router.init();
});
