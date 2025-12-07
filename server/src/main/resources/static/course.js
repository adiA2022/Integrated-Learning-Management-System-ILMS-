// Course viewer that fetches data from API
(function () {
    function qs(name) {
        const params = new URLSearchParams(location.search);
        return params.get(name);
    }

    const id = qs('id');
    const titleEl = document.getElementById('courseTitle');
    const descEl = document.getElementById('courseDesc');
    const lessonsList = document.getElementById('lessonsList');
    const progressEl = document.getElementById('courseProgress');
    const progressText = document.getElementById('progressText');

    if (!id) {
        if (titleEl) titleEl.textContent = 'No Course ID';
        return;
    }

    // Fetch course details
    fetch(`/api/courses/${id}`)
        .then(res => {
            if (!res.ok) throw new Error('Course not found');
            return res.json();
        })
        .then(course => {
            if (titleEl) titleEl.textContent = course.title;
            if (descEl) descEl.textContent = course.description;

            // Mock lessons if not present in API response (since Course entity doesn't have lessons yet)
            // In a real app, lessons would be a separate entity or a JSON field
            const lessons = course.lessons || [
                'Introduction',
                'Getting Started',
                'Core Concepts',
                'Advanced Topics',
                'Summary & Quiz'
            ];

            initProgress(id, lessons);
        })
        .catch(err => {
            if (titleEl) titleEl.textContent = 'Error Loading Course';
            if (descEl) descEl.textContent = err.message;
        });

    function initProgress(courseId, lessons) {
        // Load persisted progress array of booleans
        const storageKey = `course_progress_${courseId}`;
        let progressData = [];
        try {
            const raw = localStorage.getItem(storageKey);
            if (raw) progressData = JSON.parse(raw);
        } catch (e) {
            progressData = [];
        }

        // Initialize if needed
        if (!Array.isArray(progressData) || progressData.length !== lessons.length) {
            progressData = new Array(lessons.length).fill(false);
            localStorage.setItem(storageKey, JSON.stringify(progressData));
        }

        renderLessons(lessons, progressData, storageKey);
    }

    function renderLessons(lessons, progressData, storageKey) {
        if (!lessonsList) return;
        lessonsList.innerHTML = '';
        lessons.forEach((lesson, idx) => {
            const div = document.createElement('div');
            div.className = 'lesson' + (progressData[idx] ? ' completed' : '');
            div.innerHTML = `
                <div style="display:flex;align-items:center;gap:0.75rem">
                    <input type="checkbox" ${progressData[idx] ? 'checked' : ''} data-idx="${idx}">
                    <div>
                        <div style="font-weight:600">${lesson}</div>
                        <div style="font-size:0.85rem;color:#666">Lesson ${idx + 1}</div>
                    </div>
                </div>
                <div>
                    <button data-idx="${idx}" class="btn-lesson">${progressData[idx] ? 'Mark Incomplete' : 'Mark Complete'}</button>
                </div>
            `;
            lessonsList.appendChild(div);
        });

        // attach handlers
        lessonsList.querySelectorAll('input[type="checkbox"]').forEach(cb => {
            cb.addEventListener('change', (e) => {
                const idx = parseInt(e.target.dataset.idx, 10);
                progressData[idx] = e.target.checked;
                saveAndUpdate(progressData, storageKey, lessons);
            });
        });
        lessonsList.querySelectorAll('.btn-lesson').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const idx = parseInt(e.target.dataset.idx, 10);
                progressData[idx] = !progressData[idx];
                saveAndUpdate(progressData, storageKey, lessons);
            });
        });

        updateProgressUI(progressData);
    }

    function saveAndUpdate(progressData, storageKey, lessons) {
        localStorage.setItem(storageKey, JSON.stringify(progressData));
        updateProgressUI(progressData);
        renderLessons(lessons, progressData, storageKey);
    }

    function updateProgressUI(progressData) {
        const completed = progressData.filter(Boolean).length;
        const total = progressData.length;
        const percent = total === 0 ? 0 : Math.round((completed / total) * 100);
        if (progressEl) progressEl.style.width = percent + '%';
        if (progressText) progressText.textContent = `${percent}% Complete • ${completed}/${total} lessons`;
    }
})();
