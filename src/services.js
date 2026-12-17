import { ApolloClient, gql, HttpLink, InMemoryCache } from '@apollo/client';

export function createClient() {
  return new ApolloClient({
    link: new HttpLink({ uri: new URL('/graphql', window.location.origin).href }),
    cache: new InMemoryCache(),
  });
}

export async function obtenerLibros(signal) {
  const respuesta = await fetch(new URL('/api/libros', window.location.origin), { signal });
  if (!respuesta.ok) throw new Error('Error al consultar el catálogo');
  return respuesta.json();
}

export const USUARIOS = gql`
  query Usuarios {
    usuarios { id nombre cantidad }
  }
`;

export const PRESTAMOS_USUARIO = gql`
  query PrestamosUsuario($id: Int!) {
    usuario(id: $id) {
      id
      nombre
      prestamos {
        id
        fechaPrestamo
        fechaDevolucion
        libro { id titulo autor isbn }
      }
    }
  }
`;
