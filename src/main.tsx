import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { AuthGate } from './components/AuthGate';
import './index.css';

document.documentElement.classList.add('dark');
createRoot(document.getElementById('root')!).render(
  <AuthGate><App /></AuthGate>
);
