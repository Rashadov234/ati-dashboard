import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
// Global styles first, so each section's own styles can build on them.
import './styles/global.css';
import App from './App.jsx';
import { addLocaleToUrl } from './router.jsx';

// Every URL carries its language: / becomes /en/ before the first render.
addLocaleToUrl();

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
