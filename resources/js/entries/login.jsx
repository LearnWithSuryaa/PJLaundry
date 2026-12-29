import React from 'react';
import { createRoot } from 'react-dom/client';
import LoginPage from '../pages/LoginPage.jsx';
import { clearAuth } from '../lib/auth.js';
import '../../css/app.css';

function LoginApp() {
    const logoUrl = document.getElementById('pj-laundry-login-root')?.dataset?.logoUrl ?? '';

    function handleLoginSuccess(loggedInUser) {
        if (loggedInUser?.role && loggedInUser.role !== 'customer') {
            clearAuth();
            window.location.href = '/admin/login';
            return;
        }
        window.location.href = '/pesan';
    }

    return <LoginPage onLoginSuccess={handleLoginSuccess} logoUrl={logoUrl} />;
}

const rootElement = document.getElementById('pj-laundry-login-root');

if (rootElement) {
    createRoot(rootElement).render(
        <React.StrictMode>
            <LoginApp />
        </React.StrictMode>,
    );
}
