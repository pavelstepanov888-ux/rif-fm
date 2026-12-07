import React from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import './tokens.css';
import './styles.css';
import './playlist.css';
import './prototype.css';
import './mobile-bar.css';
import './write-to-air.css';
import './music/style.css';
import './music/search.css';
import './station-pages.css';

createRoot(document.getElementById('root')!).render(<React.StrictMode><App /></React.StrictMode>);
