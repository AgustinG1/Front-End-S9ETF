# Lecturas para Todos

Biblioteca de consulta desarrollada con React para la Evaluación Final Transversal de Desarrollo Frontend II (PFY2202).

El catálogo muestra título, autor, ISBN, copias disponibles y prestadas, y los usuarios que tienen cada libro. La búsqueda por título admite coincidencias parciales sin distinguir tildes ni mayúsculas y se combina con el filtro de género. Se muestran hasta diez títulos por género. Al seleccionar el nombre de un usuario se abre su ficha con los libros, la fecha de préstamo y la devolución prevista.

[Evidencias de la aplicación](evidencias/README.md) · [Aplicación en GitHub Pages](https://agusting1.github.io/Front-End-S9ETF/)

## Ejecución local

Se requiere Node.js 22.13 o superior y npm. Desde la carpeta del proyecto, ejecutar

```bash
npm ci
npm run dev
```

Abrir [http://127.0.0.1:4174](http://127.0.0.1:4174) en un navegador con soporte para service workers. La aplicación es de solo lectura y se abre directamente en el catálogo. Los servicios se ejecutan con MSW en el navegador, sin credenciales ni servidor adicional.

## Navegación y datos

| Ruta | Vista | Consulta |
| --- | --- | --- |
| `#/` | Catálogo, búsqueda por título y filtro por género | REST `GET /api/libros` |
| `#/usuarios` | Usuarios y cantidad de préstamos activos | GraphQL `Usuarios` |
| `#/usuarios/:id` | Libros y fechas de cada préstamo | GraphQL `PrestamosUsuario` con el identificador del usuario |

React Router gestiona las rutas y Redux Toolkit conserva el género y la búsqueda al cambiar de vista. Tailwind CSS adapta las fichas y los controles al ancho de la pantalla.

En `src/services.js`, Fetch consulta el catálogo y Apollo Client envía las consultas a `/graphql`. Los controladores de `src/mocks/handlers.js` usan los mismos registros de libros, usuarios y préstamos. Cada préstamo activo ocupa una copia. La fecha prevista indica cuándo corresponde devolverla. Los usuarios, ISBN y movimientos son datos de ejemplo.

## Pruebas

| Comando | Resultado |
| --- | --- |
| `npm test` | Ejecuta las pruebas de Jest y React Testing Library. |
| `npm run test:coverage` | Genera la cobertura de `src` en la terminal y en `coverage/lcov-report/index.html`. |
| `npm run test:e2e` | Ejecuta Cypress con la aplicación en el puerto 4174. |
| `npm run lint` | Revisa el código con ESLint. |
| `npm run build` | Compila la aplicación en `dist/`. |

Para ejecutar Cypress, mantener `npm run dev` activo y abrir una segunda terminal en la misma carpeta. Las capturas quedan en `cypress/screenshots/biblioteca.cy.js/`.

### Resultados

| Verificación | Resultado |
| --- | --- |
| Jest y React Testing Library | 17 de 17 pruebas aprobadas |
| Cobertura unitaria | 100 % de líneas, sentencias y funciones. 94,82 % de ramas. |
| Cypress | 7 de 7 pruebas aprobadas |
| ESLint y compilación | Aprobados |

Jest y React Testing Library usan MSW para comprobar las consultas, errores y reintentos, la navegación, los filtros y la coherencia entre préstamos y copias.

Los siete casos de `cypress/e2e/biblioteca.cy.js` cubren las consultas del sistema.

| Funcionalidad | Verificación en Cypress |
| --- | --- |
| Usuarios y préstamos | Abre fichas con y sin préstamos y comprueba los datos del libro y ambas fechas. |
| Filtro por género | Filtra diez títulos en móvil, vuelve al catálogo completo y conserva la selección al navegar. |
| Búsqueda por título | Encuentra Drácula con una búsqueda parcial sin tilde, combina ambos filtros y verifica el estado sin resultados. |
| Disponibilidad | Comprueba libros disponibles, agotados y sin préstamos. |
| Usuarios por libro | Identifica a dos lectores que tienen el mismo título y abre la ficha de uno de ellos. |

También se verifica el ingreso directo y la recuperación del catálogo con **Reintentar** tras un error temporal del servicio REST.

## GitHub Pages

El [flujo de publicación](.github/workflows/pages.yml) compila el proyecto con Vite y publica `dist/`. En la configuración del repositorio, seleccionar **GitHub Actions** como origen en **Settings → Pages**. El flujo se ejecuta al actualizar `main` y puede iniciarse manualmente desde **Actions**.

Las rutas con `#` permiten abrir y recargar la ficha de un lector desde el sitio publicado. La compilación incluye el service worker de MSW para simular REST y GraphQL en el navegador.
