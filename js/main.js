// js/main.js

import { ingredientes, recetas, numerarDespensa} from "./datos.js";
import {
    crearTarjetaIngrediente,
    crearTarjetaReceta,
    crearDetalleIngrediente,
    crearDetalleReceta
} from "./ui.js";
import { iniciarRegistro } from "./registro.js";
import { iniciarContacto } from "./contacto.js";

// Selectores
const listadoIngredientes = document.querySelector("#listado-ingredientes");
const listadoRecetas = document.querySelector("#listado-recetas");
const detalleIngrediente = document.querySelector("#detalle-ingrediente");
const detalleReceta = document.querySelector("#detalle-receta");
const enlacesMenu = document.querySelectorAll(".barra-lateral__enlace");

// Listeners
document.addEventListener("DOMContentLoaded", () => {
    marcarMenu();
    iniciarPagina();
});

if (listadoIngredientes) {
    listadoIngredientes.addEventListener("click", (e) => {
        const tarjeta = e.target.closest(".tarjeta");
        if (!tarjeta) return;

        mostrarDetalleIngrediente(tarjeta.dataset.id);
    });
}

if (listadoRecetas) {
    listadoRecetas.addEventListener("click", (e) => {
        const tarjeta = e.target.closest(".tarjeta");
        if (!tarjeta) return;

        mostrarDetalleReceta(tarjeta.dataset.id);
    });
}

// Limpieza y renderizado
function limpiarHTML(contenedor) {
    if (!contenedor) return;
    while (contenedor.firstChild) {
        contenedor.removeChild(contenedor.firstChild);
    }
}

function pintarListado(contenedor, lista, crearTarjeta) {
    if (!contenedor) return;
    limpiarHTML(contenedor);

    lista.forEach((elemento) => {
        contenedor.append(crearTarjeta(elemento));
    });
}

function pintarDetalle(contenedor, nodoDetalle) {
    if (!contenedor) return;
    const fichaAnterior = contenedor.querySelector(".detalle");
    if (fichaAnterior) {
        fichaAnterior.remove();
    }
    contenedor.append(nodoDetalle);
}

// Detalle y arranque
function marcarTarjetaActiva(contenedor, id) {
    if (!contenedor) return;
    const tarjetas = contenedor.querySelectorAll(".tarjeta");
    tarjetas.forEach((tarjeta) => {
        tarjeta.classList.toggle("tarjeta--activa", String(tarjeta.dataset.id) === String(id));
    });
}

function mostrarDetalleIngrediente(id) {
    const ingrediente = ingredientes.find((item) => String(item.id) === String(id));
    if (!ingrediente) return;

    marcarTarjetaActiva(listadoIngredientes, id);
    pintarDetalle(detalleIngrediente, crearDetalleIngrediente(ingrediente));
}

function mostrarDetalleReceta(id) {
    const receta = recetas.find((item) => String(item.id) === String(id));
    if (!receta) return;

    marcarTarjetaActiva(listadoRecetas, id);
    pintarDetalle(detalleReceta, crearDetalleReceta(receta, ingredientes));
}

function marcarMenu() {
    const archivo = window.location.pathname.split("/").pop() || "index.html";

    enlacesMenu.forEach((enlace) => {
        if (enlace.getAttribute("href") === archivo) {
            enlace.classList.add("barra-lateral__enlace--activo");
        }
    });
}

function iniciarPagina() {
    const pagina = document.body.dataset.page;

    if (pagina === "ingredientes") {
        const resumen = numerarDespensa(ingredientes);
        const resumenDespensa = document.querySelector("#resumen-despensa");
        if (resumenDespensa) {
            resumenDespensa.textContent = `${resumen.ingredientes} ingredientes en total · ${resumen.agotados} agotados`;
        }
        pintarListado(listadoIngredientes, ingredientes, crearTarjetaIngrediente);
    } else if (pagina === "recetas") {
        pintarListado(listadoRecetas, recetas, crearTarjetaReceta);
    } else if (pagina === "registro") {
        iniciarRegistro();
    } else if (pagina === "contacto") {
        iniciarContacto();
    }
}

/* Modo oscuro global: busca el botón ya inyectado en el HTML de cada página */
function initModoOscuro() {
    const btn = document.getElementById("btnModoOscuro");
    if (!btn) return;

    const aplicarModo = (oscuro) => {
        document.documentElement.style.colorScheme = oscuro ? "dark" : "light";
        btn.textContent = oscuro ? "Modo claro" : "Modo oscuro";
    };

    btn.addEventListener("click", () => {
        const oscuro = document.documentElement.style.colorScheme === "dark";
        aplicarModo(!oscuro);
    });
}

document.addEventListener("DOMContentLoaded", () => {
    marcarMenu();
    iniciarPagina();
    initModoOscuro();
});



