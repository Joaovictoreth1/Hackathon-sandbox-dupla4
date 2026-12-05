import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import './core/design-system/tokens.css';
import { App } from './shell/App';

const root = document.getElementById('root');
if (!root) throw new Error('Elemento raiz indisponível.');

createRoot(root).render(
  <StrictMode>
    <HashRouter>
      <App />
    </HashRouter>
  </StrictMode>,
);
