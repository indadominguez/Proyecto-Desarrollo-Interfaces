// js/almacen.js
// Capa de acceso a datos mediante fetch contra json-server (API REST).
// Todas las funciones son asíncronas y lanzan errores si el servidor responde mal.

const URL_API = 'http://localhost:3000';

async function obtenerTodos(coleccion, parametros) {
    let url = `${URL_API}/${coleccion}`;

    if (parametros instanceof URLSearchParams && parametros.toString()) {
        url += `?${parametros.toString()}`;
    }

    const respuesta = await fetch(url);

    if (!respuesta.ok) {
        throw new Error(`Error ${respuesta.status} al obtener ${coleccion}`);
    }

    return respuesta.json();
}

async function obtenerPorId(coleccion, id) {
    const respuesta = await fetch(`${URL_API}/${coleccion}/${id}`);

    if (!respuesta.ok) {
        throw new Error(`Error ${respuesta.status} al obtener ${coleccion}/${id}`);
    }

    return respuesta.json();
}

async function crear(coleccion, dato) {
    const respuesta = await fetch(`${URL_API}/${coleccion}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dato),
    });

    if (!respuesta.ok) {
        throw new Error(`Error ${respuesta.status} al crear en ${coleccion}`);
    }

    return respuesta.json();
}

async function actualizar(coleccion, id, dato) {
    const respuesta = await fetch(`${URL_API}/${coleccion}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dato),
    });

    if (!respuesta.ok) {
        throw new Error(`Error ${respuesta.status} al actualizar ${coleccion}/${id}`);
    }

    return respuesta.json();
}

async function borrar(coleccion, id) {
    const respuesta = await fetch(`${URL_API}/${coleccion}/${id}`, {
        method: 'DELETE',
    });

    if (!respuesta.ok) {
        throw new Error(`Error ${respuesta.status} al borrar ${coleccion}/${id}`);
    }

    return respuesta.json();
}

export {
    obtenerTodos,
    obtenerPorId,
    crear,
    actualizar,
    borrar
};
