// js/login.js
// Inicio de sesión simulado: comprueba acceso contra la API sin contraseña.
// Guarda el usuario en sessionStorage y actualiza la cabecera sin recargar.

import { obtenerTodos } from "./almacen.js";
import {
    validarRequerido,
    validarLongitud,
    validarUsuario,
    validarEmail
} from "./validacion.js";

const COLECCION = "usuarios";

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

    controles.usuario = document.querySelector("#login-usuario");
    controles.correo = document.querySelector("#login-correo");
    estado = document.querySelector("#estado-acceso");

    campos = [controles.usuario, controles.correo].filter(Boolean);

    formulario.addEventListener("submit", manejarEnvio);

    campos.forEach((campo) => {
        campo.addEventListener("blur", () => {
            tocados.add(campo);
            validarYMostrar(campo);
        });

        campo.addEventListener("input", () => {
            if (!tocados.has(campo)) return;
            validarYMostrar(campo);
        });
    });

    limpiarErrores();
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

        window.dispatchEvent(new CustomEvent("sesionIniciada", { detail: { usuario } }));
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
    actualizarCabecera();
    window.dispatchEvent(new CustomEvent("sesionCerrada"));
}

export { iniciarSesion, actualizarCabecera, cerrarSesion };
