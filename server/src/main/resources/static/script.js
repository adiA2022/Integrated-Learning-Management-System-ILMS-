// Smooth scrolling for navigation links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth'
            });
        }
    });
});

// Mobile menu toggle
const createMobileMenu = () => {
    const navMenu = document.querySelector('.nav-menu');
    const menuBtn = document.createElement('button');
    menuBtn.className = 'mobile-menu-btn';
    menuBtn.innerHTML = '<i class="fas fa-bars"></i>';

    document.querySelector('.nav-container').insertBefore(
        menuBtn,
        document.querySelector('.nav-right')
    );

    menuBtn.addEventListener('click', () => {
        navMenu.classList.toggle('active');
    });
};

// Notification dropdown
const notifications = document.querySelector('.notifications');
if (notifications) {
    notifications.addEventListener('click', () => {
        alert('You have 3 new notifications:\n1. Assignment due tomorrow\n2. New course material uploaded\n3. Quiz results available');
    });
}

// User profile dropdown
const userProfile = document.querySelector('.user-profile');
let profileDropdown = null;
let profileOutsideClickHandler = null;
if (userProfile) {
    // Update user name from storage
    const storedName = localStorage.getItem('userName') || sessionStorage.getItem('userName');
    if (storedName) {
        const nameSpan = userProfile.querySelector('span');
        if (nameSpan) nameSpan.textContent = storedName;

        // Also update dashboard header
        const dashboardHeader = document.querySelector('.dashboard-header h1');
        if (dashboardHeader) {
            dashboardHeader.textContent = `Welcome back, ${storedName}!`;
        }
    }

    userProfile.addEventListener('click', () => {
        const dropdown = document.createElement('div');
        dropdown.className = 'profile-dropdown';
        dropdown.innerHTML = `
            <ul>
                <li data-action="profile"><i class="fas fa-user"></i> My Profile</li>
                <li data-action="settings"><i class="fas fa-cog"></i> Settings</li>
                <li data-action="help"><i class="fas fa-question-circle"></i> Help</li>
                <li data-action="logout"><i class="fas fa-sign-out-alt"></i> Logout</li>
            </ul>
        `;
        // Toggle dropdown logic: open/close, outside click, and item actions
        // If dropdown already open, remove it
        if (profileDropdown) {
            profileDropdown.remove();
            profileDropdown = null;
            if (profileOutsideClickHandler) {
                document.removeEventListener('click', profileOutsideClickHandler);
                profileOutsideClickHandler = null;
            }
            return;
        }

        // Append dropdown to the userProfile element
        userProfile.appendChild(dropdown);
        profileDropdown = dropdown;

        // Add click handlers for each item
        dropdown.querySelectorAll('li').forEach(li => {
            li.addEventListener('click', (ev) => {
                ev.stopPropagation();
                const action = li.dataset.action;
                if (action === 'profile') {
                    showProfileModal();
                } else if (action === 'settings') {
                    // navigate to settings page if exists
                    window.location.href = 'settings.html';
                } else if (action === 'help') {
                    window.open('https://support.example.com', '_blank');
                } else if (action === 'logout') {
                    // simple logout: clear localStorage and redirect to login
                    try { localStorage.clear(); sessionStorage.clear(); } catch (e) { /* ignore */ }
                    // Call backend logout
                    fetch('/api/auth/logout', { method: 'POST' }).finally(() => {
                        window.location.href = 'login.html';
                    });
                }

                // close dropdown after action
                if (profileDropdown) {
                    profileDropdown.remove();
                    profileDropdown = null;
                }
                if (profileOutsideClickHandler) {
                    document.removeEventListener('click', profileOutsideClickHandler);
                    profileOutsideClickHandler = null;
                }
            });
        });

        // Close dropdown when clicking outside
        profileOutsideClickHandler = function (e) {
            if (!userProfile.contains(e.target)) {
                if (profileDropdown) {
                    profileDropdown.remove();
                    profileDropdown = null;
                }
                document.removeEventListener('click', profileOutsideClickHandler);
                profileOutsideClickHandler = null;
            }
        };
        // Attach outside click listener after current stack to avoid immediate close
        setTimeout(() => document.addEventListener('click', profileOutsideClickHandler), 0);
    });
}

// Profile modal helper
function showProfileModal() {
    // create modal overlay
    const existing = document.querySelector('.profile-modal');
    if (existing) return; // already open

    const modal = document.createElement('div');
    modal.className = 'profile-modal';
    const avatarImg = userProfile ? userProfile.querySelector('img') : null;
    const nameSpan = userProfile ? userProfile.querySelector('span') : null;
    modal.innerHTML = `
        <div class="modal-content">
            <button class="modal-close" aria-label="Close">&times;</button>
            <div class="profile-header">
                <img src="${avatarImg ? avatarImg.src : ''}" alt="Avatar">
                <h3>${nameSpan ? nameSpan.textContent : 'User'}</h3>
            </div>
            <div class="profile-body">
                <p><strong>Email:</strong> ${localStorage.getItem('userEmail') || 'user@example.com'}</p>
                <p><strong>Member since:</strong> Jan 1, 2023</p>
                <div class="profile-actions">
                    <button class="btn-primary" id="edit-profile">Edit Profile</button>
                    <button class="btn-primary" id="change-password">Change Password</button>
                </div>
            </div>
        </div>
    `;

    document.body.appendChild(modal);

    // Close handlers
    modal.querySelector('.modal-close').addEventListener('click', () => modal.remove());
    modal.addEventListener('click', (e) => {
        if (e.target === modal) modal.remove();
    });

    // Example action handlers
    const editBtn = modal.querySelector('#edit-profile');
    if (editBtn) editBtn.addEventListener('click', () => {
        alert('Open edit profile UI (not implemented).');
    });
    const passBtn = modal.querySelector('#change-password');
    if (passBtn) passBtn.addEventListener('click', () => {
        alert('Open change password UI (not implemented).');
    });
}

// Fetch and display courses
function loadCourses() {
    const coursesGrid = document.querySelector('.courses-grid');
    if (!coursesGrid) return;

    fetch('/api/courses')
        .then(res => res.json())
        .then(courses => {
            if (courses.length === 0) {
                coursesGrid.innerHTML = '<p>No courses available.</p>';
                return;
            }
            coursesGrid.innerHTML = courses.map(course => `
                <div class="course-card" data-course="${course.id}">
                    <div class="course-header">
                        <img src="${course.thumbnailUrl || 'https://via.placeholder.com/300x150'}" alt="Course">
                        <span class="course-badge">In Progress</span>
                    </div>
                    <div class="course-body">
                        <h3>${course.title}</h3>
                        <p>${course.description || ''}</p>
                        <div class="progress-bar">
                            <div class="progress-fill" style="width: 0%;"></div>
                        </div>
                        <div class="course-stats">
                            <span><i class="fas fa-clock"></i> 0% Complete</span>
                            <span><i class="fas fa-user"></i> ${course.instructor}</span>
                        </div>
                    </div>
                    <div class="course-footer">
                        <button class="btn-primary">Continue Learning</button>
                    </div>
                </div>
            `).join('');

            // Re-attach event listeners
            attachCourseListeners();
        })
        .catch(err => {
            console.error('Failed to load courses:', err);
            // Fallback to static content if fetch fails (e.g. server not running)
        });
}

function attachCourseListeners() {
    const courseCards = document.querySelectorAll('.course-card');
    courseCards.forEach(card => {
        const btn = card.querySelector('.btn-primary');
        const courseId = card.dataset.course;

        if (btn && courseId) {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                // Open the course viewer page with the course id
                window.location.href = `course.html?id=${encodeURIComponent(courseId)}`;
            });
        }
    });
}

// Search functionality
const searchInput = document.querySelector('.search-box input');
if (searchInput) {
    searchInput.addEventListener('input', (e) => {
        const searchTerm = e.target.value.toLowerCase();
        // Add your search logic here
        console.log('Searching for:', searchTerm);
    });
}

// Sidebar active state
const sidebarItems = document.querySelectorAll('.sidebar-section li');
sidebarItems.forEach(item => {
    item.addEventListener('click', function () {
        sidebarItems.forEach(i => i.classList.remove('active'));
        this.classList.add('active');
    });
});

// Progress animation on scroll
const animateProgress = () => {
    const progressBars = document.querySelectorAll('.progress-fill');

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const width = entry.target.style.width;
                entry.target.style.width = '0';
                setTimeout(() => {
                    entry.target.style.width = width;
                }, 100);
            }
        });
    });

    progressBars.forEach(bar => observer.observe(bar));
};

// Initialize animations
animateProgress();

// Add active class to sidebar on page load
if (window.innerWidth <= 768) {
    createMobileMenu();
}

// Stats counter animation
const animateStats = () => {
    const stats = document.querySelectorAll('.stat-info h3');

    stats.forEach(stat => {
        const target = parseInt(stat.textContent);
        if (!isNaN(target)) {
            let current = 0;
            const increment = target / 50;
            const timer = setInterval(() => {
                current += increment;
                if (current >= target) {
                    stat.textContent = target;
                    clearInterval(timer);
                } else {
                    stat.textContent = Math.floor(current);
                }
            }, 20);
        }
    });
};

// Run on page load
window.addEventListener('load', () => {
    console.log('LMS Dashboard loaded successfully!');
    animateStats();
    loadCourses(); // Load courses from API
});

// Add ripple effect to buttons
document.querySelectorAll('.btn-primary').forEach(button => {
    button.addEventListener('click', function (e) {
        const ripple = document.createElement('span');
        ripple.className = 'ripple';
        this.appendChild(ripple);

        setTimeout(() => ripple.remove(), 600);
    });
});
