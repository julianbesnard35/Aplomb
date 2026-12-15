import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, HashRouter } from 'react-router-dom';
import App from './App';
import { HASH } from './lib/routeur';
import './index.css';

document.documentElement.classList.add('js');
const Routeur = HASH ? HashRouter : BrowserRouter;

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <Routeur><App /></Routeur>
  </React.StrictMode>,
);
