// js/main.js
// Punto de entrada de la aplicación. Orquesta la carga de datos desde la API,
// el renderizado de listados y detalles, y la navegación entre páginas.

import { obtenerTodos } from "./almacen.js";
import {
    crearTarjetaIngrediente,
    crearTarjetaReceta,
    crearDetalleIngrediente,
    crearDetalleReceta
} from "./ui.js";
import { iniciarRegistro } from "./registro.js";
import { iniciarContacto } from "./contacto.js";
import { iniciarSesion, actualizarCabecera } from "./login.js";

// Selectores
const listadoIngredientes = document.querySelector("#listado-ingredientes");
const listadoRecetas = document.querySelector("#listado-recetas");
const detalleIngrediente = document.querySelector("#detalle-ingrediente");
const detalleReceta = document.querySelector("#detalle-receta");
const enlacesMenu = document.querySelectorAll(".barra-lateral__enlace");

// Contenedores de estado (se crean dinámicamente en la página de ingredientes)
let contenedorCargando;
let contenedorError;
let inputBusqueda;
let filtroCategoria;
let selectOrden;

// Estado
let ingredientes = [];
let recetas = [];

function numerarDespensa(lista) {
    if (!Array.isArray(lista)) {
        return { ingredientes: 0, agotados: 0 };
    }

    let agotados = 0;
    for (const ingrediente of lista) {
        const estado = ingrediente?.cantidadCasa;
        if (typeof estado !== "string") continue;
        if (estado.trim().toLowerCase() === "agotado") {
            agotados++;
        }
    }
    return { ingredientes: lista.length, agotados };
}

// ---------------------------------------------------------------------------
// Utilidades de renderizado
// ---------------------------------------------------------------------------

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

// ---------------------------------------------------------------------------
// Estados de carga y error (listado de ingredientes)
// ---------------------------------------------------------------------------

function mostrarCargando(mostrar) {
    if (!contenedorCargando) return;
    contenedorCargando.hidden = !mostrar;
}

function mostrarErrorServidor(mensaje) {
    if (!contenedorError) return;
    contenedorError.textContent = mensaje;
    contenedorError.hidden = false;
}

function ocultarErrorServidor() {
    if (!contenedorError) return;
    contenedorError.hidden = true;
}

// ---------------------------------------------------------------------------
// Búsqueda, filtro y ordenación (resueltos por el servidor)
// ---------------------------------------------------------------------------

function construirParametros() {
    const parametros = new URLSearchParams();

    const texto = inputBusqueda ? inputBusqueda.value.trim() : "";
    if (texto) {
        parametros.set("q", texto);
    }

    const categoria = filtroCategoria ? filtroCategoria.value : "";
    if (categoria) {
        parametros.set("categoria", categoria);
    }

    const orden = selectOrden ? selectOrden.value : "";
    if (orden) {
        const [campo, direccion] = orden.split(":");
        parametros.set("_sort", campo);
        parametros.set("_order", direccion);
    }

    return parametros;
}

async function cargarIngredientes() {
    if (!listadoIngredientes) return;

    mostrarCargando(true);
    ocultarErrorServidor();

    try {
        const parametros = construirParametros();
        ingredientes = await obtenerTodos("ingredientes", parametros);
        pintarListado(listadoIngredientes, ingredientes, crearTarjetaIngrediente);

        const resumen = numerarDespensa(ingredientes);
        const resumenDespensa = document.querySelector("#resumen-despensa");
        if (resumenDespensa) {
            resumenDespensa.textContent = `${resumen.ingredientes} ingredientes en total · ${resumen.agotados} agotados`;
        }

        if (ingredientes.length === 0) {
            mostrarErrorServidor("No se encontraron ingredientes con esos criterios.");
        }
    } catch (error) {
        console.error(error);
        mostrarErrorServidor("No se pudo conectar con el servidor. Inténtalo de nuevo más tarde.");
        limpiarHTML(listadoIngredientes);
    } finally {
        mostrarCargando(false);
    }
}

async function cargarRecetas() {
    if (!listadoRecetas) return;

    mostrarCargando(true);
    ocultarErrorServidor();

    try {
        recetas = await obtenerTodos("recetas");
        pintarListado(listadoRecetas, recetas, crearTarjetaReceta);
    } catch (error) {
        console.error(error);
        mostrarErrorServidor("No se pudo conectar con el servidor. Inténtalo de nuevo más tarde.");
        limpiarHTML(listadoRecetas);
    } finally {
        mostrarCargando(false);
    }
}

// ---------------------------------------------------------------------------
// Ayuda (fichero de texto cargado con fetch y response.text())
// ---------------------------------------------------------------------------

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

// ---------------------------------------------------------------------------
// Arranque de página
// ---------------------------------------------------------------------------

async function iniciarPagina() {
    const pagina = document.body.dataset.page;

    if (pagina === "ingredientes") {
        await cargarIngredientes();
    } else if (pagina === "recetas") {
        await cargarRecetas();
    } else if (pagina === "registro") {
        iniciarRegistro();
    } else if (pagina === "contacto") {
        iniciarContacto();
    } else if (pagina === "inicio-sesion") {
        iniciarSesion();
    }

    // Cargar ayuda solo en la página de inicio
    if (pagina === "inicio") {
        await cargarAyuda();
    }

    actualizarCabecera();
}

// ---------------------------------------------------------------------------
// Listeners
// ---------------------------------------------------------------------------

document.addEventListener("DOMContentLoaded", async () => {
    marcarMenu();
    await iniciarPagina();

    // Conectar controles de búsqueda/filtro/orden solo en la página de ingredientes
    if (document.body.dataset.page === "ingredientes") {
        inputBusqueda = document.querySelector("#busqueda-ingredientes");
        filtroCategoria = document.querySelector("#filtro-categoria");
        selectOrden = document.querySelector("#orden-ingredientes");
        contenedorCargando = document.querySelector("#cargando-ingredientes");
        contenedorError = document.querySelector("#error-ingredientes");

        // Rellenar categorías del filtro con los datos ya cargados
        if (filtroCategoria) {
            const categorias = [...new Set(ingredientes.map((ing) => ing.categoria))];
            categorias.forEach((cat) => {
                const opcion = document.createElement("option");
                opcion.value = cat;
                opcion.textContent = cat;
                filtroCategoria.append(opcion);
            });
        }

        if (listadoIngredientes) {
            listadoIngredientes.addEventListener("click", (e) => {
                const tarjeta = e.target.closest(".tarjeta");
                if (!tarjeta) return;
                mostrarDetalleIngrediente(tarjeta.dataset.id);
            });
        }

        if (inputBusqueda) {
            inputBusqueda.addEventListener("input", () => {
                cargarIngredientes();
            });
        }

        if (filtroCategoria) {
            filtroCategoria.addEventListener("change", () => {
                cargarIngredientes();
            });
        }

        if (selectOrden) {
            selectOrden.addEventListener("change", () => {
                cargarIngredientes();
            });
        }
    }

    if (listadoRecetas) {
        listadoRecetas.addEventListener("click", (e) => {
            const tarjeta = e.target.closest(".tarjeta");
            if (!tarjeta) return;
            mostrarDetalleReceta(tarjeta.dataset.id);
        });
    }
});
