import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import AdminDashboard from './components/AdminDashboard';
import './style.css';

const Page = window.location.pathname.startsWith('/admin') ? AdminDashboard : App;

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <Page />
  </React.StrictMode>,
);
