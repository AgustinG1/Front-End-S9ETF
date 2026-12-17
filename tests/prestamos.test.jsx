import { catalogo, lectores } from '../src/mocks/biblioteca';
import { prestamos } from '../src/mocks/prestamos';

test('cada libro tiene un ISBN-13 distinto con su dígito de control', () => {
  const codigos = catalogo.map((libro) => libro.isbn);
  expect(new Set(codigos).size).toBe(codigos.length);
  for (const isbn of codigos) {
    expect(isbn).toMatch(/^97[89]\d{10}$/);
    const suma = [...isbn].reduce((total, digito, i) => total + Number(digito) * (i % 2 ? 3 : 1), 0);
    expect(suma % 10).toBe(0);
  }
});

test('las copias prestadas y disponibles suman el total de ejemplares', () => {
  for (const libro of catalogo) {
    expect(libro.disponibles).toBeGreaterThanOrEqual(0);
    expect(libro.prestadas).toBe(libro.usuarios.length);
    expect(libro.disponibles + libro.prestadas).toBe(libro.copias);
  }
  expect(catalogo.reduce((total, libro) => total + libro.prestadas, 0)).toBe(prestamos.length);
});

test('cada préstamo vincula al lector con el libro y sus fechas', () => {
  for (const { id, usuarioId, libroId, fechaPrestamo, fechaDevolucion } of prestamos) {
    const lector = lectores.find((usuario) => usuario.id === usuarioId);
    const libro = catalogo.find((item) => item.id === libroId);
    expect(libro.usuarios).toContainEqual({ id: usuarioId, nombre: lector.nombre });
    expect(lector.prestamos.find((item) => item.id === id)).toMatchObject({
      libro: { id: libroId, titulo: libro.titulo, autor: libro.autor, isbn: libro.isbn },
      fechaPrestamo,
      fechaDevolucion,
    });
    expect(Date.parse(fechaDevolucion)).toBeGreaterThan(Date.parse(fechaPrestamo));
  }
  expect(lectores.some((lector) => lector.prestamos.length === 0)).toBe(true);
});
