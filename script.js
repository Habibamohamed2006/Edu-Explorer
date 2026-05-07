// Database object
const DB = {
    users: [],
    courses: [
        { 
            id: 1, 
            title: "Python Programming", 
            description: "Learn Python from scratch. Build practical projects and master fundamental programming concepts.", 
            link: "https://www.learnpython.org/" 
        },
        { 
            id: 2, 
            title: "Web Design Basics", 
            description: "Create beautiful websites with HTML & CSS. Learn responsive design and modern web practices.", 
            link: "https://www.w3schools.com/html/" 
        },
        { 
            id: 3, 
            title: "JavaScript Fundamentals", 
            description: "Master JavaScript for web development. Learn ES6+, DOM manipulation, and async programming.", 
            link: "https://www.javascript.com/learn" 
        },
        { 
            id: 4, 
            title: "Data Science Essentials", 
            description: "Introduction to data analysis and visualization with Python and popular libraries.", 
            link: "https://www.datacamp.com/courses/intro-to-python-for-data-science" 
        },
        { 
            id: 5, 
            title: "Digital Marketing", 
            description: "Learn SEO, social media marketing, content strategy and analytics for digital campaigns.", 
            link: "https://learndigital.withgoogle.com/digitalgarage/course/digital-marketing" 
        },
        { 
            id: 6, 
            title: "Mobile App Development", 
            description: "Build cross-platform mobile apps using React Native and modern development tools.", 
            link: "https://reactnative.dev/docs/getting-started" 
        }
    ],
    userCourses: {},
    savedCourses: {},
    completedCourses: {}
};

let currentUser = null;

/**
 * Load database from localStorage
 */
function loadDB() {
    const saved = localStorage.getItem('eduDB');
    if (saved) {
        const parsed = JSON.parse(saved);
        DB.users = parsed.users || [];
        DB.courses = parsed.courses || DB.courses;
        DB.userCourses = parsed.userCourses || {};
        DB.savedCourses = parsed.savedCourses || {};
        DB.completedCourses = parsed.completedCourses || {};
    }
}

/**
 * Save database to localStorage
 */
function saveDB() {
    localStorage.setItem('eduDB', JSON.stringify(DB));
}

/**
 * Initialize the application
 */
function init() {
    loadDB();
    showPage('loginPage');
    if (DB.users.length === 0) {
        DB.users.push({
            id: 1,
            name: "Test User",
            email: "test@test.com",
            password: "123456",
            joined: new Date().toLocaleDateString()
        });
        DB.userCourses[1] = [1, 2];
        DB.savedCourses[1] = [3];
        DB.completedCourses[1] = [1];
        saveDB();
    }
}

/**
 * Show specific page
 */
function showPage(pageId) {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.getElementById(pageId).classList.add('active');
}

/**
 * Show specific section within app page
 */
function showSection(sectionId) {
    document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
    document.getElementById(sectionId + 'Section').classList.add('active');
    
    document.querySelectorAll('.nav-btn').forEach(b => {
        const btnText = b.textContent.toLowerCase().replace(/[^a-z]/g, '');
        if (btnText.includes(sectionId)) b.classList.add('active');
    });

    if (sectionId === 'home') loadHome();
    if (sectionId === 'courses') loadCourses();
    if (sectionId === 'saved') loadSavedCourses();
}

/**
 * Display notification message
 */
function showNotification(message, type = "success") {
    const colors = {
        success: "#38a169",
        error: "#e53e3e",
        info: "#3182ce"
    };
    
    const iconMap = {
        success: 'check-circle',
        error: 'exclamation-circle',
        info: 'info-circle'
    };

    const notification = document.createElement("div");
    notification.className = "notification";
    notification.style.background = colors[type] || colors.success;

    notification.innerHTML = `
        <i class="fas fa-${iconMap[type]}"></i>
        <span>${message}</span>
    `;

    document.body.appendChild(notification);

    setTimeout(() => {
        notification.style.opacity = "0";
        notification.style.transform = "translateX(100%)";
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}

/**
 * Handle user login
 */
function login() {
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value.trim();
    
    if (!email || !password) {
        showNotification("Please enter email and password", "error");
        return;
    }

    let user = DB.users.find(u => u.email === email);
    
    if (!user) {
        // Create new user
        user = {
            id: Date.now(),
            name: email.split('@')[0],
            email,
            password,
            joined: new Date().toLocaleDateString()
        };
        DB.users.push(user);
        DB.userCourses[user.id] = [];
        DB.savedCourses[user.id] = [];
        DB.completedCourses[user.id] = [];
        saveDB();
        showNotification("Account created successfully!", "success");
    } else if (user.password !== password) {
        showNotification("Invalid password", "error");
        return;
    }

    currentUser = user;
    showApp();
    showNotification(`Welcome back, ${user.name}!`, "success");
}

/**
 * Handle user registration
 */
function register() {
    const name = document.getElementById('regName').value.trim();
    const email = document.getElementById('regEmail').value.trim();
    const password = document.getElementById('regPassword').value.trim();
    
    if (!name || !email || !password) {
        showNotification("Please fill all fields", "error");
        return;
    }

    if (DB.users.some(u => u.email === email)) {
        showNotification("User with this email already exists", "error");
        return;
    }

    const user = {
        id: Date.now(),
        name,
        email,
        password,
        joined: new Date().toLocaleDateString()
    };
    
    DB.users.push(user);
    DB.userCourses[user.id] = [];
    DB.savedCourses[user.id] = [];
    DB.completedCourses[user.id] = [];
    saveDB();
    
    currentUser = user;
    showApp();
    showNotification(`Account created successfully! Welcome ${name}!`, "success");
}

/**
 * Handle user logout
 */
function logout() {
    currentUser = null;
    showPage('loginPage');
    showNotification("Logged out successfully", "info");
}

/**
 * Display the app page
 */
function showApp() {
    showPage('appPage');
    document.getElementById('userName').textContent = currentUser.name;
    document.getElementById('profileName').textContent = currentUser.name;
    document.getElementById('profileEmail').textContent = currentUser.email;
    document.getElementById('joinDate').textContent = currentUser.joined;
    loadHome();
    loadCourses();
}

/**
 * Load home section
 */
function loadHome() {
    const userCourses = DB.userCourses[currentUser.id] || [];
    const completedCourses = DB.completedCourses[currentUser.id] || [];

    document.getElementById('enrolledCount').textContent = userCourses.length;
    document.getElementById('completedCount').textContent = completedCourses.length;

    const div = document.getElementById('myCourses');
    
    if (userCourses.length > 0) {
        div.innerHTML = userCourses.map(id => {
            const c = DB.courses.find(x => x.id === id);
            const isCompleted = completedCourses.includes(id);
            return `
                <div class="my-course-item">
                    <div class="my-course-info">
                        <h5 onclick="window.open('${c.link}','_blank')">
                            <i class="fas fa-book"></i> ${c.title}
                            ${isCompleted ? '<span style="color:#38a169; font-size:14px;"><i class="fas fa-check-circle"></i> Completed</span>' : ''}
                        </h5>
                        <p>${c.description}</p>
                        <a href="${c.link}" target="_blank" class="course-link">
                            <i class="fas fa-external-link-alt"></i> Access Course
                        </a>
                    </div>
                    <div class="my-course-actions">
                        <button class="action-btn completed-btn" onclick="toggleCompleteCourse(${c.id})">
                            <i class="fas ${isCompleted ? 'fa-undo' : 'fa-check'}"></i> ${isCompleted ? 'Mark Incomplete' : 'Mark Complete'}
                        </button>
                        <button class="action-btn" onclick="unenrollCourse(${c.id})">
                            <i class="fas fa-times"></i> Unenroll
                        </button>
                    </div>
                </div>
            `;
        }).join('');
    } else {
        div.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-book-open"></i>
                <p>No courses yet. Browse courses to get started!</p>
                <button class="action-btn" onclick="showSection('courses')">
                    <i class="fas fa-graduation-cap"></i> Browse Courses
                </button>
            </div>
        `;
    }
}

/**
 * Load courses section
 */
function loadCourses() {
    const list = document.getElementById('coursesList');
    const userCourses = DB.userCourses[currentUser.id] || [];
    const saved = DB.savedCourses[currentUser.id] || [];
    
    list.innerHTML = DB.courses.map(c => {
        const isEnrolled = userCourses.includes(c.id);
        const isSaved = saved.includes(c.id);
        return `
            <div class="course-card">
                <h4 class="course-title" onclick="window.open('${c.link}','_blank')">
                    <i class="fas fa-graduation-cap"></i> ${c.title}
                </h4>
                <p class="course-description">${c.description}</p>
                <a href="${c.link}" target="_blank" class="course-link">
                    <i class="fas fa-external-link-alt"></i> Access Course Content
                </a>
                <div class="course-actions">
                    <button class="action-btn" onclick="enrollCourse(${c.id})">
                        <i class="fas ${isEnrolled ? 'fa-check' : 'fa-plus'}"></i> ${isEnrolled ? 'Enrolled' : 'Enroll Now'}
                    </button>
                    <button class="action-btn save-btn" onclick="saveCourse(${c.id})">
                        <i class="fas fa-bookmark"></i> ${isSaved ? 'Saved' : 'Save'}
                    </button>
                </div>
            </div>
        `;
    }).join('');
}

/**
 * Load saved courses section
 */
function loadSavedCourses() {
    const div = document.getElementById('savedCoursesList');
    const saved = DB.savedCourses[currentUser.id] || [];
    
    if (saved.length === 0) {
        div.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-bookmark"></i>
                <p>No saved courses yet.</p>
                <button class="action-btn" onclick="showSection('courses')">
                    <i class="fas fa-graduation-cap"></i> Browse Courses
                </button>
            </div>
        `;
        return;
    }
    
    div.innerHTML = saved.map(id => {
        const c = DB.courses.find(x => x.id === id);
        const isEnrolled = (DB.userCourses[currentUser.id] || []).includes(id);
        return `
            <div class="course-card">
                <h4 class="course-title" onclick="window.open('${c.link}','_blank')">
                    <i class="fas fa-bookmark"></i> ${c.title}
                </h4>
                <p class="course-description">${c.description}</p>
                <a href="${c.link}" target="_blank" class="course-link">
                    <i class="fas fa-external-link-alt"></i> Access Course Content
                </a>
                <div class="course-actions">
                    <button class="action-btn" onclick="${isEnrolled ? 'unenrollCourse' : 'enrollCourse'}(${c.id})">
                        <i class="fas ${isEnrolled ? 'fa-check' : 'fa-plus'}"></i> ${isEnrolled ? 'Enrolled' : 'Enroll Now'}
                    </button>
                    <button class="action-btn save-btn" onclick="unsaveCourse(${c.id})">
                        <i class="fas fa-times"></i> Unsave
                    </button>
                </div>
            </div>
        `;
    }).join('');
}

/**
 * Search courses
 */
function searchCourses() {
    const query = document.getElementById('searchInput').value.toLowerCase();
    const filtered = DB.courses.filter(c =>
        c.title.toLowerCase().includes(query) ||
        c.description.toLowerCase().includes(query)
    );
    const userCourses = DB.userCourses[currentUser.id] || [];
    const saved = DB.savedCourses[currentUser.id] || [];

    const list = document.getElementById('coursesList');
    
    if (filtered.length === 0) {
        list.innerHTML = `
            <div class="empty-state" style="grid-column:1/-1">
                <i class="fas fa-search"></i>
                <p>No courses found matching "${query}"</p>
            </div>
        `;
        return;
    }

    list.innerHTML = filtered.map(c => {
        const isEnrolled = userCourses.includes(c.id);
        const isSaved = saved.includes(c.id);
        return `
            <div class="course-card">
                <h4 class="course-title" onclick="window.open('${c.link}','_blank')">
                    <i class="fas fa-graduation-cap"></i> ${c.title}
                </h4>
                <p class="course-description">${c.description}</p>
                <a href="${c.link}" target="_blank" class="course-link">
                    <i class="fas fa-external-link-alt"></i> Access Course Content
                </a>
                <div class="course-actions">
                    <button class="action-btn" onclick="enrollCourse(${c.id})">
                        <i class="fas ${isEnrolled ? 'fa-check' : 'fa-plus'}"></i> ${isEnrolled ? 'Enrolled' : 'Enroll Now'}
                    </button>
                    <button class="action-btn save-btn" onclick="saveCourse(${c.id})">
                        <i class="fas fa-bookmark"></i> ${isSaved ? 'Saved' : 'Save'}
                    </button>
                </div>
            </div>
        `;
    }).join('');
}

/**
 * Enroll in a course
 */
function enrollCourse(id) {
    if (!DB.userCourses[currentUser.id]) {
        DB.userCourses[currentUser.id] = [];
    }
    
    if (DB.userCourses[currentUser.id].includes(id)) {
        showNotification("Already enrolled in this course!", "info");
        return;
    }
    
    DB.userCourses[currentUser.id].push(id);
    saveDB();
    loadHome();
    loadCourses();
    loadSavedCourses();
    showNotification("Enrolled in course successfully!", "success");
}

/**
 * Unenroll from a course
 */
function unenrollCourse(id) {
    if (DB.userCourses[currentUser.id]) {
        DB.userCourses[currentUser.id] = DB.userCourses[currentUser.id].filter(x => x !== id);
        
        // Also remove from completed if it was completed
        if (DB.completedCourses[currentUser.id]) {
            DB.completedCourses[currentUser.id] = DB.completedCourses[currentUser.id].filter(x => x !== id);
        }
        
        saveDB();
        loadHome();
        loadCourses();
        loadSavedCourses();
        showNotification("Unenrolled from course", "info");
    }
}

/**
 * Save a course to favorites
 */
function saveCourse(id) {
    if (!DB.savedCourses[currentUser.id]) {
        DB.savedCourses[currentUser.id] = [];
    }
    
    if (DB.savedCourses[currentUser.id].includes(id)) {
        showNotification("Course already saved", "info");
        return;
    }
    
    DB.savedCourses[currentUser.id].push(id);
    saveDB();
    loadCourses();
    loadSavedCourses();
    showNotification("Course saved to favorites!", "success");
}

/**
 * Remove a course from saved
 */
function unsaveCourse(id) {
    if (!DB.savedCourses[currentUser.id]) return;
    
    DB.savedCourses[currentUser.id] = DB.savedCourses[currentUser.id].filter(x => x !== id);
    saveDB();
    loadCourses();
    loadSavedCourses();
    showNotification("Removed from favorites", "info");
}

/**
 * Toggle course completion status
 */
function toggleCompleteCourse(id) {
    if (!DB.completedCourses[currentUser.id]) {
        DB.completedCourses[currentUser.id] = [];
    }

    if (DB.completedCourses[currentUser.id].includes(id)) {
        // Mark as incomplete
        DB.completedCourses[currentUser.id] = DB.completedCourses[currentUser.id].filter(x => x !== id);
        showNotification("Course marked as incomplete", "info");
    } else {
        // Mark as complete
        DB.completedCourses[currentUser.id].push(id);
        showNotification("Course marked as complete!", "success");
    }
    
    saveDB();
    loadHome();
}

/**
 * Show login page
 */
function showLogin() {
    document.getElementById('email').value = '';
    document.getElementById('password').value = '';
    showPage('loginPage');
}

/**
 * Show register page
 */
function showRegister() {
    document.getElementById('regName').value = '';
    document.getElementById('regEmail').value = '';
    document.getElementById('regPassword').value = '';
    showPage('registerPage');
}

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', init);
