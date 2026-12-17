import { configureStore, createSlice } from '@reduxjs/toolkit';

const catalogo = createSlice({
  name: 'catalogo',
  initialState: { genero: '', busqueda: '' },
  reducers: {
    seleccionarGenero(state, action) {
      state.genero = action.payload;
    },
    buscarTitulo(state, action) {
      state.busqueda = action.payload;
    },
    limpiarFiltros(state) {
      state.genero = '';
      state.busqueda = '';
    },
  },
});

export const { seleccionarGenero, buscarTitulo, limpiarFiltros } = catalogo.actions;
export const obtenerGenero = (state) => state.catalogo.genero;
export const obtenerBusqueda = (state) => state.catalogo.busqueda;

export function crearStore() {
  return configureStore({ reducer: { catalogo: catalogo.reducer } });
}
