import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import { seniorPalette } from '../../../packages/core-design-system/tokens';
import './core/design-system/tokens.css';
import { App } from './shell/App';

const root = document.getElementById('root');
if (!root) throw new Error('Elemento raiz indisponível.');

for (const [name, color] of Object.entries(seniorPalette)) {
  document.documentElement.style.setProperty(`--senior-${name}`, color);
}

createRoot(root).render(
  <StrictMode>
    <HashRouter>
      <App />
    </HashRouter>
  </StrictMode>,
);
