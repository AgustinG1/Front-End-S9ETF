import { graphql, http, HttpResponse } from 'msw';
import { catalogo, lectores } from './biblioteca';

const api = graphql.link('/graphql');

export const handlers = [
  http.get('/api/libros', () => HttpResponse.json(catalogo)),

  api.query('Usuarios', () => {
    const usuarios = lectores.map(({ id, nombre, prestamos }) => ({
      id, nombre, cantidad: prestamos.length,
    }));
    return HttpResponse.json({ data: { usuarios } });
  }),

  api.query('PrestamosUsuario', ({ variables }) => {
    const usuario = lectores.find((lector) => lector.id === variables.id);
    return HttpResponse.json({ data: { usuario: usuario ?? null } });
  }),
];
