# DECISIONES.md

## Registro de decisiones del proyecto

### 2026-12-14 · Hito 4 — SPA con enrutador propio

**Decisión de la persona:** Convertir la aplicación multipágina (Hitos 1, 2 y 3) en una SPA de un único `index.html` con enrutador propio basado en **Hash Router** (`#/ruta`).

**Motivo:** Garantizar que al recargar la página o pegar la URL se mantenga la vista actual sin errores 404, sin necesidad de configurar reescritura de rutas (SPA fallback) en el servidor estático (Live Server / json-server). Se descartó History API para este hito porque exigiría middleware de reescritura en cada entorno.

**Decisión de la persona (ajuste solicitado):** Implementar `js/router.js` como una **clase `class Router`** con constructor, estado interno en memoria (mapa de rutas y conjunto de rutas protegidas), métodos de registro (`register`, `registerProtected`), resolución de rutas (`resolve`) y gestión de eventos `hashchange`/`load` (`init`). Además, el router soporta **protección de rutas con sesión** (`sessionStorage.usuarioEatBens`): sin sesión activa, redirige automáticamente a `#/inicio-sesion`.

**Ajuste respecto al plan inicial:** La ruta `#/registro` se deja **sin proteger** para permitir el registro de usuarios nuevos. Dentro de la vista de registro, la gestión/edición de otros usuarios se bloquea si no hay sesión (igual que en el Hito 3). `registerProtected` queda implementado y listo para proteger cualquier otra vista/subruta privada que se decida en la Fase 3.

**Ayuda de la IA:** Redactó el resumen de estado actual del repositorio, recomendó Hash Router frente a History API, propuso el plan de migración por fases y diseñó la estructura de la clase `Router` y el shell único de `index.html`.

### 2026-12-14 · Hito 4 — Fase 3: Migración de Recetas, Registro e Inicio de sesión

**Decisión de la persona:** Migrar las 3 vistas restantes (`#/recetas`, `#/registro`, `#/inicio-sesion`) al shell único usando el mismo patrón de ciclo de vida `{ iniciar, detener }` con `AbortController` que la Fase 2.

**Ajustes del Hito 4 aplicados:**
1. **`resolve()` soporta dobles hash:** `location.hash.replace(/^#\/?/, "").split("#")[0]` ignora fragmentos secundarios tipo `#/ingredientes#ingrediente-1` para no romper el enrutador.
2. **Uso real de `registerProtected`:** La ruta `/recetas` se registra con `router.registerProtected`. Sin sesión activa, el `Router` guarda la ruta en `sessionStorage.rutaDestino` y redirige automáticamente a `#/inicio-sesion`.
3. **Redirección tras login y logout:** Tras iniciar sesión exitoso, se usa `sessionStorage.rutaDestino` si existe (volver a la ruta protegida de la que venía) o `#/inicio` por defecto. Al cerrar sesión, si la vista actual era protegida (`#/recetas`) se redirige a `#/inicio-sesion`; si no, a `#/inicio`.

**Sobre el "Plan semanal":** No se implementó como vista funcional en esta fase porque no aparece en el mapa de pantallas del README ni hay datos de plan semanal en `db.json`. Queda como pendiente documentado.

**Ayuda de la IA:** Implementó `js/recetas.js` (nuevo), adaptó `js/registro.js` y `js/login.js` con `AbortController` y ciclo de vida, rellenó las 3 secciones `data-view` en `index.html`, registró las rutas en `js/main.js` y ajustó `js/router.js` para dobles hash y `rutaDestino`.

---

### 2026-12-14 · Hito 4 — Fase 4: Cierre, limpieza y documentación

**Decisión de la persona:** Borrar los 5 archivos `.html` antiguos, corregir enlaces remanentes, documentar `README.md` y `DECISIONES.md`, y ejecutar `npm run lint` como verificación final.

#### Qué le pedí al agente vs qué cambié/corregí yo y por qué

| Qué le pedí al agente | Qué cambié/corregí yo | Por qué |
|-----------------------|----------------------|---------|
| Unificar `.trim()` en los tres formularios (`registro.js`, `login.js`, `contacto.js`) antes de validar longitud y formato. | Apliqué `.trim()` uniforme a campos de texto en los tres archivos, dejando **contraseña y repetición de contraseña sin `.trim()`** para respetar espacios intencionados. | Evitar que contraseñas con espacios válidos sean rechazadas o comparadas incorrectamente. |
| Encapsular el ciclo de vida `{ iniciar, detener }` dentro de `class Router`. | Implementé la gestión interna del ciclo de vida en el `Router`: al cambiar de ruta ejecuta `detener` de la vista anterior antes de mostrar la nueva y lanza su `iniciar`. | Reforzar la encapsulación POO y dejar `main.js` limpio, sin lógica de ciclo de vida repartida. |
| Proteger `#/recetas` con `registerProtected` guardando `rutaDestino`. | Implementé `sessionStorage.rutaDestino` en `checkAuth()` para recordar la ruta protegida de la que venía, y redirección inteligente tras login (al destino guardado o a `#/inicio`) y logout (al login si venía de ruta protegida, o a `#/inicio`). | Cumplir el requisito del Hito 4 de que vistas protegidas redirijan al login sin sesión, y preservar la experiencia de usuario al volver tras autenticarse. |
| Soporte de dobles hash en `resolve()`. | Implementé `location.hash.replace(/^#\/?/, "").split("#")[0]` para ignorar fragmentos secundarios tipo `#/ingredientes#ingrediente-1`. | Evitar que enlaces internos con ancla rompan el enrutador al comparar la ruta. |
| Borrar los 5 `.html` antiguos y corregir enlaces `.html` restantes. | Borré `contacto.html`, `ingredientes.html`, `recetas.html`, `registro.html`, `inicio-sesion.html`. Corregí `js/ui.js` (`ingredientes.html#ingrediente-<id>` → `#/ingredientes#ingrediente-<id>`). | Dejar un único `index.html` como punto de entrada de la SPA. |

#### Características POO reconocidas en `class Router`

Al escribir `js/router.js` como una **clase (`class Router`)** se aplican las siguientes características de Programación Orientada a Objetos de JavaScript:

1. **Constructor (`constructor`):** Inicializa el estado interno de la instancia: un `Map` de rutas, un `Set` de rutas protegidas, la ruta por defecto, el selector de vistas, la ruta actual y la referencia a la vista activa. Permite crear múltiples instancias con configuración independiente si fuera necesario.

2. **Estado interno encapsulado (`#`-style por convención, aquí mediante propiedades de instancia):** El estado (`routes`, `protectedRoutes`, `currentPath`, `vistaActiva`) vive dentro de la instancia y no se expone como variables globales. El acceso y modificación se hace únicamente a través de los métodos públicos de la clase.

3. **Métodos de instancia:** `register`, `registerProtected`, `resolve`, `navigateTo`, `checkAuth`, `isAuthenticated`, `render`, `handleRoute` e `init`. Cada método opera sobre el estado interno de la instancia (`this`), lo que permite polimorfismo si se extendiera la clase en el futuro.

4. **Abstracción de eventos del navegador:** El método `init()` encapsula la suscripción a `window.load`, `window.hashchange` y `document.click`, abstraendo al resto de la aplicación de los detalles del DOM y del objeto `location`. El resto del código solo interactúa con la API de la clase (`register`, `init`), no con eventos del navegador directamente.

5. **Gestión del ciclo de vida de vistas:** La clase administra internamente el ciclo de vida `{ iniciar, detener }` de cada vista. Al cambiar de ruta, ejecuta `detener` de la vista anterior (limpieza de listeners con `AbortController` y estado visual) antes de lanzar `iniciar` de la nueva. Esto encapsula la responsabilidad de limpieza y evita fugas de memoria o duplicación de eventos.

6. **Protección de rutas como responsabilidad de la clase:** El método `checkAuth()` decide si una ruta requiere sesión y, en caso negativo, gestiona la redirección y el guardado de `rutaDestino`. Esta lógica de control de acceso está centralizada en la clase, no dispersa en cada vista.

7. **Uso de colecciones incorporadas (`Map` y `Set`):** Las rutas se almacenan en un `Map` para búsquedas O(1) por path, y las rutas protegidas en un `Set` para comprobaciones de membresía eficientes. Esto refleja una elección de estructuras de datos adecuada dentro del diseño orientado a objetos.

**Ayuda de la IA:** Redactó la estructura de estos apartados y ayudó a redactar el análisis de características POO aplicadas a `class Router`.

---

### 2026-12-14 · Hito 4 — Fase 4b: Protección adicional de `#/ingredientes`

**Decisión de la persona:** Proteger también la ruta `#/ingredientes` con `router.registerProtected`, igual que `#/recetas`, ya que tanto la despensa de ingredientes como el catálogo de recetas forman parte de la zona privada del usuario autenticado.

**Cambios realizados:**
- `js/main.js`: `/ingredientes` se registra ahora con `router.registerProtected` en lugar de `router.register`.
- `js/login.js`: `cerrarSesion()` redirige a `#/inicio-sesion` si la vista actual es `/recetas` **o** `/ingredientes` (antes solo `/recetas`).
- `README.md`: tabla del mapa de rutas actualizada, marcando `#/ingredientes` como ruta que requiere sesión.
- `DECISIONES.md`: esta entrada documenta la decisión.

**Ayuda de la IA:** Implementó los cambios en `js/main.js` y `js/login.js`, y actualizó las tablas de `README.md` y `DECISIONES.md`.
