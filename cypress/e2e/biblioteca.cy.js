describe('Acceso a la biblioteca', () => {
  it('muestra la página principal sin pedir credenciales', () => {
    cy.visit('/');
    cy.contains('h1', 'Lecturas para Todos').should('be.visible');
    cy.get('input[type="password"]').should('not.exist');
  });

  it('distingue libros disponibles, agotados y sin préstamos', () => {
    cy.viewport(1240, 700);
    cy.visit('/');
    cy.contains('li', 'La isla del tesoro')
      .should('contain.text', 'ISBN 9789562200011')
      .and('contain.text', '1 disponible')
      .and('contain.text', '2 prestadas')
      .and('contain.text', 'Camila Rojas')
      .and('contain.text', 'Florencia Díaz');
    cy.contains('li', 'Estudio en escarlata').should('contain.text', '0 disponibles');
    cy.contains('li', 'La piedra lunar').should('contain.text', 'Sin préstamos activos');
    cy.screenshot('01-catalogo', { capture: 'viewport' });
  });

  it('filtra por género y recupera el catálogo en una pantalla pequeña', () => {
    cy.viewport(360, 700);
    cy.visit('/');
    cy.contains('button', 'Ciencia ficción').click().should('have.attr', 'aria-pressed', 'true');
    cy.get('main li').should('have.length', 10).each((libro) => {
      cy.wrap(libro).should('contain.text', 'Ciencia ficción');
    });
    cy.scrollTo('top', { ensureScrollable: false });
    cy.screenshot('02-filtro-movil', { capture: 'viewport' });
    cy.contains('button', 'Todos').click();
    cy.contains('h3', 'La isla del tesoro').should('be.visible');
    cy.document().then(({ documentElement }) => {
      expect(documentElement.scrollWidth).to.be.at.most(documentElement.clientWidth);
    });
  });

  it('consulta usuarios con y sin préstamos', () => {
    cy.viewport(1240, 700);
    cy.visit('/');
    cy.contains('nav a', 'Usuarios').click();
    cy.get('main li').should('have.length', 16);
    cy.contains('main a', 'Benjamín Soto').should('contain.text', '3 préstamos');
    cy.screenshot('03-usuarios', { capture: 'fullPage' });
    cy.contains('main a', 'Gabriel Núñez').click();
    cy.contains('h2', 'Gabriel Núñez').should('be.visible');
    cy.contains('Sin préstamos activos').should('be.visible');
    cy.contains('a', 'Ver todos los usuarios').click();
    cy.contains('h2', 'Usuarios de la biblioteca').should('be.visible');
  });

  it('busca por título sin tildes y combina la búsqueda con el género', () => {
    cy.viewport(1240, 700);
    cy.visit('/');
    cy.contains('button', 'Terror').click();
    cy.get('input[type=search]').type('DRACU');
    cy.get('main li').should('have.length', 1);
    cy.contains('h3', 'Drácula').should('be.visible');
    cy.contains('[role=status]', '1 libro').should('be.visible');
    cy.screenshot('05-buscador-titulo', { capture: 'viewport' });

    cy.viewport(360, 760);
    cy.scrollTo('top', { ensureScrollable: false });
    cy.document().then(({ documentElement }) => {
      expect(documentElement.scrollWidth).to.be.at.most(documentElement.clientWidth);
    });
    cy.screenshot('06-buscador-movil', { capture: 'viewport' });

    cy.contains('button', 'Misterio').click();
    cy.contains('No se encontraron libros.').should('be.visible');
    cy.get('main li').should('not.exist');
    cy.contains('button', /^Limpiar$/).click();
    cy.get('input[type=search]').should('have.value', '');
    cy.contains('button', 'Misterio').should('have.attr', 'aria-pressed', 'true');
    cy.get('main li').should('have.length', 10);
    cy.get('input[type=search]').type('DRACU');
    cy.contains('button', 'Restablecer filtros').click();
    cy.contains('button', 'Todos').should('have.attr', 'aria-pressed', 'true');
    cy.get('main li').should('have.length', 50);
  });

  it('cruza el libro y sus fechas con la ficha del lector y conserva el filtro', () => {
    cy.viewport(1240, 700);
    cy.visit('/');
    cy.contains('button', 'Aventura').click();
    cy.get('input[type=search]').type('tesoro');
    cy.contains('li', 'La isla del tesoro').contains('a', 'Camila Rojas').click();
    cy.location('hash').should('eq', '#/usuarios/1');
    cy.contains('h2', 'Camila Rojas').should('be.visible');
    cy.scrollTo('top', { ensureScrollable: false });
    cy.contains('li', 'La isla del tesoro')
      .should('contain.text', 'Robert Louis Stevenson')
      .and('contain.text', '9789562200011')
      .and('contain.text', '02/12/2026')
      .and('contain.text', '16/12/2026');
    cy.contains('li', 'El asesinato de Roger Ackroyd').should('be.visible');
    cy.screenshot('04-prestamos', { capture: 'viewport' });
    cy.contains('nav a', 'Catálogo').click();
    cy.contains('button', 'Aventura').should('have.attr', 'aria-pressed', 'true');
    cy.get('input[type=search]').should('have.value', 'tesoro');
    cy.get('main li').should('have.length', 1);
  });

  it('recupera el listado al reintentar después de un error temporal', () => {
    cy.visit('/', {
      onBeforeLoad(win) {
        // MSW atiende la petición en el navegador. Solo falla la primera consulta.
        const original = win.fetch.bind(win);
        let fallaPendiente = true;
        win.fetch = (url, opciones) => {
          if (fallaPendiente && String(url).endsWith('/api/libros')) {
            fallaPendiente = false;
            return Promise.resolve(new win.Response(null, { status: 503 }));
          }
          return original(url, opciones);
        };
      },
    });
    cy.contains('[role=alert]', 'No se pudo cargar el catálogo').should('be.visible');
    cy.contains('button', 'Reintentar').click();
    cy.get('main li').should('have.length', 50);
    cy.contains('h3', 'La isla del tesoro').should('be.visible');
    cy.get('[role=alert]').should('not.exist');
  });
});
