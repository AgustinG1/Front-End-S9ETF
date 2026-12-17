import { fireEvent, render, screen, within } from '@testing-library/react';
import { graphql, http, HttpResponse } from 'msw';
import { server } from './setup';
import { MemoryRouter } from 'react-router-dom';
import App from '../src/App';
import { createClient } from '../src/services';
import { crearStore, obtenerGenero } from '../src/store';
import { filtrarLibros } from '../src/Catalogo';
import { libros } from '../src/mocks/libros';

function abrirBiblioteca(ruta = '/') {
  const store = crearStore();
  render(
    <MemoryRouter initialEntries={[ruta]} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <App client={createClient()} appStore={store} />
    </MemoryRouter>
  );
  return store;
}

test('abre la biblioteca directamente desde la ruta principal', async () => {
  abrirBiblioteca();
  expect(screen.getByRole('heading', { level: 1, name: 'Lecturas para Todos' })).toBeVisible();
  expect(screen.getByRole('status')).toHaveTextContent('Cargando catálogo');
  expect(await screen.findByRole('button', { name: 'Todos', pressed: true })).toBeVisible();
  expect(screen.getAllByRole('listitem')).toHaveLength(libros.length);
});

test('comparte el género elegido con el catálogo y permite quitar el filtro', async () => {
  const store = abrirBiblioteca();
  fireEvent.click(await screen.findByRole('button', { name: 'Misterio' }));
  expect(obtenerGenero(store.getState())).toBe('Misterio');
  expect(screen.getByRole('status')).toHaveTextContent('10 libros');
  expect(screen.getByText('La piedra lunar')).toBeVisible();
  expect(screen.queryByText('La isla del tesoro')).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Todos' }));
  expect(obtenerGenero(store.getState())).toBe('');
  expect(screen.getByText('La isla del tesoro')).toBeVisible();
});

test('el límite de diez libros por género conserva los títulos de otros géneros', () => {
  const aventura = Array.from({ length: 12 }, (_, id) => ({ id, genero: 'Aventura' }));
  const misterio = { id: 12, genero: 'Misterio' };
  const lista = [...aventura, misterio];
  expect(filtrarLibros(lista, 'Aventura')).toEqual(aventura.slice(0, 10));
  expect(filtrarLibros(lista, '')).toEqual([...aventura.slice(0, 10), misterio]);
});

test('busca en todo el género antes de limitar el número de resultados', () => {
  const aventura = Array.from({ length: 12 }, (_, id) => ({
    id, genero: 'Aventura', titulo: 'Viaje marítimo ' + id,
  }));
  const clasico = { id: 12, genero: 'Aventura', titulo: 'La isla del tesoro' };
  const lista = [...aventura, clasico];
  expect(filtrarLibros(lista, 'Aventura', '  TESORO  ')).toEqual([clasico]);
  expect(filtrarLibros(lista, 'Aventura', 'maritimo')).toEqual(aventura.slice(0, 10));
});

test('permite limpiar el título o restablecer los dos filtros', async () => {
  abrirBiblioteca();
  fireEvent.click(await screen.findByRole('button', { name: 'Terror' }));
  const buscador = screen.getByRole('searchbox', { name: 'Buscar por título' });
  const limpiar = screen.getByRole('button', { name: 'Limpiar' });
  expect(limpiar).toBeDisabled();
  fireEvent.change(buscador, { target: { value: 'dracula' } });
  expect(screen.getByRole('heading', { name: 'Drácula' })).toBeVisible();
  fireEvent.click(limpiar);
  expect(screen.getByRole('status')).toHaveTextContent('10 libros');
  expect(screen.getByRole('button', { name: 'Terror', pressed: true })).toBeVisible();

  fireEvent.change(buscador, { target: { value: 'Dune' } });
  expect(screen.getByText('No se encontraron libros.')).toBeVisible();
  fireEvent.click(screen.getByRole('button', { name: 'Restablecer filtros' }));
  expect(buscador).toHaveValue('');
  expect(screen.getByRole('button', { name: 'Todos', pressed: true })).toBeVisible();
  expect(screen.getByRole('status')).toHaveTextContent('50 libros');
});

test('recupera el catálogo tras una falla de REST', async () => {
  server.use(http.get('/api/libros', () => new HttpResponse(null, { status: 503 }), { once: true }));
  abrirBiblioteca();
  expect(await screen.findByRole('alert')).toHaveTextContent('No se pudo cargar el catálogo');
  fireEvent.click(screen.getByRole('button', { name: 'Reintentar' }));
  expect(await screen.findByText('La isla del tesoro')).toBeVisible();
  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
});

test('abre los préstamos desde el catálogo y conserva el género al volver', async () => {
  abrirBiblioteca();
  fireEvent.click(await screen.findByRole('button', { name: 'Aventura' }));
  const ficha = screen.getByText('La isla del tesoro').closest('li');
  expect(ficha).toHaveTextContent('1 disponible');
  expect(ficha).toHaveTextContent('2 prestadas');
  expect(within(ficha).getByRole('link', { name: 'Florencia Díaz' })).toBeVisible();
  fireEvent.click(within(ficha).getByRole('link', { name: 'Camila Rojas' }));
  expect(await screen.findByRole('heading', { name: 'Camila Rojas' })).toBeVisible();
  const prestamo = screen.getByText('La isla del tesoro').closest('li');
  for (const dato of ['Robert Louis Stevenson', '9789562200011', '02/12/2026', '16/12/2026']) {
    expect(prestamo).toHaveTextContent(dato);
  }
  expect(screen.getAllByRole('listitem')).toHaveLength(2);
  fireEvent.click(screen.getByRole('link', { name: 'Catálogo' }));
  expect(await screen.findByRole('button', { name: 'Aventura', pressed: true })).toBeVisible();
});

test('permite consultar a un usuario sin préstamos', async () => {
  abrirBiblioteca('/usuarios');
  const lector = await screen.findByRole('link', { name: /Gabriel Núñez/ });
  expect(lector).toHaveTextContent('Sin préstamos activos');
  expect(screen.getByRole('link', { name: /Diego Pérez/ })).toHaveTextContent('2 préstamos');
  fireEvent.click(lector);
  expect(await screen.findByRole('heading', { name: 'Gabriel Núñez' })).toBeVisible();
  expect(screen.getByText('Sin préstamos activos')).toBeVisible();
  fireEvent.click(screen.getByRole('link', { name: /Ver todos los usuarios/ }));
  expect(await screen.findByRole('heading', { name: 'Usuarios de la biblioteca' })).toBeVisible();
});

test.each(['999', 'abc'])('avisa si el usuario %s no existe', async (id) => {
  abrirBiblioteca('/usuarios/' + id);
  expect(await screen.findByRole('heading', { name: 'Usuario no encontrado' })).toBeVisible();
});

test.each([
  ['/usuarios', 'Usuarios', 'Usuarios de la biblioteca'],
  ['/usuarios/2', 'PrestamosUsuario', 'Benjamín Soto'],
])('recupera %s tras un error de GraphQL', async (ruta, consulta, titulo) => {
  server.use(graphql.query(consulta, () => HttpResponse.json({
    errors: [{ message: 'Servicio temporalmente fuera de línea' }],
  }), { once: true }));
  abrirBiblioteca(ruta);
  expect(await screen.findByRole('alert')).toHaveTextContent('No se pudieron cargar');
  fireEvent.click(screen.getByRole('button', { name: 'Reintentar' }));
  expect(await screen.findByRole('heading', { name: titulo })).toBeVisible();
});
