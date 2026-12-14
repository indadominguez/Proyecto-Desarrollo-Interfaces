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
