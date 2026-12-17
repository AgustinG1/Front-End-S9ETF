import { libros } from './libros';
import { prestamos, usuarios } from './prestamos';

// El catálogo y la ficha del usuario consultan los mismos préstamos.
export const catalogo = libros.map((libro) => {
  const activos = prestamos.filter((prestamo) => prestamo.libroId === libro.id);
  return {
    ...libro,
    prestadas: activos.length,
    disponibles: libro.copias - activos.length,
    usuarios: activos.map(({ usuarioId }) => usuarios.find((usuario) => usuario.id === usuarioId)),
  };
});

export const lectores = usuarios.map((usuario) => ({
  ...usuario,
  prestamos: prestamos
    .filter((prestamo) => prestamo.usuarioId === usuario.id)
    .map(({ id, libroId, fechaPrestamo, fechaDevolucion }) => ({
      id,
      libro: libros.find((libro) => libro.id === libroId),
      fechaPrestamo,
      fechaDevolucion,
    })),
}));
