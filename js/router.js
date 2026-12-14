// js/router.js
// Enrutador propio basado en Hash Router (#/ruta).
// Implementado como una clase (POO) con estado interno en memoria.
//
// Características POO:
// - class Router con constructor que inicializa el estado interno.
// - Mapa de rutas (path -> { handler, iniciar, detener }) y conjunto de rutas protegidas.
// - Gestión interna del ciclo de vida de vistas: al cambiar de ruta ejecuta
//   `detener` de la vista anterior (si existe) antes de mostrar la nueva y lanza
//   su `iniciar` (si existe).
// - Métodos de instancia: register, registerProtected, resolve, navigateTo,
//   checkAuth, render, handleRoute e init.
// - Gestión de eventos window.load y window.hashchange para renderizar la vista
//   según el hash actual, sin recargar la página.
//
// Uso:
//   const router = new Router({ defaultRoute: "/inicio" });
//   router.register("/inicio", handlerInicio, { iniciar, detener });
//   router.registerProtected("/privada", handlerPrivada, { iniciar, detener });
//   router.init();

class Router {
    constructor({
        routes = [],
        protectedRoutes = [],
        defaultRoute = "/inicio",
        viewSelector = "[data-view]",
    } = {}) {
        // Estado interno en memoria
        this.routes = new Map(); // path -> { handler, iniciar, detener }
        this.protectedRoutes = new Set(protectedRoutes); // paths que exigen sesión
        this.defaultRoute = defaultRoute;
        this.viewSelector = viewSelector;
        this.currentPath = null;
        this.vistaActiva = null; // { handler, iniciar, detener } de la ruta mostrada

        // Registrar rutas pasadas en el constructor
        for (const {
            path,
            handler,
            cicloDeVida = {},
            protected: isProtected = false,
        } of routes) {
            this.register(path, handler, cicloDeVida, isProtected);
        }
    }

    // ------------------------------------------------------------------
    // Registro de rutas
    // ------------------------------------------------------------------

    register(path, handler, cicloDeVida = {}, isProtected = false) {
        const normalized = this._normalize(path);
        this.routes.set(normalized, {
            handler,
            iniciar: cicloDeVida.iniciar || null,
            detener: cicloDeVida.detener || null,
        });
        if (isProtected) {
            this.protectedRoutes.add(normalized);
        }
    }

    registerProtected(path, handler, cicloDeVida = {}) {
        this.register(path, handler, cicloDeVida, true);
    }

    // ------------------------------------------------------------------
    // Autenticación y protección
    // ------------------------------------------------------------------

    isAuthenticated() {
        return !!sessionStorage.getItem("usuarioEatBens");
    }

    checkAuth(path) {
        const normalized = this._normalize(path);
        if (this.protectedRoutes.has(normalized) && !this.isAuthenticated()) {
            // Guardar la ruta protegida que se intentó visitar para redirigir tras el login
            sessionStorage.setItem("rutaDestino", normalized);
            this.navigateTo("/inicio-sesion");
            return false;
        }
        return true;
    }

    // ------------------------------------------------------------------
    // Resolución y navegación
    // ------------------------------------------------------------------

    _normalize(path) {
        let p = String(path);
        if (!p.startsWith("/")) {
            p = "/" + p;
        }
        return p;
    }

    resolve() {
        // Soporta dobles hash tipo "#/ingredientes#ingrediente-1": solo se usa
        // la primera parte como ruta de vista; el fragmento secundario se ignora.
        let path = location.hash.replace(/^#\/?/, "").split("#")[0];
        if (!path) {
            path = this.defaultRoute.replace(/^\//, "");
        }
        this.currentPath = "/" + path;
        return this.currentPath;
    }

    navigateTo(path) {
        const normalized = this._normalize(path);
        location.hash = normalized.slice(1); // quitar la barra inicial para el hash
    }

    // ------------------------------------------------------------------
    // Renderizado de vistas con ciclo de vida
    // ------------------------------------------------------------------

    async render(path) {
        const normalized = this._normalize(path);

        // Comprobar protección de ruta antes de renderizar
        if (!this.checkAuth(normalized)) {
            return;
        }

        // Ocultar todas las secciones de vista
        document.querySelectorAll(this.viewSelector).forEach((seccion) => {
            seccion.hidden = true;
        });

        // Ejecutar `detener` de la vista anterior (limpieza de listeners y estado visual)
        if (this.vistaActiva && typeof this.vistaActiva.detener === "function") {
            await this.vistaActiva.detener();
        }

        // Mostrar la sección que coincida con la ruta (sin la barra inicial)
        const nombreVista = normalized.slice(1);
        const target = document.querySelector(
            `${this.viewSelector}[data-view="${nombreVista}"]`
        );
        if (target) {
            target.hidden = false;
        } else {
            console.warn(`No se encontró la vista con data-view="${nombreVista}"`);
        }

        // Ejecutar `iniciar` de la nueva vista y su handler de datos, si existen
        const ruta = this.routes.get(normalized);
        if (ruta) {
            if (typeof ruta.iniciar === "function") {
                await ruta.iniciar();
            }
            if (typeof ruta.handler === "function") {
                await ruta.handler();
            }
        }

        this.vistaActiva = ruta;
    }

    async handleRoute() {
        const path = this.resolve();
        await this.render(path);
    }

    // ------------------------------------------------------------------
    // Inicialización
    // ------------------------------------------------------------------

    init() {
        // Renderizar al cargar la página y al cambiar el hash
        window.addEventListener("load", () => this.handleRoute());
        window.addEventListener("hashchange", () => this.handleRoute());

        // Interceptar clics en enlaces internos (#/ruta) para no recargar
        document.addEventListener("click", (evento) => {
            const enlace = evento.target.closest('a[href^="#/"]');
            if (!enlace) return;
            evento.preventDefault();
            this.navigateTo(enlace.getAttribute("href"));
        });

        // Render inicial
        this.handleRoute();
    }
}

export { Router };
