import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import App from './App';
import { createClient } from './services';
import { worker } from './mocks/browser';
import './styles.css';

const root = createRoot(document.getElementById('root'));

worker.start({
  serviceWorker: { url: new URL('mockServiceWorker.js', document.baseURI).href },
  onUnhandledRequest: 'bypass',
}).then(() => {
  root.render(
    <HashRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <App client={createClient()} />
    </HashRouter>
  );
}).catch(() => {
  root.render(
    <main className="mx-auto max-w-6xl p-6">
      <p role="alert">No se pudo iniciar el servicio de datos. Recarga la página.</p>
    </main>
  );
});
