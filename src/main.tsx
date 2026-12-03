/// <reference types="vite-plugin-pwa/client" />
import 'virtual:pwa-register';
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { ErrorBoundary } from './components/ErrorBoundary';
import { instalarRecargaPorChunkAntigo } from './lib/carregamento';
import { purgarRascunhosAntigos } from './lib/rascunho';
import { iniciarSentry } from './lib/sentry';

purgarRascunhosAntigos(); // descarta rascunhos com mais de 24 h
void iniciarSentry();

try {
  instalarRecargaPorChunkAntigo({ alvo: window, recarregar: () => window.location.reload(), armazenamento: sessionStorage });
} catch {
  /* sem sessionStorage: a recarga automática simplesmente não é instalada */
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>,
)