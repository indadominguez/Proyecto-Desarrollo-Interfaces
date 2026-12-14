// js/router.js
// Enrutador propio basado en Hash Router (#/ruta).
// Implementado como una clase (POO) con estado interno en memoria.
//
// Características POO:
// - class Router con constructor que inicializa el estado interno.
// - Mapa de rutas (path -> handler) y conjunto de rutas protegidas.
// - Métodos de instancia: register, registerProtected, resolve, navigateTo,
//   checkAuth, render, handleRoute e init.
// - Gestión de eventos window.load y window.hashchange para renderizar la vista
//   según el hash actual, sin recargar la página.
//
// Uso:
//   const router = new Router({ defaultRoute: "/inicio" });
//   router.register("/inicio", handlerInicio);
//   router.registerProtected("/privada", handlerPrivada);
//   router.init();

class Router {
    constructor({
        routes = [],
        protectedRoutes = [],
        defaultRoute = "/inicio",
        viewSelector = "[data-view]",
    } = {}) {
        // Estado interno en memoria
        this.routes = new Map(); // path -> handler (función async)
        this.protectedRoutes = new Set(protectedRoutes); // paths que exigen sesión
        this.defaultRoute = defaultRoute;
        this.viewSelector = viewSelector;
        this.currentPath = null;

        // Registrar rutas pasadas en el constructor
        for (const { path, handler, protected: isProtected = false } of routes) {
            if (isProtected) {
                this.registerProtected(path, handler);
            } else {
                this.register(path, handler);
            }
        }
    }

    // ------------------------------------------------------------------
    // Registro de rutas
    // ------------------------------------------------------------------

    register(path, handler) {
        const normalized = this._normalize(path);
        this.routes.set(normalized, handler);
    }

    registerProtected(path, handler) {
        const normalized = this._normalize(path);
        this.routes.set(normalized, handler);
        this.protectedRoutes.add(normalized);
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
        let path = location.hash.replace(/^#\/?/, "");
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
    // Renderizado de vistas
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

        // Ejecutar el handler registrado para esta ruta, si existe
        const handler = this.routes.get(normalized);
        if (handler) {
            await handler();
        }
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
