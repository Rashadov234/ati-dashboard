import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
// Global styles first, so each section's own styles can build on them.
import './styles/global.css';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
