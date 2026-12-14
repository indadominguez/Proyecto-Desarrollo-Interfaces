// js/recetas.js
// Catálogo de recetas y ficha de detalle.
// Ahora lee los datos a través de la API (almacen.js).
// Expone iniciarRecetas() / detenerRecetas() para el ciclo de vida del Router.

import { obtenerTodos } from "./almacen.js";
import { crearTarjetaReceta, crearDetalleReceta } from "./ui.js";

// AbortController para limpiar todos los listeners de esta vista al salir
let controlador = null;

// Selectores (se rellenan en iniciarRecetas)
let listadoRecetas;
let detalleReceta;

// Estado
let recetas = [];
let ingredientes = [];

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

function marcarTarjetaActiva(contenedor, id) {
    if (!contenedor) return;
    const tarjetas = contenedor.querySelectorAll(".tarjeta");
    tarjetas.forEach((tarjeta) => {
        tarjeta.classList.toggle("tarjeta--activa", String(tarjeta.dataset.id) === String(id));
    });
}

function mostrarDetalleReceta(id) {
    const receta = recetas.find((item) => String(item.id) === String(id));
    if (!receta) return;

    marcarTarjetaActiva(listadoRecetas, id);
    pintarDetalle(detalleReceta, crearDetalleReceta(receta, ingredientes));
}

async function cargarRecetas() {
    if (!listadoRecetas) return;

    try {
        recetas = await obtenerTodos("recetas");
        // Cargar ingredientes para poder resolver los ingredientes de cada receta
        ingredientes = await obtenerTodos("ingredientes");
        pintarListado(listadoRecetas, recetas, crearTarjetaReceta);
    } catch (error) {
        console.error(error);
        limpiarHTML(listadoRecetas);
    }
}

function iniciarRecetas() {
    listadoRecetas = document.querySelector("#listado-recetas");
    detalleReceta = document.querySelector("#detalle-receta");

    // Crear un AbortController propio de esta instancia de la vista
    controlador = new AbortController();
    const signal = controlador.signal;

    cargarRecetas();

    if (listadoRecetas) {
        listadoRecetas.addEventListener("click", (e) => {
            const tarjeta = e.target.closest(".tarjeta");
            if (!tarjeta) return;
            mostrarDetalleReceta(tarjeta.dataset.id);
        }, { signal });
    }
}

function detenerRecetas() {
    // Abortar todos los listeners de esta vista
    if (controlador) {
        controlador.abort();
        controlador = null;
    }

    // Cerrar / restablecer el panel de detalle lateral al salir de la vista
    if (listadoRecetas) {
        const tarjetas = listadoRecetas.querySelectorAll(".tarjeta");
        tarjetas.forEach((tarjeta) => {
            tarjeta.classList.remove("tarjeta--activa");
        });
    }

    if (detalleReceta) {
        limpiarHTML(detalleReceta);
    }

    recetas = [];
    ingredientes = [];
}

export { iniciarRecetas, detenerRecetas };
