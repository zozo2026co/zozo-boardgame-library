import React from 'react';
import {createRoot} from 'react-dom/client';
import {HashRouter} from 'react-router-dom';
import App from './App.jsx';
import {ThemeProvider} from './context/ThemeContext.jsx';
import './styles.css';
import './box-display.css';
import './minhwa.css';
createRoot(document.getElementById('root')).render(<React.StrictMode><ThemeProvider><HashRouter><App/></HashRouter></ThemeProvider></React.StrictMode>);
