# Órbita 3: maquetación de EatBens

## Enlaces

| Qué | Enlace |
|---|---|
| Aplicación publicada | [GitHub Pages]() |
| Página de componentes | [Componentes](componentes.html) |
| Archivo de Figma (versión "Entrega Órbita 2") | [Enlace](https://www.figma.com/design/5AcSSM3jKv4TUPwEoboM2F/Plantilla-para-iniciar-proyectos--Community-?node-id=1-25&t=5AUGClEsD4Zq1GDb-1) |

## Decisiones

**Sass.** Se usó la arquitectura ITCSS con capas separadas: `settings/` (tokens y breakpoints), `tools/` (mixin `from()`), `generic/` (reset y etiquetas base), `elements/` (tipografía, enlaces, layout de página), `objects/` (`.container`, `.stack`, `.grid`), `components/` (botón, campo, tarjeta, navegación, etiqueta, diálogo, aviso) y `utilities/` (ocultar para lectores de pantalla). El `main.scss` compila todo en un único `css/main.css` mediante `@use` y `@import` por capa. No se usaron variables de Sass adicionales más allá de los breakpoints (`$bp-sm`, `$bp-md`) porque los valores de diseño viven en propiedades personalizadas CSS.

**Del sistema al código.** Al no tener nigún token de la órbita anterior,todos los tokens de Figma se convirtieron en propiedades personalizadas con el mismo nombre de sintaxis de código: `--color-background`, `--color-surface`, `--color-surface-container`, `--color-on-surface`, `--color-on-surface-variant`, `--color-outline`, `--color-outline-variant`, `--color-primary`, `--color-on-primary`, `--color-primary-container`, `--color-error`, `--color-on-error`, `--color-success`, `--color-error-bg`, `--color-success-bg`, `--font-family-base`, tamaños de heading/body/caption en rem, espaciado `--space-1` a `--space-8`, radios `--radius-sm` a `--radius-full` y elevación `--elevation-1` a `--elevation-3`. Los primitivos llevan su valor directo y los semánticos apuntan a un primitivo. El modo oscuro se resolvió con `light-dark()` en cada token. Se añadieron los tokens `--color-success` y `--color-on-error` que no estaban en el conjunto inicial de Figma pero eran necesarios para los avisos de éxito y el texto sobre botones/error.

**Componentes.** Se construyeron los siguientes componentes en su propio parcial de Sass, todos con BEM y con estados hover, focus-visible, desactivado y error cuando aplica:

- `btn`: variantes `--primary`, `--secondary`, `--error`.
- `field`: control de texto, email, password, date, tel, select, textarea y checkbox; estados `:hover`, `:focus-visible`, `:disabled`, `:readonly`, `--error` y `[aria-invalid="true"]`.
- `card` / `.tarjeta`: estados hover, `:focus-visible`, `:active`, `--activa`, `:disabled`. Incluye container query.
- `nav`: `.nav__link` con `--activo` y `:disabled`.
- `tag`: `--activo`, `--error`, `:disabled`.
- `dialog`: `.dialog__title`, `.dialog__texto`, `.dialog__actions`, `.dialog__boton-cerrar`.
- `alert`: `--error`, `--success`.

Todos se reúnen en `componentes.html` con sus variantes y estados en modo claro y oscuro.

**Diseño adaptable.** Los breakpoints se guardaron como variables de Sass (`$bp-sm: 48rem`, `$bp-md: 64rem`) y se aplican con el mixin `@include from($bp-...)`. El diseño es 1 columna en móvil, 2 columnas desde 48rem y 3 columnas desde 64rem en el grid. La barra lateral se vuelve fija (sticky) en desktop desde 64rem. La container query se aplicó en la tarjeta (`.card` y `.tarjeta`) con `@container (min-width: 32rem)`, porque aparece tanto en el listado amplio como en laterales estrechos y no debe depender del ancho de pantalla.

**Modo oscuro.** Se aplicó `light-dark()` a todos los tokens de color para que cambien automáticamente al activar `color-scheme: dark`. Se comprobó cada pantalla en modo oscuro y se ajustaron los tonos oscuros para que hubiera contraste suficiente: superficie `#1a1a1a`, surface-container `#242424`, outline `#5a5a5a` y outline-variant `#454545`. Cada pantalla tiene un botón "Modo oscuro" en la barra lateral que cambia el `color-scheme` de todo el documento de una vez.

## Uso de IA y pendientes

Pasar las variables de Figma al código con opencode.
