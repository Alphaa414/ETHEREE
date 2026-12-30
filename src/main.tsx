import { createRoot } from 'react-dom/client';
import '@fontsource-variable/cormorant-garamond/wght.css';
import '@fontsource-variable/cormorant-garamond/wght-italic.css';
import '@fontsource-variable/manrope/wght.css';
import '@fontsource/italiana/400.css';
import './styles/base.css';
import './styles/sections.css';
import './styles/overlays.css';
import App from './App';

const container = document.getElementById('root');
if (!container) throw new Error('Root element #root introuvable.');

createRoot(container).render(<App />);
