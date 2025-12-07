// Admin Dashboard Logic

// Fetch and display users
function loadUsers() {
    fetch('/api/admin/users')
        .then(res => {
            if (res.status === 403) {
                alert('Access Denied: Admin privileges required.');
                window.location.href = 'index.html';
                throw new Error('Access Denied');
            }
            return res.json();
        })
        .then(users => {
            const tbody = document.querySelector('#usersTable tbody');
            if (!tbody) return;
            tbody.innerHTML = users.map(user => `
                <tr>
                    <td>${user.id}</td>
                    <td>${user.username}</td>
                    <td>${user.email}</td>
                    <td>${user.role}</td>
                    <td>
                        <button class="btn-sm btn-danger" onclick="deleteUser(${user.id})">Delete</button>
                    </td>
                </tr>
            `).join('');
        })
        .catch(err => console.error('Error loading users:', err));
}

// Delete user
window.deleteUser = function (id) {
    if (!confirm('Are you sure you want to delete this user?')) return;
    fetch(`/api/admin/users/${id}`, { method: 'DELETE' })
        .then(res => {
            if (res.ok) {
                loadUsers();
            } else {
                alert('Failed to delete user');
            }
        });
};

// Fetch and display courses
function loadCourses() {
    fetch('/api/courses')
        .then(res => res.json())
        .then(courses => {
            const tbody = document.querySelector('#coursesTable tbody');
            if (!tbody) return;
            tbody.innerHTML = courses.map(course => `
                <tr>
                    <td>${course.id}</td>
                    <td>${course.title}</td>
                    <td>${course.instructor}</td>
                    <td>$${course.price || 0}</td>
                    <td>
                        <button class="btn-sm btn-danger" onclick="deleteCourse(${course.id})">Delete</button>
                    </td>
                </tr>
            `).join('');
        })
        .catch(err => console.error('Error loading courses:', err));
}

// Add Course
const addCourseForm = document.getElementById('addCourseForm');
if (addCourseForm) {
    addCourseForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const course = {
            title: document.getElementById('courseTitle').value,
            description: document.getElementById('courseDesc').value,
            instructor: document.getElementById('courseInstructor').value,
            thumbnailUrl: document.getElementById('courseThumbnail').value,
            price: parseFloat(document.getElementById('coursePrice').value) || 0
        };

        fetch('/api/courses', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(course)
        })
            .then(res => {
                if (res.ok) {
                    addCourseForm.reset();
                    loadCourses();
                } else {
                    alert('Failed to create course');
                }
            });
    });
}

// Delete Course
window.deleteCourse = function (id) {
    if (!confirm('Are you sure you want to delete this course?')) return;
    fetch(`/api/courses/${id}`, { method: 'DELETE' })
        .then(res => {
            if (res.ok) {
                loadCourses();
            } else {
                alert('Failed to delete course');
            }
        });
};

// Logout
document.getElementById('logoutBtn').addEventListener('click', () => {
    fetch('/api/auth/logout', { method: 'POST' })
        .then(() => window.location.href = 'login.html');
});

// Initialize
loadUsers();
loadCourses();
