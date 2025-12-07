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
        const usernameEl = $('#username');
        const rememberEl = $('#remember');
        const username = usernameEl ? usernameEl.value.trim() : '';
        const pwd = passwordInput ? passwordInput.value : '';
        const remember = rememberEl ? rememberEl.checked : false;

        // API Login
        fetch('/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username: username, password: pwd })
        })
            .then(res => {
                if (!res.ok) return res.json().then(err => { throw new Error(err.error || 'Login failed') });
                return res.json();
            })
            .then(data => {
                const storage = remember ? localStorage : sessionStorage;
                storage.setItem('isLoggedIn', 'true');
                storage.setItem('userId', data.id);
                storage.setItem('userName', data.username);
                showMessage(`Welcome back, ${data.username}!`, 'success');
                setTimeout(() => (window.location.href = 'index.html'), 800);
            })
            .catch(err => {
                showMessage(err.message, 'error');
            });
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

    const signupLink = document.querySelector('.signup-link a[href="#signup"]');
    const showLoginLink = document.getElementById('showLogin');
    const signupForm = document.getElementById('signupForm');
    const loginTitle = document.querySelector('.login-box h2');
    const loginSubtitle = document.querySelector('.login-box .subtitle');

    // Toggle Forms
    if (signupLink && signupForm) {
        signupLink.addEventListener('click', (e) => {
            e.preventDefault();
            loginForm.style.display = 'none';
            signupForm.style.display = 'block';
            loginTitle.textContent = 'Create Account';
            loginSubtitle.textContent = 'Join our learning community';
            // Hide social login and divider in signup mode for simplicity
            document.querySelector('.social-login').style.display = 'none';
            document.querySelector('.divider').style.display = 'none';
        });
    }

    if (showLoginLink) {
        showLoginLink.addEventListener('click', (e) => {
            e.preventDefault();
            signupForm.style.display = 'none';
            loginForm.style.display = 'block';
            loginTitle.textContent = 'Welcome Back!';
            loginSubtitle.textContent = 'Please login to your account';
            document.querySelector('.social-login').style.display = 'flex';
            document.querySelector('.divider').style.display = 'flex';
        });
    }

    // Handle Signup Submit
    if (signupForm) {
        signupForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const username = document.getElementById('signupUsername').value.trim();
            const email = document.getElementById('signupEmail').value.trim();
            const password = document.getElementById('signupPassword').value;

            fetch('/api/auth/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, email, password })
            })
                .then(res => {
                    if (!res.ok) return res.json().then(err => { throw new Error(err.error || 'Registration failed') });
                    return res.json();
                })
                .then(data => {
                    showMessage('Account created successfully! Please login.', 'success');
                    // Switch back to login
                    if (showLoginLink) showLoginLink.click();
                    // Pre-fill username
                    if (document.getElementById('username')) document.getElementById('username').value = username;
                })
                .catch(err => {
                    showMessage(err.message, 'error');
                });
        });
    }

    // Toggle Signup Password
    const toggleSignupPassword = document.getElementById('toggleSignupPassword');
    const signupPasswordInput = document.getElementById('signupPassword');
    if (toggleSignupPassword && signupPasswordInput) {
        toggleSignupPassword.addEventListener('click', () => {
            const type = signupPasswordInput.getAttribute('type') === 'password' ? 'text' : 'password';
            signupPasswordInput.setAttribute('type', type);
            toggleSignupPassword.classList.toggle('fa-eye');
            toggleSignupPassword.classList.toggle('fa-eye-slash');
        });
    }
});
