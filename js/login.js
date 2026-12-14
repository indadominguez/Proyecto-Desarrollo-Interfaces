// js/login.js
// Inicio de sesión simulado: comprueba acceso contra la API sin contraseña.
// Guarda el usuario en sessionStorage y actualiza la cabecera sin recargar.
// Expone iniciarSesion() / detenerSesion() para el ciclo de vida del Router.

import { obtenerTodos } from "./almacen.js";
import {
    validarRequerido,
    validarLongitud,
    validarUsuario,
    validarEmail
} from "./validacion.js";

const COLECCION = "usuarios";

// AbortController para limpiar todos los listeners de esta vista al salir
let controlador = null;

const controles = {
    usuario: null,
    correo: null
};

const tocados = new Set();

let formulario;
let estado;
let campos = [];

function iniciarSesion() {
    formulario = document.querySelector("#formulario-acceso");

    if (!formulario) return;

    // Crear un AbortController propio de esta instancia de la vista
    controlador = new AbortController();
    const signal = controlador.signal;

    controles.usuario = document.querySelector("#login-usuario");
    controles.correo = document.querySelector("#login-correo");
    estado = document.querySelector("#estado-acceso");

    campos = [controles.usuario, controles.correo].filter(Boolean);

    formulario.addEventListener("submit", manejarEnvio, { signal });

    campos.forEach((campo) => {
        campo.addEventListener("blur", () => {
            tocados.add(campo);
            validarYMostrar(campo);
        }, { signal });

        campo.addEventListener("input", () => {
            if (!tocados.has(campo)) return;
            validarYMostrar(campo);
        }, { signal });
    });

    limpiarErrores();
}

function detenerSesion() {
    // Abortar todos los listeners de esta vista
    if (controlador) {
        controlador.abort();
        controlador = null;
    }

    // Limpiar errores y estado visual residual del formulario
    if (estado) {
        estado.textContent = "";
        estado.hidden = true;
    }

    campos.forEach((campo) => {
        campo.setAttribute("aria-invalid", "false");
        campo.removeAttribute("aria-describedby");
        const errorSpan = document.getElementById(`error-${campo.id}`);
        if (errorSpan) {
            errorSpan.textContent = "";
        }
    });

    tocados.clear();
}

async function manejarEnvio(evento) {
    evento.preventDefault();

    const primerInvalido = validarFormulario();

    if (primerInvalido) {
        primerInvalido.focus();
        return;
    }

    const datos = {
        usuario: controles.usuario.value.trim(),
        correo: controles.correo.value.trim()
    };

    try {
        const parametros = new URLSearchParams();
        parametros.set("usuario", datos.usuario);
        parametros.set("correo", datos.correo);

        const usuarios = await obtenerTodos(COLECCION, parametros);

        if (!Array.isArray(usuarios) || usuarios.length === 0) {
            mostrarErrorAcceso("Usuario o correo incorrectos.");
            return;
        }

        const usuario = usuarios[0];

        sessionStorage.setItem("usuarioEatBens", usuario.usuario);
        sessionStorage.setItem("usuarioEatBensId", String(usuario.id));

        estado.textContent = "";
        limpiarErrores();

        actualizarCabecera();
        formulario.reset();

        // Redirección tras login: a la ruta de destino guardada (si venía de una
        // ruta protegida) o a #/inicio por defecto.
        const rutaDestino = sessionStorage.getItem("rutaDestino");
        if (rutaDestino) {
            sessionStorage.removeItem("rutaDestino");
            window.dispatchEvent(new CustomEvent("sesionIniciada", { detail: { usuario } }));
            location.hash = rutaDestino;
        } else {
            window.dispatchEvent(new CustomEvent("sesionIniciada", { detail: { usuario } }));
            location.hash = "/inicio";
        }
    } catch (error) {
        console.error(error);
        mostrarErrorAcceso("No se pudo conectar con el servidor. Inténtalo de nuevo más tarde.");
    }
}

function validarFormulario() {
    let primerInvalido = null;

    campos.forEach((campo) => {
        tocados.add(campo);

        const error = validarCampo(campo);
        mostrarError(campo, error);

        if (error && !primerInvalido) {
            primerInvalido = campo;
        }
    });

    return primerInvalido;
}

function validarCampo(campo) {
    const etiqueta = obtenerEtiqueta(campo);

    if (campo.required) {
        const errorRequerido = validarRequerido(campo.value, etiqueta);
        if (errorRequerido) return errorRequerido;
    }

    const valor = campo.value.trim();
    if (!valor) return null;

    const errorLongitud = validarLongitud(
        valor,
        campo.minLength,
        campo.maxLength,
        etiqueta
    );
    if (errorLongitud) return errorLongitud;

    switch (campo.id) {
    case "login-usuario":
        return validarUsuario(valor);
    case "login-correo":
        return validarEmail(valor);
    default:
        return null;
    }
}

function validarYMostrar(campo) {
    const error = validarCampo(campo);
    mostrarError(campo, error);
}

function mostrarError(campo, mensaje) {
    const contenedorError = document.getElementById(`error-${campo.id}`);

    if (contenedorError) {
        contenedorError.textContent = mensaje || "";
    }

    campo.setAttribute("aria-invalid", mensaje ? "true" : "false");

    const descritos = [];
    if (contenedorError) descritos.push(contenedorError.id);

    if (descritos.length) {
        campo.setAttribute("aria-describedby", descritos.join(" "));
    } else {
        campo.removeAttribute("aria-describedby");
    }
}

function obtenerEtiqueta(campo) {
    const etiqueta = document.querySelector(`label[for="${campo.id}"]`);

    return etiqueta
        ? etiqueta.textContent.trim()
        : "Este campo";
}

function mostrarErrorAcceso(mensaje) {
    if (estado) {
        estado.textContent = mensaje;
        estado.hidden = false;
    }
}

function limpiarErrores() {
    tocados.clear();
    campos.forEach((campo) => mostrarError(campo, null));
    if (estado) {
        estado.textContent = "";
        estado.hidden = true;
    }
}

function actualizarCabecera() {
    const usuario = sessionStorage.getItem("usuarioEatBens");
    const marca = document.querySelector(".barra-lateral__marca");

    // Quitar usuario previo si lo había
    const previo = document.querySelector("#usuario-sesion");
    if (previo) previo.remove();

    const botonSalirPrevio = document.querySelector("#boton-salir");
    if (botonSalirPrevio) botonSalirPrevio.remove();

    if (marca && usuario) {
        const bienvenida = document.createElement("span");
        bienvenida.id = "usuario-sesion";
        bienvenida.classList.add("barra-lateral__usuario");
        bienvenida.textContent = ` · Conectado como ${usuario}`;
        marca.append(bienvenida);

        const botonSalir = document.createElement("button");
        botonSalir.id = "boton-salir";
        botonSalir.type = "button";
        botonSalir.classList.add("barra-lateral__boton-salir");
        botonSalir.textContent = "Cerrar sesión";
        botonSalir.addEventListener("click", cerrarSesion);
        marca.append(botonSalir);
    }
}

function cerrarSesion() {
    sessionStorage.removeItem("usuarioEatBens");
    sessionStorage.removeItem("usuarioEatBensId");
    sessionStorage.removeItem("rutaDestino");
    actualizarCabecera();
    window.dispatchEvent(new CustomEvent("sesionCerrada"));

    // Redirección inteligente tras logout:
    // - Si la vista actual es protegida (#/recetas o #/ingredientes), ir al login.
    // - En cualquier otro caso, ir a #/inicio.
    const hashActual = location.hash.replace(/^#\/?/, "").split("#")[0];
    const rutaActual = "/" + (hashActual || "inicio");

    if (rutaActual === "/recetas" || rutaActual === "/ingredientes") {
        location.hash = "/inicio-sesion";
    } else {
        location.hash = "/inicio";
    }
}

export { iniciarSesion, detenerSesion, actualizarCabecera, cerrarSesion };
