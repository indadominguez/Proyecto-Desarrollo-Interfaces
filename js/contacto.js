// js/contacto.js
// Formulario de contacto y vista «Mensajes enviados».
// Ahora lee y guarda los mensajes a través de la API (almacen.js).
// La cookie del formulario de contacto se queda como estaba.
// Expone iniciarContacto() / detenerContacto() para el ciclo de vida del Router.

import {
    obtenerTodos,
    obtenerPorId,
    crear,
    borrar
} from "./almacen.js";
import {
    validarRequerido,
    validarLongitud,
    validarEmail,
    validarTelefono
} from "./validacion.js";
import { crearElementoMensaje } from "./ui.js";

const COLECCION = "mensajes";
const COOKIE_CONTACTO = "eatbens_ultimo_contacto";
const DIAS_COOKIE = 365;

// AbortController para limpiar todos los listeners de esta vista al salir
let controlador = null;

async function leerMensajes() {
    try {
        return await obtenerTodos(COLECCION);
    } catch {
        return [];
    }
}

async function buscarMensaje(id) {
    try {
        return await obtenerPorId(COLECCION, id);
    } catch {
        return null;
    }
}

const controles = {
    nombre: null,
    correo: null,
    telefono: null,
    preferencia: null,
    motivo: null,
    mensaje: null
};

const tocados = new Set();

let formulario;
let listado;
let vacio;
let estadoFormulario;
let estadoMensajes;
let contador;
let ayudaTelefono;
let campos = [];

function iniciarContacto() {
    formulario = document.querySelector("#formulario-contacto");

    if (!formulario) return;

    // Crear un AbortController propio de esta instancia de la vista
    controlador = new AbortController();
    const signal = controlador.signal;

    controles.nombre = document.querySelector("#contacto-nombre");
    controles.correo = document.querySelector("#contacto-correo");
    controles.telefono = document.querySelector("#contacto-telefono");
    controles.preferencia = document.querySelector("#contacto-preferencia-llamada");
    controles.motivo = document.querySelector("#contacto-motivo");
    controles.mensaje = document.querySelector("#contacto-mensaje");

    listado = document.querySelector("#listado-mensajes");
    vacio = document.querySelector("#mensajes-vacio");
    estadoFormulario = document.querySelector("#estado-contacto");
    estadoMensajes = document.querySelector("#estado-mensajes");
    contador = document.querySelector("#contador-contacto-mensaje");
    ayudaTelefono = document.querySelector("#ayuda-contacto-telefono");

    campos = [
        controles.nombre,
        controles.correo,
        controles.telefono,
        controles.motivo,
        controles.mensaje
    ];

    formulario.addEventListener("submit", manejarEnvio, { signal });

    campos.forEach((campo) => {
        campo.addEventListener("blur", () => {
            tocados.add(campo);
            validarYMostrar(campo);

            if (campo.value.trim()) {
                const errorSpan = document.getElementById(`error-${campo.id}`);
                const valido = !errorSpan || errorSpan.textContent.trim() === "";
                if (valido) {
                    guardarCookieContacto();
                }
            }
        }, { signal });

        campo.addEventListener("input", () => {
            if (campo === controles.mensaje) {
                actualizarContador();
            }

            if (!tocados.has(campo)) return;
            validarYMostrar(campo);
        }, { signal });
    });

    controles.motivo.addEventListener("change", () => {
        tocados.add(controles.motivo);
        validarYMostrar(controles.motivo);
    }, { signal });

    controles.preferencia.addEventListener("change", manejarPreferencia, { signal });
    listado.addEventListener("click", manejarAccionMensaje, { signal });

    rellenarDesdeCookie();
    sincronizarPreferencia();
    actualizarContador();
    limpiarErrores();
    pintarMensajes();
}

function detenerContacto() {
    // Abortar todos los listeners de esta vista
    if (controlador) {
        controlador.abort();
        controlador = null;
    }

    // Limpiar mensajes de error/alertas residuales del formulario
    if (estadoFormulario) {
        estadoFormulario.textContent = "";
        estadoFormulario.hidden = true;
    }
    if (estadoMensajes) {
        estadoMensajes.textContent = "";
        estadoMensajes.hidden = true;
    }

    // Restablecer aria-invalid y aria-describedby de todos los campos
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
}

async function manejarEnvio(evento) {
    evento.preventDefault();

    const primerInvalido = validarFormulario();

    if (primerInvalido) {
        primerInvalido.focus();
        return;
    }

    const opcionMotivo = controles.motivo.selectedOptions[0];
    const mensaje = {
        nombre: controles.nombre.value.trim(),
        correo: controles.correo.value.trim(),
        telefono: controles.telefono.value.trim(),
        preferenciaLlamada: controles.preferencia.checked,
        motivo: controles.motivo.value,
        motivoTexto: opcionMotivo ? opcionMotivo.textContent.trim() : controles.motivo.value,
        mensaje: controles.mensaje.value.trim(),
        enviadoEn: new Date().toISOString()
    };

    try {
        await crear(COLECCION, mensaje);

        guardarCookieContacto();

        reiniciarFormulario();
        await pintarMensajes();

        estadoFormulario.textContent = "Mensaje enviado correctamente.";

        if (estadoMensajes) {
            estadoMensajes.textContent = "";
        }
    } catch (error) {
        console.error(error);
        estadoFormulario.textContent = "No se pudo enviar el mensaje. Inténtalo de nuevo más tarde.";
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
    if (campo === controles.telefono) {
        if (controles.preferencia.checked && !campo.value.trim()) {
            return "El teléfono es obligatorio porque has pedido que te llamemos.";
        }

        return validarTelefono(campo.value.trim());
    }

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

    if (campo === controles.correo) {
        return validarEmail(valor);
    }

    return null;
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

    // aria-describedby siempre apunta a la ayuda, al contador y al error del campo.
    const descritos = [];
    if (ayuda) descritos.push(ayuda.id);
    if (campo === controles.mensaje && contador) descritos.push(contador.id);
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

function actualizarContador() {
    if (!contador || !controles.mensaje) return;

    const longitud = controles.mensaje.value.length;
    const maximo = controles.mensaje.maxLength > 0 ? controles.mensaje.maxLength : 0;
    const minimo = controles.mensaje.minLength > 0 ? controles.mensaje.minLength : 0;
    const textoMinimo = minimo ? ` · mínimo ${minimo}` : "";

    contador.textContent = `${longitud} / ${maximo} caracteres${textoMinimo}`;
}

function sincronizarPreferencia() {
    const obligatorio = controles.preferencia.checked;

    controles.telefono.required = obligatorio;

    if (ayudaTelefono) {
        ayudaTelefono.textContent = obligatorio
            ? "Obligatorio porque has pedido que te llamemos."
            : "Opcional, salvo que marques «Prefiero que me llaméis».";
    }
}

function manejarPreferencia() {
    sincronizarPreferencia();

    if (controles.preferencia.checked) {
        tocados.add(controles.telefono);
    }

    validarYMostrar(controles.telefono);
}

function guardarCookieContacto() {
    const datos = {};

    if (controles.nombre && controles.nombre.value.trim()) {
        datos.nombre = controles.nombre.value.trim();
    }
    if (controles.correo && controles.correo.value.trim()) {
        datos.correo = controles.correo.value.trim();
    }
    if (controles.telefono && controles.telefono.value.trim()) {
        if (!validarTelefono(controles.telefono.value)) {
            datos.telefono = controles.telefono.value.trim();
        }
    }

    const valor = encodeURIComponent(JSON.stringify(datos));
    const caducidad = new Date();
    caducidad.setDate(caducidad.getDate() + DIAS_COOKIE);

    document.cookie = `${COOKIE_CONTACTO}=${valor}; expires=${caducidad.toUTCString()}; path=/; SameSite=Lax`;
}

function leerCookie(nombre) {
    if (!document.cookie) return null;

    const prefijo = `${nombre}=`;
    const encontrada = document.cookie
        .split("; ")
        .find((parte) => parte.startsWith(prefijo));

    return encontrada ? encontrada.slice(prefijo.length) : null;
}

function rellenarDesdeCookie() {
    const valor = leerCookie(COOKIE_CONTACTO);
    if (!valor) return;

    try {
        const datos = JSON.parse(decodeURIComponent(valor));

        if (datos && typeof datos.nombre === "string") {
            controles.nombre.value = datos.nombre;
        }

        if (datos && typeof datos.correo === "string") {
            controles.correo.value = datos.correo;
        }

        if (datos && typeof datos.telefono === "string") {
            controles.telefono.value = datos.telefono;
        }
    } catch {
        // Si la cookie está corrupta, se ignora y el formulario queda vacío.
    }
}

async function manejarAccionMensaje(evento) {
    const boton = evento.target.closest('button[data-accion="borrar"]');
    if (!boton) return;

    const articulo = boton.closest(".mensaje");
    if (!articulo) return;

    await eliminarMensaje(articulo.dataset.id);
}

async function eliminarMensaje(id) {
    const mensaje = await buscarMensaje(id);
    if (!mensaje) return;

    const confirmado = window.confirm(
        `¿Seguro que quieres borrar el mensaje de ${mensaje.nombre}?`
    );

    if (!confirmado) return;

    try {
        await borrar(COLECCION, id);
        await pintarMensajes();

        if (estadoMensajes) {
            estadoMensajes.textContent = "Mensaje eliminado correctamente.";
        }
    } catch (error) {
        console.error(error);
        if (estadoMensajes) {
            estadoMensajes.textContent = "No se pudo eliminar el mensaje. Inténtalo de nuevo más tarde.";
        }
    }
}

async function pintarMensajes() {
    if (!listado) return;

    const mensajes = (await leerMensajes()).slice().reverse();
    listado.replaceChildren();

    mensajes.forEach((mensaje) => {
        listado.append(crearElementoMensaje(mensaje));
    });

    listado.hidden = mensajes.length === 0;

    if (vacio) {
        vacio.hidden = mensajes.length > 0;
    }
}

function limpiarErrores() {
    tocados.clear();
    campos.forEach((campo) => mostrarError(campo, null));
}

function reiniciarFormulario() {
    formulario.reset();
    sincronizarPreferencia();
    actualizarContador();
    limpiarErrores();
    estadoFormulario.textContent = "";
}

export { iniciarContacto, detenerContacto };
