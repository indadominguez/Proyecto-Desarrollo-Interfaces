// js/registro.js
// Formulario de registro de usuarios y vista «Usuarios registrados».
// Ahora lee y guarda los usuarios a través de la API (almacen.js).
// Expone iniciarRegistro() / detenerRegistro() para el ciclo de vida del Router.

import {
    obtenerTodos,
    obtenerPorId,
    crear,
    actualizar,
    borrar
} from "./almacen.js";
import {
    validarRequerido,
    validarLongitud,
    validarUsuario,
    validarEmail,
    validarContrasena,
    validarRepeticion,
    validarFechaNacimiento,
    validarCondiciones
} from "./validacion.js";
import { crearElementoUsuario } from "./ui.js";

const COLECCION = "usuarios";

// AbortController para limpiar todos los listeners de esta vista al salir
let controlador = null;

const controles = {
    usuario: null,
    correo: null,
    contrasena: null,
    repeticion: null,
    nacimiento: null,
    condiciones: null
};

const tocados = new Set();

let formulario;
let listado;
let vacio;
let idOculto;
let modo;
let estado;
let cancelar;
let seguridad;
let botonEnviar;
let campos = [];

async function leerUsuarios() {
    try {
        return await obtenerTodos(COLECCION);
    } catch {
        return [];
    }
}

async function buscarUsuario(id) {
    try {
        return await obtenerPorId(COLECCION, id);
    } catch {
        return null;
    }
}

function iniciarRegistro() {
    formulario = document.querySelector("#formulario-registro");

    if (!formulario) return;

    // Crear un AbortController propio de esta instancia de la vista
    controlador = new AbortController();
    const signal = controlador.signal;

    listado = document.querySelector("#listado-usuarios");
    vacio = document.querySelector("#usuarios-vacio");
    idOculto = document.querySelector("#registro-id");
    modo = document.querySelector("#registro-modo");
    estado = document.querySelector("#estado-registro");
    cancelar = document.querySelector("#registro-cancelar");
    seguridad = document.querySelector("#registro-seguridad");
    botonEnviar = formulario.querySelector('button[type="submit"]');

    controles.usuario = document.querySelector("#registro-usuario");
    controles.correo = document.querySelector("#registro-correo");
    controles.contrasena = document.querySelector("#registro-contrasena");
    controles.repeticion = document.querySelector("#registro-contrasena-repetida");
    controles.nacimiento = document.querySelector("#registro-nacimiento");
    controles.condiciones = document.querySelector("#registro-condiciones");

    campos = Object.values(controles).filter(Boolean);

    formulario.addEventListener("submit", manejarEnvio, { signal });
    cancelar.addEventListener("click", reiniciarFormulario, { signal });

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

    controles.contrasena.addEventListener("input", () => {
        if (seguridad.hidden) return;
        if (!tocados.has(controles.repeticion)) return;

        validarYMostrar(controles.repeticion);
    }, { signal });

    listado.addEventListener("click", manejarAccionUsuario, { signal });

    limpiarErrores();
    pintarUsuarios();

    // Solo se puede crear o editar usuarios con sesión iniciada
    const tieneSesion = sessionStorage.getItem("usuarioEatBens");
    if (!tieneSesion) {
        botonEnviar.disabled = true;
        estado.textContent = "Debes iniciar sesión para crear o editar usuarios.";
    }
}

function detenerRegistro() {
    // Abortar todos los listeners de esta vista
    if (controlador) {
        controlador.abort();
        controlador = null;
    }

    // Limpiar errores y estado visual residual del formulario
    if (estado) {
        estado.textContent = "";
    }

    campos.forEach((campo) => {
        campo.setAttribute("aria-invalid", "false");
        campo.removeAttribute("aria-describedby");
        const errorSpan = document.getElementById(`error-${campo.id}`);
        if (errorSpan) {
            errorSpan.textContent = "";
        }
    });

    // Limpiar el conjunto de campos tocados para la próxima entrada
    tocados.clear();

    // Si había un usuario en edición, restablecer el formulario
    if (idOculto) {
        idOculto.value = "";
    }
    if (seguridad) {
        seguridad.hidden = false;
    }
    if (modo) {
        modo.hidden = true;
        modo.textContent = "";
    }
    if (cancelar) {
        cancelar.hidden = true;
    }
    if (botonEnviar) {
        botonEnviar.textContent = "Crear cuenta";
        botonEnviar.disabled = false;
    }
}

async function manejarEnvio(evento) {
    evento.preventDefault();

    const tieneSesion = sessionStorage.getItem("usuarioEatBens");
    if (!tieneSesion) {
        estado.textContent = "Debes iniciar sesión para crear o editar usuarios.";
        return;
    }

    const esEdicion = idOculto.value !== "";
    const primerInvalido = validarFormulario(esEdicion);

    if (primerInvalido) {
        primerInvalido.focus();
        return;
    }

    const datos = {
        usuario: controles.usuario.value.trim(),
        correo: controles.correo.value.trim(),
        fechaNacimiento: controles.nacimiento.value,
        condiciones: controles.condiciones.checked
    };

    try {
        if (esEdicion) {
            await actualizar(COLECCION, idOculto.value, datos);
            estado.textContent = "Usuario actualizado correctamente.";
        } else {
            // La contraseña se valida, pero no forma parte del dato guardado.
            await crear(COLECCION, {
                ...datos,
                creadoEn: new Date().toISOString()
            });
            estado.textContent = "Cuenta creada correctamente.";
        }

        reiniciarFormulario();
        await pintarUsuarios();
    } catch (error) {
        console.error(error);
        estado.textContent = "No se pudo guardar el usuario. Inténtalo de nuevo más tarde.";
    }
}

function validarFormulario(esEdicion) {
    let primerInvalido = null;

    const camposAValidar = esEdicion
        ? campos.filter((campo) => campo !== controles.contrasena && campo !== controles.repeticion)
        : campos;

    camposAValidar.forEach((campo) => {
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
    if (campo.type === "checkbox") {
        return campo === controles.condiciones
            ? validarCondiciones(campo.checked)
            : null;
    }

    const etiqueta = obtenerEtiqueta(campo);

    if (campo.required) {
        const errorRequerido = validarRequerido(campo.value, etiqueta);
        if (errorRequerido) return errorRequerido;
    }

    const esContrasena =
        campo.id === "registro-contrasena" ||
        campo.id === "registro-contrasena-repetida";
    const valor = esContrasena ? campo.value : campo.value.trim();
    if (!valor) return null;

    const errorLongitud = validarLongitud(
        valor,
        campo.minLength,
        campo.maxLength,
        etiqueta
    );
    if (errorLongitud) return errorLongitud;

    switch (campo.id) {
    case "registro-usuario":
        return validarUsuario(valor);
    case "registro-correo":
        return validarEmail(valor);
    case "registro-contrasena":
        return validarContrasena(campo.value);
    case "registro-contrasena-repetida":
        return validarRepeticion(campo.value, controles.contrasena.value);
    case "registro-nacimiento":
        return validarFechaNacimiento(valor, campo.min, campo.max);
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
    const ayuda = document.getElementById(`ayuda-${campo.id}`);

    if (contenedorError) {
        contenedorError.textContent = mensaje || "";
    }

    campo.setAttribute("aria-invalid", mensaje ? "true" : "false");

    // aria-describedby siempre apunta a la ayuda y al error del campo.
    const descritos = [];
    if (ayuda) descritos.push(ayuda.id);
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

async function manejarAccionUsuario(evento) {
    const boton = evento.target.closest("button[data-accion]");
    if (!boton) return;

    const articulo = boton.closest(".usuario");
    if (!articulo) return;

    const id = articulo.dataset.id;

    if (boton.dataset.accion === "editar") {
        await cargarUsuario(id);
    } else if (boton.dataset.accion === "borrar") {
        await eliminarUsuario(id);
    }
}

async function cargarUsuario(id) {
    const usuario = await buscarUsuario(id);
    if (!usuario) return;

    idOculto.value = usuario.id;
    controles.usuario.value = usuario.usuario;
    controles.correo.value = usuario.correo;
    controles.nacimiento.value = usuario.fechaNacimiento;
    controles.condiciones.checked = Boolean(usuario.condiciones);
    controles.contrasena.value = "";
    controles.repeticion.value = "";

    seguridad.hidden = true;
    modo.hidden = false;
    modo.textContent = `Editando la cuenta de ${usuario.usuario}.`;
    cancelar.hidden = false;
    botonEnviar.textContent = "Guardar cambios";

    limpiarErrores();
    estado.textContent = "";

    formulario.scrollIntoView({ behavior: "smooth", block: "start" });
    controles.usuario.focus({ preventScroll: true });
}

async function eliminarUsuario(id) {
    const tieneSesion = sessionStorage.getItem("usuarioEatBens");
    if (!tieneSesion) {
        estado.textContent = "Debes iniciar sesión para borrar usuarios.";
        return;
    }

    const usuario = await buscarUsuario(id);
    if (!usuario) return;

    const confirmado = window.confirm(
        `¿Seguro que quieres borrar la cuenta de ${usuario.usuario}?`
    );

    if (!confirmado) return;

    try {
        await borrar(COLECCION, id);

        if (idOculto.value === id) {
            reiniciarFormulario();
        }

        await pintarUsuarios();
        estado.textContent = "Usuario eliminado correctamente.";
    } catch (error) {
        console.error(error);
        estado.textContent = "No se pudo eliminar el usuario. Inténtalo de nuevo más tarde.";
    }
}

async function pintarUsuarios() {
    if (!listado) return;

    const usuarios = await leerUsuarios();
    listado.replaceChildren();

    usuarios.forEach((usuario) => {
        listado.append(crearElementoUsuario(usuario));
    });

    listado.hidden = usuarios.length === 0;

    if (vacio) {
        vacio.hidden = usuarios.length > 0;
    }
}

function limpiarErrores() {
    tocados.clear();
    campos.forEach((campo) => mostrarError(campo, null));
}

function reiniciarFormulario() {
    formulario.reset();

    idOculto.value = "";
    seguridad.hidden = false;
    modo.hidden = true;
    modo.textContent = "";
    cancelar.hidden = true;
    botonEnviar.textContent = "Crear cuenta";

    limpiarErrores();
    estado.textContent = "";
}

export { iniciarRegistro, detenerRegistro };
