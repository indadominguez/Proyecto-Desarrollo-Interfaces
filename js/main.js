// js/main.js
// Punto de entrada de la SPA. Instancia el enrutador (clase Router),
// registra las vistas con su ciclo de vida { iniciar, detener } y pone
// en marcha la navegación por hash.

import { Router } from "./router.js";
import { iniciarContacto, detenerContacto } from "./contacto.js";
import { iniciarIngredientes, detenerIngredientes } from "./ingredientes.js";
import { iniciarRecetas, detenerRecetas } from "./recetas.js";
import { iniciarRegistro, detenerRegistro } from "./registro.js";
import { iniciarSesion, detenerSesion, actualizarCabecera } from "./login.js";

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

// Ruta protegida: requiere sesión activa. Sin sesión, el Router redirige a #/inicio-sesion.
router.registerProtected("/ingredientes", async () => {
    actualizarCabecera();
}, {
    iniciar: iniciarIngredientes,
    detener: detenerIngredientes,
});

// Ruta protegida: requiere sesión activa. Sin sesión, el Router redirige a #/inicio-sesion.
router.registerProtected("/recetas", async () => {
    actualizarCabecera();
}, {
    iniciar: iniciarRecetas,
    detener: detenerRecetas,
});

// Ruta de registro: accesible sin sesión para crear cuenta nueva.
// Dentro de la vista, la gestión/edición de otros usuarios se bloquea si no hay sesión.
router.register("/registro", async () => {
    actualizarCabecera();
}, {
    iniciar: iniciarRegistro,
    detener: detenerRegistro,
});

router.register("/inicio-sesion", async () => {
    actualizarCabecera();
}, {
    iniciar: iniciarSesion,
    detener: detenerSesion,
});

document.addEventListener("DOMContentLoaded", async () => {
    router.init();
});
