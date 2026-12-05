import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import { palette } from '../../../packages/core-design-system/tokens';
import './core/design-system/tokens.css';
import { App } from './shell/App';

const root = document.getElementById('root');
if (!root) throw new Error('Elemento raiz indisponível.');

for (const [name, value] of Object.entries(palette)) {
  document.documentElement.style.setProperty(`--figma-${name}`, value);
}

createRoot(root).render(
  <StrictMode>
    <HashRouter>
      <App />
    </HashRouter>
  </StrictMode>,
);
