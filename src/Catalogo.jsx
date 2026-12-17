import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { buscarTitulo, limpiarFiltros, obtenerBusqueda, obtenerGenero, seleccionarGenero } from './store';
import { obtenerLibros } from './services';
import ErrorConsulta from './ErrorConsulta';
import Portada from './Portada';

function Buscador() {
  const busqueda = useSelector(obtenerBusqueda);
  const dispatch = useDispatch();

  return (
    <div>
      <label htmlFor="buscar-titulo" className="mb-2 block text-sm font-semibold">
        Buscar por título
      </label>
      <div className="flex max-w-lg gap-2">
        <input
          id="buscar-titulo"
          type="search"
          value={busqueda}
          placeholder="Ej. Drácula"
          onChange={(evento) => dispatch(buscarTitulo(evento.target.value))}
          className="min-w-0 flex-1 rounded-lg border border-stone-400 bg-white px-3 py-2.5 text-base
            placeholder:text-stone-500 focus:border-arcilla"
        />
        <button
          type="button"
          disabled={!busqueda}
          onClick={() => dispatch(buscarTitulo(''))}
          className="rounded-lg border border-borde bg-white px-3 text-sm font-medium
            enabled:hover:border-arcilla enabled:hover:text-arcilla disabled:bg-transparent disabled:text-stone-500"
        >
          Limpiar
        </button>
      </div>
    </div>
  );
}

function FiltroGeneros({ generos }) {
  const activo = useSelector(obtenerGenero);
  const dispatch = useDispatch();

  return (
    <fieldset className="min-w-0">
      <legend className="mb-2 text-sm font-semibold">Género</legend>
      <div className="flex flex-wrap gap-2">
        {['', ...generos].map((genero) => (
          <button
            key={genero}
            type="button"
            aria-pressed={activo === genero}
            onClick={() => dispatch(seleccionarGenero(genero))}
            className="rounded-full border border-borde bg-white px-4 py-2.5 text-sm font-medium
              hover:border-arcilla aria-pressed:border-arcilla aria-pressed:bg-arcilla aria-pressed:text-white"
          >
            {genero || 'Todos'}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

function normalizarTitulo(texto) {
  return texto.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();
}

// El límite de diez se aplica por género, también al mostrar el catálogo completo.
export function filtrarLibros(lista, genero, busqueda = '') {
  const cantidades = new Map();
  const consulta = normalizarTitulo(busqueda);
  return lista.filter((libro) => {
    if (genero && libro.genero !== genero) return false;
    if (consulta && !normalizarTitulo(libro.titulo).includes(consulta)) return false;
    const total = cantidades.get(libro.genero) || 0;
    cantidades.set(libro.genero, total + 1);
    return total < 10;
  });
}

function FichaLibro({ libro }) {
  return (
    <li className="ficha flex flex-col">
      <div className="flex items-center gap-4">
        <Portada libro={libro} />
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wider text-arcilla">{libro.genero}</p>
          <h3 className="mt-2 font-serif text-xl font-bold leading-tight">{libro.titulo}</h3>
          <p className="mt-2 text-sm text-stone-600">{libro.autor}</p>
          <p className="mt-1 break-words text-xs tabular-nums text-stone-600">ISBN {libro.isbn}</p>
        </div>
      </div>
      <div className="mt-auto pt-5">
        <div className="flex flex-wrap justify-between gap-2 border-t border-borde pt-4 text-sm">
          <span className={`flex items-center gap-2 font-semibold ${libro.disponibles ? 'text-emerald-800' : 'text-red-800'}`}>
            <span aria-hidden="true" className="h-2 w-2 rounded-full bg-current" />
            {libro.disponibles} {libro.disponibles === 1 ? 'disponible' : 'disponibles'}
          </span>
          <span className="text-stone-600">
            {libro.prestadas} {libro.prestadas === 1 ? 'prestada' : 'prestadas'}
          </span>
        </div>
        <p className="mt-2 text-sm leading-6 text-stone-600">
          {libro.usuarios.length ? 'En préstamo a ' : 'Sin préstamos activos'}
          {libro.usuarios.map(({ id, nombre }, indice) => (
            <span key={id}>
              {indice > 0 && ', '}
              <Link to={`/usuarios/${id}`}>{nombre}</Link>
            </span>
          ))}
        </p>
      </div>
    </li>
  );
}

export default function Catalogo() {
  const genero = useSelector(obtenerGenero);
  const busqueda = useSelector(obtenerBusqueda);
  const dispatch = useDispatch();
  const [catalogo, setCatalogo] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (error) return;
    const controlador = new AbortController();
    obtenerLibros(controlador.signal)
      .then(setCatalogo)
      .catch(() => {
        if (!controlador.signal.aborted) setError(true);
      });
    return () => controlador.abort();
  }, [error]);

  if (error) {
    return <ErrorConsulta mensaje="No se pudo cargar el catálogo." reintentar={() => setError(false)} />;
  }
  if (!catalogo) return <p role="status">Cargando catálogo…</p>;

  const generos = [...new Set(catalogo.map((libro) => libro.genero))].sort();
  const visibles = filtrarLibros(catalogo, genero, busqueda);

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2>Catálogo de libros</h2>
        <p role="status" className="text-sm font-medium tabular-nums text-stone-600">
          {visibles.length} {visibles.length === 1 ? 'libro' : 'libros'}
        </p>
      </div>
      <div className="mb-6 mt-5 space-y-4">
        <Buscador />
        <FiltroGeneros generos={generos} />
      </div>
      {visibles.length ? (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visibles.map((libro) => <FichaLibro key={libro.id} libro={libro} />)}
        </ul>
      ) : (
        <div className="ficha">
          <p>No se encontraron libros.</p>
          <button
            type="button"
            onClick={() => dispatch(limpiarFiltros())}
            className="mt-2 py-2 text-sm font-medium text-arcilla underline underline-offset-4"
          >
            Restablecer filtros
          </button>
        </div>
      )}
    </>
  );
}
