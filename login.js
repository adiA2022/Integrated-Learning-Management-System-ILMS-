// Cleaned and safe login.js
// All DOM access is guarded so this file can be included on pages safely.

// Utility: safe query
function $(selector) {
    return document.querySelector(selector);
}

function showMessage(message, type) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${type}`;
    messageDiv.innerHTML = `\n        <i class="fas fa-${type === 'success' ? 'check-circle' : 'exclamation-circle'}"></i>\n        <span>${message}</span>\n    `;
    document.body.appendChild(messageDiv);

    messageDiv.style.cssText = `position: fixed; top: 20px; right: 20px; padding: 1rem 1.5rem; background: ${type === 'success' ? '#4CAF50' : '#f44336'}; color: white; border-radius: 10px; display: flex; align-items: center; gap: 0.75rem; box-shadow: 0 5px 15px rgba(0,0,0,0.2); z-index: 1000; animation: slideIn 0.3s ease;`;

    setTimeout(() => {
        messageDiv.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => messageDiv.remove(), 300);
    }, 3000);
}

// Add simple slide animations style once
(function addMessageStyles() {
    if (!document) return;
    const id = 'login-message-styles';
    if ($('#' + id)) return;
    const style = document.createElement('style');
    style.id = id;
    style.textContent = `@keyframes slideIn{from{transform:translateX(100%);opacity:0}to{transform:translateX(0);opacity:1}}@keyframes slideOut{from{transform:translateX(0);opacity:1}to{transform:translateX(100%);opacity:0}}`;
    document.head.appendChild(style);
})();

document.addEventListener('DOMContentLoaded', () => {
    // Only run login-related DOM logic if login form exists
    const loginForm = $('#loginForm');
    const togglePassword = $('#togglePassword');
    const passwordInput = $('#password');

    // If this is the login page and user already logged in, redirect to index
    const currentPath = window.location.pathname || '';
    if (currentPath.includes('login.html')) {
        const isLoggedIn = localStorage.getItem('isLoggedIn') || sessionStorage.getItem('isLoggedIn');
        if (isLoggedIn) {
            window.location.href = 'index.html';
            return;
        }
    }

    if (togglePassword && passwordInput) {
        togglePassword.addEventListener('click', () => {
            const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
            passwordInput.setAttribute('type', type);
            togglePassword.classList.toggle('fa-eye');
            togglePassword.classList.toggle('fa-eye-slash');
        });
    }

    if (!loginForm) return; // nothing else to do on non-login pages

    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const emailEl = $('#email');
        const rememberEl = $('#remember');
        const email = emailEl ? emailEl.value.trim().toLowerCase() : '';
        const pwd = passwordInput ? passwordInput.value : '';
        const remember = rememberEl ? rememberEl.checked : false;

        // Demo credentials
        if (email === 'demo@ilms.com' && pwd === 'demo123') {
            const storage = remember ? localStorage : sessionStorage;
            storage.setItem('isLoggedIn', 'true');
            storage.setItem('userEmail', email);
            storage.setItem('userName', 'Demo User');
            showMessage('Login successful! Redirecting...', 'success');
            setTimeout(() => (window.location.href = 'index.html'), 800);
            return;
        }

        // Example: check registered users (optional)
        const users = JSON.parse(localStorage.getItem('lmsUsers') || '[]');
        const user = users.find(u => u.email === email);
        if (!user) {
            showMessage('No account found. Please sign up first.', 'error');
            return;
        }
        if (user.pwd !== pwd) {
            showMessage('Incorrect password.', 'error');
            return;
        }

        const storage = remember ? localStorage : sessionStorage;
        storage.setItem('isLoggedIn', 'true');
        storage.setItem('userEmail', email);
        storage.setItem('userName', user.name || email.split('@')[0]);
        showMessage(`Welcome back, ${user.name || 'User'}!`, 'success');
        setTimeout(() => (window.location.href = 'index.html'), 800);
    });

    // social, forgot password and signup links handled safely if present
    document.querySelectorAll('.btn-social').forEach(btn => {
        btn.addEventListener('click', function () {
            const provider = this.classList.contains('google') ? 'Google' : 'Microsoft';
            showMessage(`${provider} login coming soon!`, 'error');
        });
    });

    const forgot = document.querySelector('.forgot-password');
    if (forgot) {
        forgot.addEventListener('click', (e) => {
            e.preventDefault();
            showMessage('Password reset link sent to your email!', 'success');
        });
    }

    const signup = document.querySelector('.signup-link a');
    if (signup) {
        signup.addEventListener('click', (e) => {
            e.preventDefault();
            showMessage('Sign up page coming soon!', 'error');
        });
    }
});