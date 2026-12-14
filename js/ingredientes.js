// js/ingredientes.js
// Listado de ingredientes, búsqueda, filtro, ordenación y panel de detalle.
// Ahora lee los datos a través de la API (almacen.js).
// Expone iniciarIngredientes() / detenerIngredientes() para el ciclo de vida del Router.

import { obtenerTodos } from "./almacen.js";
import { crearTarjetaIngrediente, crearDetalleIngrediente } from "./ui.js";

// AbortController para limpiar todos los listeners de esta vista al salir
let controlador = null;

// Selectores (se rellenan en iniciarIngredientes)
let listadoIngredientes;
let detalleIngrediente;
let contenedorCargando;
let contenedorError;
let inputBusqueda;
let filtroCategoria;
let selectOrden;

// Estado
let ingredientes = [];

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

function iniciarIngredientes() {
    if (!listadoIngredientes) {
        listadoIngredientes = document.querySelector("#listado-ingredientes");
        detalleIngrediente = document.querySelector("#detalle-ingrediente");
        contenedorCargando = document.querySelector("#cargando-ingredientes");
        contenedorError = document.querySelector("#error-ingredientes");
        inputBusqueda = document.querySelector("#busqueda-ingredientes");
        filtroCategoria = document.querySelector("#filtro-categoria");
        selectOrden = document.querySelector("#orden-ingredientes");
    }

    // Crear un AbortController propio de esta instancia de la vista
    controlador = new AbortController();
    const signal = controlador.signal;

    cargarIngredientes();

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
        }, { signal });
    }

    if (inputBusqueda) {
        inputBusqueda.addEventListener("input", () => {
            cargarIngredientes();
        }, { signal });
    }

    if (filtroCategoria) {
        filtroCategoria.addEventListener("change", () => {
            cargarIngredientes();
        }, { signal });
    }

    if (selectOrden) {
        selectOrden.addEventListener("change", () => {
            cargarIngredientes();
        }, { signal });
    }
}

function detenerIngredientes() {
    // Abortar todos los listeners de esta vista
    if (controlador) {
        controlador.abort();
        controlador = null;
    }

    // Cerrar / restablecer el panel de detalle lateral al salir de la vista
    if (listadoIngredientes) {
        const tarjetas = listadoIngredientes.querySelectorAll(".tarjeta");
        tarjetas.forEach((tarjeta) => {
            tarjeta.classList.remove("tarjeta--activa");
        });
    }

    if (detalleIngrediente) {
        limpiarHTML(detalleIngrediente);
    }

    ocultarErrorServidor();

    // Reiniciar controles de búsqueda/filtro/orden para la próxima entrada
    if (inputBusqueda) inputBusqueda.value = "";
    if (filtroCategoria) filtroCategoria.selectedIndex = 0;
    if (selectOrden) selectOrden.selectedIndex = 0;

    ingredientes = [];
}

export { iniciarIngredientes, detenerIngredientes };
