async function fetchProfile() {
    try {
        const res = await fetch('/api/profile');
        if (res.status === 200) {
            const data = await res.json();
            const userEl = document.getElementById('username');
            const emailEl = document.getElementById('email');
            if (userEl) userEl.value = data.username || '';
            if (emailEl) emailEl.value = data.email || '';
        } else {
            console.warn('Not authenticated or profile not found');
        }
    } catch (e) {
        console.error('Error fetching profile:', e);
    }
}

const profileForm = document.getElementById('profile-form');
if (profileForm) {
    profileForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const username = document.getElementById('username').value;
        const email = document.getElementById('email').value;
        try {
            const res = await fetch('/api/profile', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, email })
            });
            const msg = document.getElementById('profile-msg');
            if (res.ok) {
                msg.textContent = 'Profile saved.';
                msg.style.color = 'green';
            } else {
                msg.textContent = 'Error saving profile.';
                msg.style.color = 'red';
            }
        } catch (e) {
            console.error(e);
        }
    });
}

const avatarForm = document.getElementById('avatar-form');
if (avatarForm) {
    avatarForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const fileInput = document.getElementById('avatar-file');
        if (!fileInput.files.length) return alert('Choose a file');
        const form = new FormData();
        form.append('file', fileInput.files[0]);
        try {
            const res = await fetch('/api/profile/avatar', { method: 'POST', body: form });
            const msg = document.getElementById('profile-msg');
            if (res.ok) {
                // const data = await res.json();
                msg.textContent = 'Avatar uploaded.';
                msg.style.color = 'green';
            } else {
                msg.textContent = 'Avatar upload failed.';
                msg.style.color = 'red';
            }
        } catch (e) {
            console.error(e);
        }
    });
}

// Initialize
fetchProfile();
