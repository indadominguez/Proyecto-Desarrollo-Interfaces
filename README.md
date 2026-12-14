# EatBens — Aplicación Web de Gestión de Despensa y Recetas (Cliente JS)

> **Documentación de Diseño de Interfaces:** La documentación correspondiente a wireframes, guía de estilos y estructura semántica se encuentra disponible en [`docs/README-interfaces.md`](docs/README-interfaces.md).

Aplicación web orientada a planificar menús semanales, controlar el stock de ingredientes en casa y sugerir recetas.

---

## 1. Backlog del Proyecto


1. **Estructura base del proyecto:** Configuración del repositorio con carpetas modularizadas (`css/`, `js/`), archivo `package.json` y linter ESLint sin errores.
2. **Definición de datos de ejemplo (`datos.js`):** Creación y exportación de las entidades relacionadas (`ingredientes` y `recetas`) con al menos 10 registros.
3. **Menú de navegación principal (`index.html` y páginas enlazadas):** Implementación del `<nav>` común para acceder a *Inicio*, *Ingredientes*, *Recetas*, *Registro*, *Inicio de sesión* y *Contacto*.
4. **Listado dinámico desde JavaScript:** Renderizado automático de las tarjetas de ingredientes y recetas recorriendo los datos mediante código modular (`ui.js` y `main.js`).
5. **Vista de detalle interactiva:** Visualización de la ficha completa o panel lateral al pulsar sobre un elemento del listado.
6. **Registro de usuarios:** Formulario con validación, contraseña no guardada y vista «Usuarios registrados» con edición y borrado.
7. **Contacto y mensajes:** Formulario con motivos propios de EatBens, teléfono condicional, contador de caracteres y vista «Mensajes enviados» con borrado.
8. **Validación accesible y persistencia:** Módulo `validacion.js`, `novalidate`, validación en `blur`/`input`, `aria-invalid`, `aria-describedby`, foco en el primer error, `localStorage` y borrado con confirmación.**
9. **Persistencia en servidor con json-server:** Sustitución de `localStorage` por una API falsa con `db.json` y las cinco funciones de `almacen.js` usando `fetch` y `async/await`.
10. **Asincronía y estados visibles:** `async/await` en todas las llamadas, estados de "cargando", lista vacía y error de servidor al listar, guardar y borrar.
11. **Búsqueda, filtro y ordenación:** Buscador de texto, filtro por categoría y ordenación resueltos por el servidor con `URLSearchParams`, combinables entre sí.
12. **Fichero de texto con `response.text()`:** Carga de `ayuda.txt` con `fetch` y muestra en la página de inicio.
13. **Inicio de sesión simulado:** Formulario de acceso con usuario y correo (sin contraseña), validado con `validacion.js`, comprobación contra la API, sesión en `sessionStorage`, nombre en cabecera y botón cerrar sesión.
14. **Control de acceso por sesión:** Solo se puede crear, editar o borrar usuarios si se ha iniciado sesión.
15. **Conversión a SPA (Hito 4):** Aplicación convertida a una sola página (`index.html`) con enrutador propio basado en Hash Router (`#/ruta`), navegación fluida sin recargar, persistencia de vista al recargar o pegar la URL, y protección de rutas con redirección al login si no hay sesión activa.

---

## Hito 4 — Conversión a SPA (Single Page Application)

La aplicación ha sido convertida de una estructura multipágina (6 archivos `.html` independientes) a una **SPA completa con un único `index.html`** que actúa como shell compartido.

### ¿Qué cambia ahora?

- **Único punto de entrada:** Todas las vistas viven dentro de secciones `[data-view]` del mismo `index.html`. El `<header>` (barra lateral con menú) y el `<footer>` se comparten entre todas las vistas.
- **Enrutador propio (`class Router`):** Implementado en `js/router.js` como una clase POO con estado interno en memoria (`Map` de rutas y `Set` de rutas protegidas). Gestiona los eventos `load` y `hashchange` del navegador, intercepta clics en enlaces `#/ruta` sin recargar la página, y mantiene la vista actual al recargar o pegar la URL (gracias al Hash Router, sin necesidad de configurar reescritura en el servidor).
- **Navegación fluida:** Cambiar de vista no recarga la página; solo se oculta la sección anterior y se muestra la nueva, ejecutando su ciclo de vida `{ iniciar, detener }` con `AbortController` para evitar duplicación de listeners.
- **Persistencia de vista al recargar:** Al recargar la página o pegar una URL tipo `#/recetas`, el router lee `location.hash` y renderiza la vista correspondiente sin errores 404.
- **Protección de rutas con sesión:** Algunas rutas pueden marcarse como protegidas con `router.registerProtected`. Si un usuario sin sesión intenta entrar (por menú o pegando la URL), el router guarda la ruta destino en `sessionStorage.rutaDestino` y redirige automáticamente a `#/inicio-sesion`. Tras iniciar sesión exitoso, se vuelve a la ruta protegida de la que se venía o a `#/inicio` por defecto. Al cerrar sesión desde una vista protegida, se redirige al login; desde cualquier otra vista, se vuelve a `#/inicio`.

### Mapa de rutas

| Ruta | Vista | ¿Requiere sesión? |
|------|-------|-------------------|
| `#/inicio` | Inicio (bienvenida, ayuda, presupuesto, receta destacada) | No |
| `#/contacto` | Contacto (formulario, mensajes enviados, cookie) | No |
| `#/ingredientes` | Ingredientes (listado, buscador, filtros, ordenación, detalle) | **Sí** (redirige a `#/inicio-sesion` si no hay sesión) |
| `#/recetas` | Recetas (catálogo, ficha de detalle) | **Sí** (redirige a `#/inicio-sesion` si no hay sesión) |
| `#/registro` | Registro (crear cuenta, lista de usuarios con edición/borrado) | No (accesible para nuevos usuarios; la gestión de otros usuarios se bloquea sin sesión) |
| `#/inicio-sesion` | Inicio de sesión (acceso simulado, cierre de sesión) | No |

> **Nota:** Con este hito la SPA queda funcionalmente completa. Los ajustes finos de usabilidad y mejoras funcionales (por ejemplo, la vista de Plan semanal pendiente desde el Hito 3) se abordarán en el **Hito 5**.

### Cómo poner el proyecto en marcha

1. Instalar dependencias: `npm install`.
2. Levantar la API falsa: `npm run api` (json-server en `http://localhost:3000`).
3. Abrir `index.html` con Live Server o cualquier servidor estático.
4. Navegar por el menú lateral; las URLs usarán hashes (`#/inicio`, `#/recetas`, etc.).

---

## 2. Mapa de Pantallas

| Vista / Pantalla | Archivo base | Datos que muestra |
| :--- | :--- | :--- |
| **Inicio** | `index.html` | Resumen general, presupuesto por ración y acceso rápido a recomendaciones. |
| **Ingredientes** | `ingredientes.html` | Listado en cuadrícula de ingredientes con stock y panel de detalle lateral con macronutrientes y recetas asociadas. |
| **Recetas** | `recetas.html` | Catálogo de platos con tiempo, coste y disponibilidad de ingredientes. |
| **Registro** | `registro.html` | Formulario de alta y vista «Usuarios registrados» con edición y borrado. |
| **Contacto** | `contacto.html` | Formulario de contacto y vista «Mensajes enviados» con borrado. |
| **Inicio de Sesión** | `inicio-sesion.html` | Formulario de acceso con usuario y correo, validado con `validacion.js`. Comprueba credenciales contra la API y guarda la sesión en `sessionStorage`. |

---

## 3. Hito 2

### 3.1. Mapa de validación

Los dos formularios llevan `novalidate`: las reglas nativas (`required`, `type`, `min`, `max`, `minlength`, `maxlength`) se mantienen en el HTML y el JavaScript las lee, sin duplicarlas. Cada campo se valida al salir (`blur`) y, si ya se ha tocado, mientras se escribe (`input`). Los errores aparecen junto al campo con `aria-invalid` y `aria-describedby`. Al enviar se validan todos los campos, se muestran todos los errores y el foco va al primero con error. No se usa `alert()`.

| Formulario | Campo | Regla | Mensaje de error |
| :--- | :--- | :--- | :--- |
| Registro | Nombre de usuario | Obligatorio; entre 3 y 20 caracteres; solo letras, números, `.`, `-` y `_`. | `El campo «Nombre de usuario» es obligatorio.`<br>`El campo «Nombre de usuario» debe tener al menos 3 caracteres.`<br>`El campo «Nombre de usuario» no puede superar los 20 caracteres.`<br>`El nombre de usuario solo puede contener letras, números, puntos, guiones y guiones bajos.` |
| Registro | Correo electrónico | Obligatorio; formato de correo mediante expresión regular; máximo 120 caracteres. | `El campo «Correo electrónico» es obligatorio.`<br>`Introduce un correo electrónico válido.`<br>`El campo «Correo electrónico» no puede superar los 120 caracteres.` |
| Registro | Contraseña | Obligatoria; entre 8 y 64 caracteres; al menos una mayúscula y un número. No se guarda. | `El campo «Contraseña» es obligatorio.`<br>`El campo «Contraseña» debe tener al menos 8 caracteres.`<br>`El campo «Contraseña» no puede superar los 64 caracteres.`<br>`La contraseña debe incluir al menos una mayúscula.`<br>`La contraseña debe incluir al menos un número.` |
| Registro | Repetir contraseña | Obligatoria; entre 8 y 64 caracteres; debe coincidir con la contraseña. | `El campo «Repetir contraseña» es obligatorio.`<br>`El campo «Repetir contraseña» debe tener al menos 8 caracteres.`<br>`El campo «Repetir contraseña» no puede superar los 64 caracteres.`<br>`Las contraseñas no coinciden.` |
| Registro | Fecha de nacimiento | Obligatoria; fecha ISO; no puede ser futura; edad mínima de 14 años (máximo `2012-11-25`, mínimo `1900-01-01`). | `El campo «Fecha de nacimiento» es obligatorio.`<br>`Introduce una fecha de nacimiento válida.`<br>`La fecha de nacimiento no es válida.`<br>`La fecha de nacimiento no puede ser futura.`<br>`No cumples la edad mínima para registrarte.` |
| Registro | Condiciones | Casilla obligatoria. | `Debes aceptar las condiciones para registrarte.` |
| Contacto | Nombre | Obligatorio; entre 2 y 60 caracteres. | `El campo «Nombre» es obligatorio.`<br>`El campo «Nombre» debe tener al menos 2 caracteres.`<br>`El campo «Nombre» no puede superar los 60 caracteres.` |
| Contacto | Correo electrónico | Obligatorio; formato de correo mediante expresión regular; máximo 120 caracteres. | `El campo «Correo electrónico» es obligatorio.`<br>`Introduce un correo electrónico válido.`<br>`El campo «Correo electrónico» no puede superar los 120 caracteres.` |
| Contacto | Teléfono | Opcional; si se rellena, 9 dígitos empezando por 6–9, con `+34` o `0034` opcional; se limpian espacios, puntos, guiones y paréntesis. Obligatorio si se marca «Prefiero que me llaméis». | `Introduce un teléfono válido de 9 dígitos (puedes incluir +34).`<br>`El teléfono es obligatorio porque has pedido que te llamemos.` |
| Contacto | Prefiero que me llaméis | Casilla sin validación propia; al marcarla, el teléfono pasa a ser obligatorio. | El error se muestra en el campo Teléfono: `El teléfono es obligatorio porque has pedido que te llamemos.` |
| Contacto | Motivo de contacto | Obligatorio; debe seleccionarse una de las opciones propias de EatBens. | `El campo «Motivo de contacto» es obligatorio.` |
| Contacto | Mensaje | Obligatorio; entre 20 y 600 caracteres; contador visible. | `El campo «Mensaje» es obligatorio.`<br>`El campo «Mensaje» debe tener al menos 20 caracteres.`<br>`El campo «Mensaje» no puede superar los 600 caracteres.`<br>Contador: `0 / 600 caracteres · mínimo 20`. |

Los mensajes de máximo son defensivos: `maxlength` impide superar el límite al escribir, pero el JavaScript también comprueba la longitud.

### 3.2. Qué se ha hecho

- Se ha creado `js/validacion.js` con las funciones de validación compartidas por los dos formularios. Cada función recibe un valor y devuelve el mensaje de error o `null`.
- Registro completo: nombre de usuario, correo, contraseña, repetición, fecha de nacimiento y condiciones. La contraseña se valida pero no se guarda.
- Vista «Usuarios registrados» con edición y borrado. El mismo formulario crea y edita: al editar se rellena con los datos y se ocultan las contraseñas.
- Contacto completo: nombre, correo, teléfono opcional, motivo propio de EatBens, preferencia de llamada y mensaje con contador.
- Validación condicional: al marcar «Prefiero que me llaméis», el teléfono pasa a ser obligatorio.
- Vista «Mensajes enviados» con los mensajes guardados y borrado individual con confirmación.
- Cookie `eatbens_ultimo_contacto` con nombre y correo del último envío, caducidad de 365 días, `path=/` y `SameSite=Lax`. El formulario se rellena con esos datos al volver.
- Persistencia en `localStorage`: `eatbens:usuarios` y `eatbens:mensajes`. Los datos siguen ahí al recargar.
- `js/almacen.js` contiene solo las cinco funciones pedidas y únicamente `borrar` está implementada. El resto de la persistencia se gestiona desde `registro.js` y `contacto.js`, que usan `borrar` para eliminar.
- Tipos convertidos al guardar: las casillas se guardan como booleanos y las fechas como ISO `AAAA-MM-DD`; cuando hay que calcular con una fecha se convierte a `Date`.
- Formularios vaciados y vistas actualizadas sin recargar después de guardar.
- Botones de editar y borrar gestionados con delegación de eventos. No hay ningún `onclick` en el HTML.
- Accesibilidad: errores junto a cada campo, `aria-invalid`, `aria-describedby`, `aria-label` en los botones repetidos y en la navegación, y foco en el primer campo con error.
- `npm run lint` pasa y las pruebas manuales de registro, contacto, edición, borrado, cookie y recarga no muestran errores de consola.

### 3.3. Qué falta

- **Autenticación real:** el login actual es una maqueta y no comprueba credenciales. Como la contraseña no se guarda, haría falta un backend con hash y gestión de sesión.
- **Vista de Plan semanal:** la planificación semanal todavía no tiene pantalla propia.
- **Persistencia en servidor:** ahora los datos viven en `localStorage`, así que no se sincronizan entre navegadores ni dispositivos. Habría que sustituirlo por una API.
- **Recuperación de contraseña y verificación de correo:** no están implementadas.

### 3.4. Qué me ha costado más

Lo que más me ha costado ha sido la validación: mantener las reglas nativas en el HTML, leerlas desde JavaScript sin duplicarlas y conseguir que los errores aparezcan en el momento adecuado (`blur` e `input`) sin resultar molestos. También me costó encajar la restricción de que `almacen.js` solo implementara `borrar` con la necesidad de que el registro y el contacto guardaran datos; al final cada formulario gestiona su propia colección y `almacen.js` queda como la pieza de borrado. El flujo de edición sin contraseña y la obligatoriedad condicional del teléfono fueron los puntos con más casos límite.

---

## 4. Hito 3 — Conexión con API y asincronía

### 4.1. Qué se ha hecho

En este hito la aplicación deja de guardar los datos en el navegador (`localStorage`) y empieza a hablar con un servidor falso montado con `json-server`. Todo pasa ahora por el módulo `almacen.js`, que usa `fetch` con `async/await` para hacer peticiones GET, POST, PUT y DELETE contra `http://localhost:3000`.

Se ha creado un fichero `db.json` con las colecciones `ingredientes`, `recetas`, `usuarios` y `mensajes`. El fichero `datos.js` ha desaparecido y `localStorage` ya no se usa para los datos (solo queda la cookie del formulario de contacto).

Además se ha añadido:
- Buscador de texto, filtro por categoría y ordenación en el listado de ingredientes, todo resuelto por el servidor con `URLSearchParams`.
- Carga de un fichero de texto (`ayuda.txt`) con `fetch` y `response.text()`.
- Inicio de sesión simulado con usuario y correo (sin contraseña), validado con `validacion.js`, y sesión guardada en `sessionStorage`.
- Control de acceso: solo se puede crear, editar o borrar usuarios si se ha iniciado sesión.

### 4.2. Cómo poner el proyecto en marcha

1. Abrir una terminal en la carpeta del proyecto y ejecutar `npm install` para instalar las dependencias (incluido `json-server`).
2. En otra terminal ejecutar `npm run api` para levantar el servidor json-server en `http://localhost:3000`.
3. Abrir la web con Live Server (o cualquier servidor estático) y navegar normalmente.

### 4.3. Ventajas e inconvenientes de cargar datos de forma asíncrona

**Ventajas:**
- Los datos viven en el servidor, no solo en el navegador, así que se pueden consultar desde cualquier dispositivo que use la misma API.
- No es necesario recargar la página para ver cambios hechos por otros usuarios o por el servidor.
- La app no se bloquea mientras espera la respuesta: el usuario puede seguir interactuando con la interfaz (por ejemplo, seguir escribiendo en el buscador).

**Inconvenientes:**
- Si el servidor no está disponible, la app no funciona: hay que mostrar estados de error y permitir reintentar.
- Todo es más lento que leer datos de un array en memoria, porque hay que esperar a que viaje la petición por la red.
- Hay que manejar la asincronía con `async/await` y `try/catch` en todas partes, lo que hace el código más complejo que con `localStorage`.

**Qué he tenido que cambiar en la app:**
- `almacen.js` se reescribió completamente: antes solo tenía `borrar` con `localStorage`; ahora las cinco funciones usan `fetch` contra json-server.
- `registro.js` y `contacto.js` ya no leen ni escriben `localStorage` directamente; usan `obtenerTodos`, `crear`, `actualizar` y `borrar` con `await` dentro de `try/catch`.
- `main.js` ahora espera (`await`) a que lleguen los datos antes de pintar el listado, y muestra mensajes de "cargando", lista vacía y error de servidor.
- `datos.js` se eliminó porque los datos ya no vienen de un archivo estático.

### 4.4. Por qué `fetch` con `async/await` y no las alternativas

He usado `fetch` con `async/await` porque es la forma más moderna y legible de trabajar con peticiones asíncronas en JavaScript. 

Frente a `XMLHttpRequest`, `fetch` tiene una API más simple basada en promesas y no requiere gestionar eventos como `onreadystatechange`. Frente a `fetch` con `.then()`, `async/await` permite escribir el código de forma más lineal, como si fuera síncrono, sin anidar callbacks.

Por ejemplo, esta es la función `crear` de `almacen.js`:

```javascript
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
```

Con `.then()` habría tenido que encadenar llamadas y manejar el error en bloques separados, lo que queda más difícil de leer y de mantener.

### 4.5. Qué protege y qué no el inicio de sesión simulado

**Qué protege:**
- Impide que un usuario que no ha iniciado sesión cree, edite o borre cuentas desde la interfaz (los botones se deshabilitan y se muestra un mensaje).
- Valida que el usuario y el correo coincidan con alguno registrado en la API antes de iniciar sesión.
- Guarda el nombre de usuario en `sessionStorage`, que se borra al cerrar la pestaña del navegador.

**Qué NO protege:**
- Ocultar un botón no protege nada real: cualquiera puede abrir la consola del navegador y hacer una petición `POST` o `DELETE` directamente a `http://localhost:3000/usuarios` sin haber iniciado sesión.
- `sessionStorage` solo guarda el nombre, no un token de sesión real, así que no hay una comprobación segura de identidad en cada petición.
- No hay contraseña ni cifrado, por lo que no es un sistema de autenticación real.

**Qué haría falta en una app real:**
- Un backend real con contraseñas hasheadas (por ejemplo con bcrypt) y nunca almacenadas en texto plano.
- Tokens de sesión (como JWT) que el frontend envíe en cada petición y el servidor valide.
- HTTPS para cifrar la comunicación.
- Validación del lado del servidor, no solo del cliente, porque el cliente nunca se puede fiar de lo que envía el navegador.

### 4.6. Ejemplo de petición real de la app

**Petición de búsqueda de ingredientes (JSON vía API):**

- **URL:** `GET http://localhost:3000/ingredientes?q=pollo&categoria=Proteínas&_sort=kcal&_order=desc`
- **Cuerpo:** No lleva cuerpo (es una GET).
- **Formato de la respuesta:** JSON. Devuelve un array de objetos, por ejemplo:
  ```json
  [
    { "id": 1, "nombre": "Pollo", "categoria": "Proteínas", "kcal": 165, ... }
  ]
  ```

**Petición de carga del fichero de texto (texto plano):**

- **URL:** `GET ayuda.txt` (ruta relativa, misma carpeta que la página).
- **Cuerpo:** No lleva cuerpo.
- **Formato de la respuesta:** Texto plano (no JSON). Se lee con `response.text()` y se muestra tal cual en un `<pre>`.

**Diferencia principal:** la petición a la API devuelve datos estructurados en JSON que la app puede recorrer y mostrar en tarjetas, mientras que `ayuda.txt` devuelve una cadena de texto plano que se inserta directamente en el HTML sin procesar.

