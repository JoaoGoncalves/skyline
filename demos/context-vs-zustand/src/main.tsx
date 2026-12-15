import { createRoot } from 'react-dom/client';
import { App } from './App';
import './index.css';

// Sem StrictMode de propósito: assim cada render conta 1 vez (com StrictMode, em dev, conta 2)
createRoot(document.getElementById('root')!).render(<App />);
