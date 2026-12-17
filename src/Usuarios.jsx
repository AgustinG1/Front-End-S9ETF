import { useQuery } from '@apollo/client';
import { Link, useParams } from 'react-router-dom';
import { PRESTAMOS_USUARIO, USUARIOS } from './services';
import ErrorConsulta from './ErrorConsulta';
import Portada from './Portada';

export function Usuarios() {
  const { data, loading, error, refetch } = useQuery(USUARIOS);

  if (loading) return <p role="status">Cargando usuarios…</p>;
  if (error) {
    return <ErrorConsulta mensaje="No se pudieron cargar los usuarios." reintentar={() => refetch()} />;
  }

  return (
    <>
      <h2>Usuarios de la biblioteca</h2>
      <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {data.usuarios.map(({ id, nombre, cantidad }) => (
          <li key={id}>
            <Link to={`/usuarios/${id}`} className="ficha flex items-center justify-between no-underline hover:border-arcilla">
              <span className="flex flex-col gap-1">
                <span className="font-serif text-xl text-tinta">{nombre}</span>
                <span className="text-sm font-normal text-stone-600">
                  {cantidad === 0 ? 'Sin préstamos activos' : `${cantidad} ${cantidad === 1 ? 'préstamo' : 'préstamos'}`}
                </span>
              </span>
              <span aria-hidden="true" className="text-xl text-arcilla">→</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}

function Fecha({ nombre, valor }) {
  return (
    <div>
      <dt className="text-sm font-medium text-arcilla">{nombre}</dt>
      <dd className="mt-1 font-medium tabular-nums">
        <time dateTime={valor}>{valor.split('-').reverse().join('/')}</time>
      </dd>
    </div>
  );
}

export function PrestamosUsuario() {
  const { id } = useParams();
  const { data, loading, error, refetch } = useQuery(PRESTAMOS_USUARIO, {
    variables: { id: Number(id) },
    skip: !/^[1-9]\d*$/.test(id),
  });

  if (loading) return <p role="status">Cargando préstamos…</p>;
  if (error) {
    return <ErrorConsulta mensaje="No se pudieron cargar los préstamos." reintentar={() => refetch()} />;
  }

  const usuario = data?.usuario;
  return (
    <>
      <Link to="/usuarios">← Ver todos los usuarios</Link>
      <h2 className="mt-6">{usuario ? usuario.nombre : 'Usuario no encontrado'}</h2>
      {usuario && (
        <>
          <p className="mt-2 text-stone-600">
            {usuario.prestamos.length ? 'Préstamos activos' : 'Sin préstamos activos'}
          </p>
          <ul className="mt-6 grid gap-4">
            {usuario.prestamos.map(({ id, libro, fechaPrestamo, fechaDevolucion }) => (
              <li key={id} className="ficha grid items-center gap-5 md:grid-cols-2">
                <div className="flex items-center gap-4">
                  <Portada libro={libro} />
                  <div className="min-w-0">
                    <h3 className="font-serif text-xl font-bold leading-tight">{libro.titulo}</h3>
                    <p className="mt-2 text-sm text-stone-600">{libro.autor}</p>
                    <p className="mt-1 break-words text-xs tabular-nums text-stone-600">ISBN {libro.isbn}</p>
                  </div>
                </div>
                <dl className="grid grid-cols-2 gap-3 border-t border-borde pt-4 md:border-l md:border-t-0 md:pl-6 md:pt-0">
                  <Fecha nombre="Préstamo" valor={fechaPrestamo} />
                  <Fecha nombre="Devolución prevista" valor={fechaDevolucion} />
                </dl>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}
