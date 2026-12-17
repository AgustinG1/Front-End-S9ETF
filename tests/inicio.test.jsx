import { render, screen, waitFor } from '@testing-library/react';

jest.mock('../src/styles.css', () => ({}));
jest.mock('msw/browser', () => ({ setupWorker: jest.fn() }), { virtual: true });

// El navegador registra el service worker. En jsdom controlamos cuándo termina ese paso.
function startApp(start) {
  const mount = jest.fn();
  const container = document.createElement('div');
  container.id = 'root';
  document.body.appendChild(container);

  let routerType;
  jest.isolateModules(() => {
    const { setupWorker } = require('msw/browser');
    const { handlers } = require('../src/mocks/handlers');
    const { HashRouter } = require('react-router-dom');
    const createRoot = jest.spyOn(require('react-dom/client'), 'createRoot');
    setupWorker.mockReturnValue({ start });
    createRoot.mockReturnValue({ render: mount });
    require('../src/main');
    expect(createRoot).toHaveBeenCalledWith(container);
    expect(setupWorker).toHaveBeenCalledWith(...handlers);
    expect(start).toHaveBeenCalledWith(expect.objectContaining({
      serviceWorker: { url: new URL('mockServiceWorker.js', document.baseURI).href },
    }));
    routerType = HashRouter;
  });
  container.remove();
  return { mount, routerType };
}

test('espera a que MSW esté listo antes de montar la aplicación', async () => {
  const ready = Promise.withResolvers();
  const { mount, routerType } = startApp(jest.fn(() => ready.promise));
  expect(mount).not.toHaveBeenCalled();
  ready.resolve();
  await waitFor(() => expect(mount).toHaveBeenCalledTimes(1));
  const [router] = mount.mock.calls[0];
  expect(router.type).toBe(routerType);
  expect(router.props.children.props.client.query).toBeInstanceOf(Function);
});

test('avisa al usuario si el navegador no puede iniciar MSW', async () => {
  const { mount } = startApp(jest.fn().mockRejectedValue(new Error('Registro fallido')));
  await waitFor(() => expect(mount).toHaveBeenCalledTimes(1));
  render(mount.mock.calls[0][0]);
  expect(screen.getByRole('alert')).toHaveTextContent('No se pudo iniciar el servicio de datos. Recarga la página.');
});
