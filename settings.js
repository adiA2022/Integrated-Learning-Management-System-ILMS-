async function fetchProfile() {
    const res = await fetch('/api/profile');
    if (res.status === 200) {
        const data = await res.json();
        document.getElementById('username').value = data.username || '';
        document.getElementById('email').value = data.email || '';
    } else {
        console.warn('Not authenticated');
    }
}

document.getElementById('profile-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const username = document.getElementById('username').value;
    const email = document.getElementById('email').value;
    const res = await fetch('/api/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, email })
    });
    const msg = document.getElementById('profile-msg');
    if (res.ok) msg.textContent = 'Profile saved.'; else msg.textContent = 'Error saving profile.';
});

document.getElementById('avatar-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const fileInput = document.getElementById('avatar-file');
    if (!fileInput.files.length) return alert('Choose a file');
    const form = new FormData();
    form.append('file', fileInput.files[0]);
    const res = await fetch('/api/profile/avatar', { method: 'POST', body: form });
    const msg = document.getElementById('profile-msg');
    if (res.ok) {
        const data = await res.json();
        msg.textContent = 'Avatar uploaded.';
    } else {
        msg.textContent = 'Avatar upload failed.';
    }
});

// Initialize
fetchProfile();
