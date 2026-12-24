import { createRoot } from 'react-dom/client';
import '@fontsource/changa-one/latin-400.css';
import '@fontsource-variable/dm-sans';
import './styles/base.css';
import './styles/components.css';
import './styles/sections.css';
import './styles/scenes.css';
import App from './App';

const container = document.getElementById('root');
if (!container) throw new Error('Root container missing');

createRoot(container).render(<App />);
