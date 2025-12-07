// Simple course viewer that reads ?id=<courseId>
(function(){
    function qs(name){
        const params = new URLSearchParams(location.search);
        return params.get(name);
    }

    const courses = {
        'web-development': {
            title: 'Web Development Bootcamp',
            desc: 'Learn HTML, CSS, JavaScript and more',
            lessons: [
                'Intro & Setup',
                'HTML Basics',
                'CSS Fundamentals',
                'Advanced CSS',
                'JavaScript Basics',
                'DOM Manipulation',
                'Project: Portfolio',
                'Module Review'
            ]
        },
        'data-science': {
            title: 'Data Science Fundamentals',
            desc: 'Master Python, Pandas, and NumPy',
            lessons: [
                'Python Setup',
                'Data Types & Structures',
                'Pandas Intro',
                'Data Cleaning',
                'Exploratory Analysis',
                'Visualization',
                'Project: Data Report'
            ]
        },
        'machine-learning': {
            title: 'Machine Learning A-Z',
            desc: 'AI and ML from scratch',
            lessons: [
                'ML Overview',
                'Linear Regression',
                'Logistic Regression',
                'Decision Trees',
                'Model Evaluation',
                'Neural Networks Basics',
                'Project: Simple Classifier'
            ]
        }
    };

    const id = qs('id');
    const course = courses[id] || null;
    const titleEl = document.getElementById('courseTitle');
    const descEl = document.getElementById('courseDesc');
    const lessonsList = document.getElementById('lessonsList');
    const progressEl = document.getElementById('courseProgress');
    const progressText = document.getElementById('progressText');

    if (!course) {
        titleEl.textContent = 'Course Not Found';
        descEl.textContent = 'The requested course could not be loaded.';
        return;
    }

    titleEl.textContent = course.title;
    descEl.textContent = course.desc;

    // Load persisted progress array of booleans
    const storageKey = `course_progress_${id}`;
    let progressData = [];
    try {
        const raw = localStorage.getItem(storageKey);
        if (raw) progressData = JSON.parse(raw);
    } catch (e) {
        progressData = [];
    }

    // Initialize if needed
    if (!Array.isArray(progressData) || progressData.length !== course.lessons.length) {
        progressData = new Array(course.lessons.length).fill(false);
        localStorage.setItem(storageKey, JSON.stringify(progressData));
    }

    function renderLessons(){
        lessonsList.innerHTML = '';
        course.lessons.forEach((lesson, idx) => {
            const div = document.createElement('div');
            div.className = 'lesson' + (progressData[idx] ? ' completed' : '');
            div.innerHTML = `
                <div style="display:flex;align-items:center;gap:0.75rem">
                    <input type="checkbox" ${progressData[idx] ? 'checked' : ''} data-idx="${idx}">
                    <div>
                        <div style="font-weight:600">${lesson}</div>
                        <div style="font-size:0.85rem;color:#666">Lesson ${idx+1} • approx 10-25 mins</div>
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
            cb.addEventListener('change', (e)=>{
                const idx = parseInt(e.target.dataset.idx,10);
                progressData[idx] = e.target.checked;
                saveAndUpdate();
            });
        });
        lessonsList.querySelectorAll('.btn-lesson').forEach(btn => {
            btn.addEventListener('click', (e)=>{
                const idx = parseInt(e.target.dataset.idx,10);
                progressData[idx] = !progressData[idx];
                saveAndUpdate();
            });
        });
    }

    function saveAndUpdate(){
        localStorage.setItem(storageKey, JSON.stringify(progressData));
        updateProgressUI();
        renderLessons();
    }

    function updateProgressUI(){
        const completed = progressData.filter(Boolean).length;
        const total = progressData.length;
        const percent = Math.round((completed/total)*100);
        if (progressEl) progressEl.style.width = percent + '%';
        if (progressText) progressText.textContent = `${percent}% Complete • ${completed}/${total} lessons`;
    }

    // initial render
    updateProgressUI();
    renderLessons();
})();