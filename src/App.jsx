import { ApolloProvider } from '@apollo/client';
import { Provider } from 'react-redux';
import { Navigate, NavLink, Route, Routes } from 'react-router-dom';
import Catalogo from './Catalogo';
import { Usuarios, PrestamosUsuario } from './Usuarios';
import { crearStore } from './store';

const store = crearStore();

export default function App({ client, appStore = store }) {
  return (
    <Provider store={appStore}>
      <ApolloProvider client={client}>
        <header className="bg-tinta text-papel">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-3 gap-y-3 px-5 pt-4 sm:px-8 sm:py-4">
            <svg aria-hidden="true" viewBox="0 0 32 32" fill="none" stroke="currentColor"
              strokeWidth="1.8" strokeLinejoin="round" className="h-9 w-9 text-dorado">
              <path d="M16 9Q10 4 2 6v18q8-2 14 3 6-5 14-3V6Q22 4 16 9Zm0 0v18" />
              <path d="M23 5v11l2-2 2 2V5" fill="currentColor" stroke="none" />
            </svg>
            <h1 className="font-serif text-2xl tracking-tight">Lecturas para Todos</h1>
            <nav aria-label="Principal" className="flex w-full gap-2 sm:ml-auto sm:w-auto">
              <NavLink end to="/">Catálogo</NavLink>
              <NavLink to="/usuarios">Usuarios</NavLink>
            </nav>
          </div>
        </header>
        <main className="mx-auto max-w-6xl px-5 py-7 sm:px-8 sm:py-10">
          <Routes>
            <Route index element={<Catalogo />} />
            <Route path="usuarios" element={<Usuarios />} />
            <Route path="usuarios/:id" element={<PrestamosUsuario />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </ApolloProvider>
    </Provider>
  );
}
