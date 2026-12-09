/* State Management & LocalStorage Init */
let db = {
    students: JSON.parse(localStorage.getItem('aksa_students')) || [
        { nis: '1001', name: 'Ahmad Fauzi', class: 'XII IPA 1', gender: 'Laki-laki', phone: '08123456789' },
        { nis: '1002', name: 'Siti Aminah', class: 'XII IPA 1', gender: 'Perempuan', phone: '08987654321' }
    ],
    teachers: JSON.parse(localStorage.getItem('aksa_teachers')) || [
        { nip: '2001', name: 'Drs. Budi Santoso', subject: 'Matematika', phone: '08111222333' },
        { nip: '2002', name: 'Sri Wahyuni, M.Pd', subject: 'Bahasa Indonesia', phone: '08555666777' }
    ],
    classes: JSON.parse(localStorage.getItem('aksa_classes')) || [
        { name: 'XII IPA 1', level: 'XII', homeroom: 'Drs. Budi Santoso', capacity: 32 },
        { name: 'XI IPS 2', level: 'XI', homeroom: 'Sri Wahyuni, M.Pd', capacity: 30 }
    ],
    attendance: JSON.parse(localStorage.getItem('aksa_attendance')) || [
        { date: '2023-11-01', student: 'Ahmad Fauzi', class: 'XII IPA 1', status: 'Hadir' }
    ],
    schedule: JSON.parse(localStorage.getItem('aksa_schedule')) || [
        { day: 'Senin', time: '07:00 - 08:30', class: 'XII IPA 1', subject: 'Matematika', teacher: 'Drs. Budi Santoso' }
    ],
    grades: JSON.parse(localStorage.getItem('aksa_grades')) || [
        { student: 'Ahmad Fauzi', class: 'XII IPA 1', subject: 'Matematika', task: 85, uts: 80, uas: 90 }
    ],
    tuition: JSON.parse(localStorage.getItem('aksa_tuition')) || [
        { date: '2023-11-02', student: 'Ahmad Fauzi', month: 'November', amount: 250000, status: 'Lunas' }
    ],
    activities: JSON.parse(localStorage.getItem('aksa_activities')) || [
        { text: 'Siswa Ahmad Fauzi membayar SPP November', time: 'Baru saja' }
    ]
};

let currentUser = JSON.parse(localStorage.getItem('aksa_current_user')) || null;

function saveDB() {
    localStorage.setItem('aksa_students', JSON.stringify(db.students));
    localStorage.setItem('aksa_teachers', JSON.stringify(db.teachers));
    localStorage.setItem('aksa_classes', JSON.stringify(db.classes));
    localStorage.setItem('aksa_attendance', JSON.stringify(db.attendance));
    localStorage.setItem('aksa_schedule', JSON.stringify(db.schedule));
    localStorage.setItem('aksa_grades', JSON.stringify(db.grades));
    localStorage.setItem('aksa_tuition', JSON.stringify(db.tuition));
    localStorage.setItem('aksa_activities', JSON.stringify(db.activities));
    renderAll();
}

/* Auth System */
const loginContainer = document.getElementById('loginContainer');
const appContainer = document.getElementById('appContainer');
const loginForm = document.getElementById('loginForm');
const logoutBtn = document.getElementById('logoutBtn');

loginForm.addEventListener('submit', function(e) {
    e.preventDefault();
    const role = document.getElementById('loginRole').value;
    const username = document.getElementById('loginUsername').value;
    const pass = document.getElementById('loginPassword').value;

    if (role === 'admin') {
        if (username === 'admin' && pass === 'admin') {
            currentUser = { role: 'admin', name: 'Admin AKSA', identifier: 'admin' };
        } else {
            alert('Username atau Password Admin salah! (Gunakan admin/admin)');
            return;
        }
    } else if (role === 'teacher') {
        let teacher = db.teachers.find(t => t.nip === username);
        if (teacher && pass === 'guru') {
            currentUser = { role: 'teacher', name: teacher.name, identifier: teacher.nip };
        } else {
            alert('NIP atau Password Guru salah! (Gunakan NIP dari Data Guru & pass: guru)');
            return;
        }
    } else if (role === 'student') {
        let student = db.students.find(s => s.nis === username);
        if (student && pass === 'siswa') {
            currentUser = { role: 'student', name: student.name, identifier: student.nis, class: student.class };
        } else {
            alert('NIS atau Password Siswa salah! (Gunakan NIS dari Data Siswa & pass: siswa)');
            return;
        }
    }

    localStorage.setItem('aksa_current_user', JSON.stringify(currentUser));
    checkAuth();
});

logoutBtn.addEventListener('click', () => {
    localStorage.removeItem('aksa_current_user');
    currentUser = null;
    checkAuth();
});

function checkAuth() {
    if (currentUser) {
        loginContainer.style.display = 'none';
        appContainer.style.display = 'flex';
        document.getElementById('userNameLabel').innerText = currentUser.name;
        document.getElementById('userAvatar').src = `https://ui-avatars.com/api/?name=${encodeURIComponent(currentUser.name)}&background=0D8ABC&color=fff`;
        applyRolePermissions();
        renderAll();
    } else {
        loginContainer.style.display = 'flex';
        appContainer.style.display = 'none';
    }
}

function applyRolePermissions() {
    const adminElements = document.querySelectorAll('.admin-only');
    const teacherElements = document.querySelectorAll('.teacher-only');
    
    if (currentUser.role === 'admin') {
        adminElements.forEach(el => el.style.display = '');
    } else if (currentUser.role === 'teacher') {
        adminElements.forEach(el => el.style.display = 'none');
        // Guru boleh lihat siswa, kelas, absensi, jadwal, nilai
        document.querySelector('[data-target="students"]').style.display = '';
        document.querySelector('[data-target="classes"]').style.display = '';
        document.querySelector('[data-target="attendance"]').style.display = '';
        document.querySelector('[data-target="schedule"]').style.display = '';
        document.querySelector('[data-target="grades"]').style.display = '';
    } else if (currentUser.role === 'student') {
        adminElements.forEach(el => el.style.display = 'none');
        teacherElements.forEach(el => el.style.display = 'none');
        // Siswa hanya boleh lihat dashboard, jadwal, nilai, absensi
        document.querySelector('[data-target="students"]').style.display = 'none';
        document.querySelector('[data-target="teachers"]').style.display = 'none';
        document.querySelector('[data-target="classes"]').style.display = 'none';
        document.querySelector('[data-target="tuition"]').style.display = 'none';
        document.querySelector('[data-target="reports"]').style.display = 'none';
    }
}

/* Navigation Handling */
const navLinks = document.querySelectorAll('.nav-links li');
const contentSections = document.querySelectorAll('.content-section');
const pageTitle = document.getElementById('pageTitle');
const sidebar = document.getElementById('sidebar');

navLinks.forEach(link => {
    link.addEventListener('click', () => {
        if (link.style.display === 'none') return;
        navLinks.forEach(l => l.classList.remove('active'));
        contentSections.forEach(s => s.classList.remove('active'));

        link.classList.add('active');
        const target = link.getAttribute('data-target');
        document.getElementById(target).classList.add('active');
        pageTitle.innerText = link.querySelector('span').innerText;

        if (window.innerWidth <= 992) {
            sidebar.classList.remove('active');
        }
    });
});

document.getElementById('menuToggle').addEventListener('click', () => {
    sidebar.classList.add('active');
});

document.getElementById('closeSidebar').addEventListener('click', () => {
    sidebar.classList.remove('active');
});

/* Modal Management */
function openModal(modalId) {
    document.getElementById(modalId).classList.add('active');
}

function closeModal(modalId) {
    document.getElementById(modalId).classList.remove('active');
}

/* Render Functions */
function renderAll() {
    renderDashboard();
    renderStudents();
    renderTeachers();
    renderClasses();
    renderAttendance();
    renderSchedule();
    renderGrades();
    renderTuition();
    renderReports();
}

function renderDashboard() {
    document.getElementById('statTotalStudents').innerText = db.students.length;
    document.getElementById('statTotalTeachers').innerText = db.teachers.length;
    document.getElementById('statTotalClasses').innerText = db.classes.length;
    
    let totalSPP = db.tuition.reduce((sum, item) => item.status === 'Lunas' ? sum + Number(item.amount) : sum, 0);
    document.getElementById('statTotalSPP').innerText = 'Rp ' + totalSPP.toLocaleString('id-ID');

    const activityList = document.getElementById('activityList');
    activityList.innerHTML = db.activities.map(act => `<li><i class="fa-solid fa-circle-dot" style="font-size: 8px; color: var(--primary); margin-right: 8px;"></i> ${act.text} <span style="float: right; font-size: 0.75rem;">${act.time}</span></li>`).join('');
}

function logActivity(text) {
    db.activities.unshift({ text, time: 'Baru saja' });
    if (db.activities.length > 5) db.activities.pop();
}

/* 1. Students */
document.getElementById('studentForm').addEventListener('submit', function(e) {
    e.preventDefault();
    const data = {
        nis: document.getElementById('studentNis').value,
        name: document.getElementById('studentName').value,
        class: document.getElementById('studentClass').value,
        gender: document.getElementById('studentGender').value,
        phone: document.getElementById('studentPhone').value
    };
    db.students.push(data);
    logActivity(`Menambahkan siswa baru: ${data.name}`);
    saveDB();
    closeModal('studentModal');
    this.reset();
});

function renderStudents() {
    const tbody = document.querySelector('#studentTable tbody');
    let list = db.students;
    tbody.innerHTML = list.map((s, index) => `
        <tr>
            <td>${s.nis}</td>
            <td>${s.name}</td>
            <td>${s.class}</td>
            <td>${s.gender}</td>
            <td>${s.phone || '-'}</td>
            <td>
                ${currentUser.role === 'admin' ? `<button class="btn-sm" style="background-color: var(--danger);" onclick="deleteStudent(${index})"><i class="fa-solid fa-trash"></i></button>` : '-'}
            </td>
        </tr>
    `).join('');
}

function deleteStudent(index) {
    if (confirm('Yakin ingin menghapus data siswa ini?')) {
        db.students.splice(index, 1);
        saveDB();
    }
}

/* 2. Teachers */
document.getElementById('teacherForm').addEventListener('submit', function(e) {
    e.preventDefault();
    const data = {
        nip: document.getElementById('teacherNip').value,
        name: document.getElementById('teacherName').value,
        subject: document.getElementById('teacherSubject').value,
        phone: document.getElementById('teacherPhone').value
    };
    db.teachers.push(data);
    logActivity(`Menambahkan guru baru: ${data.name}`);
    saveDB();
    closeModal('teacherModal');
    this.reset();
});

function renderTeachers() {
    const tbody = document.querySelector('#teacherTable tbody');
    tbody.innerHTML = db.teachers.map((t, index) => `
        <tr>
            <td>${t.nip}</td>
            <td>${t.name}</td>
            <td>${t.subject}</td>
            <td>${t.phone || '-'}</td>
            <td>
                ${currentUser.role === 'admin' ? `<button class="btn-sm" style="background-color: var(--danger);" onclick="deleteTeacher(${index})"><i class="fa-solid fa-trash"></i></button>` : '-'}
            </td>
        </tr>
    `).join('');
}

function deleteTeacher(index) {
    if (confirm('Yakin ingin menghapus data guru ini?')) {
        db.teachers.splice(index, 1);
        saveDB();
    }
}

/* 3. Classes */
document.getElementById('classForm').addEventListener('submit', function(e) {
    e.preventDefault();
    const data = {
        name: document.getElementById('className').value,
        level: document.getElementById('classLevel').value,
        homeroom: document.getElementById('classHomeroom').value,
        capacity: document.getElementById('classCapacity').value
    };
    db.classes.push(data);
    logActivity(`Menambahkan kelas baru: ${data.name}`);
    saveDB();
    closeModal('classModal');
    this.reset();
});

function renderClasses() {
    const tbody = document.querySelector('#classTable tbody');
    tbody.innerHTML = db.classes.map((c, index) => `
        <tr>
            <td>${c.name}</td>
            <td>${c.level}</td>
            <td>${c.homeroom}</td>
            <td>${c.capacity} Siswa</td>
            <td>
                ${currentUser.role === 'admin' ? `<button class="btn-sm" style="background-color: var(--danger);" onclick="deleteClass(${index})"><i class="fa-solid fa-trash"></i></button>` : '-'}
            </td>
        </tr>
    `).join('');
}

function deleteClass(index) {
    if (confirm('Yakin ingin menghapus kelas ini?')) {
        db.classes.splice(index, 1);
        saveDB();
    }
}

/* 4. Attendance */
document.getElementById('attendanceForm').addEventListener('submit', function(e) {
    e.preventDefault();
    const data = {
        date: document.getElementById('attDate').value,
        student: document.getElementById('attStudent').value,
        class: document.getElementById('attClass').value,
        status: document.getElementById('attStatus').value
    };
    db.attendance.push(data);
    logActivity(`Mencatat absen ${data.student} (${data.status})`);
    saveDB();
    closeModal('attendanceModal');
    this.reset();
});

function renderAttendance() {
    const tbody = document.querySelector('#attendanceTable tbody');
    let list = db.attendance;
    if (currentUser.role === 'student') {
        list = list.filter(a => a.student.toLowerCase() === currentUser.name.toLowerCase());
    }
    tbody.innerHTML = list.map((a, index) => `
        <tr>
            <td>${a.date}</td>
            <td>${a.student}</td>
            <td>${a.class}</td>
            <td><span class="badge success">${a.status}</span></td>
            <td>
                ${currentUser.role !== 'student' ? `<button class="btn-sm" style="background-color: var(--danger);" onclick="deleteAttendance(${index})"><i class="fa-solid fa-trash"></i></button>` : '-'}
            </td>
        </tr>
    `).join('');
}

function deleteAttendance(index) {
    db.attendance.splice(index, 1);
    saveDB();
}

/* 5. Schedule */
document.getElementById('scheduleForm').addEventListener('submit', function(e) {
    e.preventDefault();
    const data = {
        day: document.getElementById('schedDay').value,
        time: document.getElementById('schedTime').value,
        class: document.getElementById('schedClass').value,
        subject: document.getElementById('schedSubject').value,
        teacher: document.getElementById('schedTeacher').value
    };
    db.schedule.push(data);
    logActivity(`Menambah jadwal ${data.subject} untuk ${data.class}`);
    saveDB();
    closeModal('scheduleModal');
    this.reset();
});

function renderSchedule() {
    const tbody = document.querySelector('#scheduleTable tbody');
    let list = db.schedule;
    if (currentUser.role === 'student') {
        list = list.filter(sc => sc.class.toLowerCase() === currentUser.class.toLowerCase());
    }
    tbody.innerHTML = list.map((sc, index) => `
        <tr>
            <td>${sc.day}</td>
            <td>${sc.time}</td>
            <td>${sc.class}</td>
            <td>${sc.subject}</td>
            <td>${sc.teacher}</td>
            <td>
                ${currentUser.role !== 'student' ? `<button class="btn-sm" style="background-color: var(--danger);" onclick="deleteSchedule(${index})"><i class="fa-solid fa-trash"></i></button>` : '-'}
            </td>
        </tr>
    `).join('');
}

function deleteSchedule(index) {
    db.schedule.splice(index, 1);
    saveDB();
}

/* 6. Grades */
document.getElementById('gradeForm').addEventListener('submit', function(e) {
    e.preventDefault();
    const data = {
        student: document.getElementById('gradeStudent').value,
        class: document.getElementById('gradeClass').value,
        subject: document.getElementById('gradeSubject').value,
        task: Number(document.getElementById('gradeTask').value),
        uts: Number(document.getElementById('gradeUts').value),
        uas: Number(document.getElementById('gradeUas').value)
    };
    db.grades.push(data);
    logActivity(`Menginput nilai ${data.subject} untuk ${data.student}`);
    saveDB();
    closeModal('gradeModal');
    this.reset();
});

function renderGrades() {
    const tbody = document.querySelector('#gradeTable tbody');
    let list = db.grades;
    if (currentUser.role === 'student') {
        list = list.filter(g => g.student.toLowerCase() === currentUser.name.toLowerCase());
    }
    tbody.innerHTML = list.map((g, index) => {
        let final = Math.round((g.task * 0.3) + (g.uts * 0.3) + (g.uas * 0.4));
        return `
            <tr>
                <td>${g.student}</td>
                <td>${g.class}</td>
                <td>${g.subject}</td>
                <td>${g.task}</td>
                <td>${g.uts}</td>
                <td>${g.uas}</td>
                <td><strong>${final}</strong></td>
                <td>
                    ${currentUser.role !== 'student' ? `<button class="btn-sm" style="background-color: var(--danger);" onclick="deleteGrade(${index})"><i class="fa-solid fa-trash"></i></button>` : '-'}
                </td>
            </tr>
        `;
    }).join('');
}

function deleteGrade(index) {
    db.grades.splice(index, 1);
    saveDB();
}

/* 7. Tuition */
document.getElementById('tuitionForm').addEventListener('submit', function(e) {
    e.preventDefault();
    const data = {
        date: document.getElementById('tuiDate').value,
        student: document.getElementById('tuiStudent').value,
        month: document.getElementById('tuiMonth').value,
        amount: document.getElementById('tuiAmount').value,
        status: document.getElementById('tuiStatus').value
    };
    db.tuition.push(data);
    logActivity(`Pembayaran SPP ${data.student} bulan ${data.month}`);
    saveDB();
    closeModal('tuitionModal');
    this.reset();
});

function renderTuition() {
    const tbody = document.querySelector('#tuitionTable tbody');
    tbody.innerHTML = db.tuition.map((t, index) => `
        <tr>
            <td>${t.date}</td>
            <td>${t.student}</td>
            <td>${t.month}</td>
            <td>Rp ${Number(t.amount).toLocaleString('id-ID')}</td>
            <td><span class="badge ${t.status === 'Lunas' ? 'success' : 'warning'}">${t.status}</span></td>
            <td>
                ${currentUser.role === 'admin' ? `<button class="btn-sm" style="background-color: var(--danger);" onclick="deleteTuition(${index})"><i class="fa-solid fa-trash"></i></button>` : '-'}
            </td>
        </tr>
    `).join('');
}

function deleteTuition(index) {
    db.tuition.splice(index, 1);
    saveDB();
}

/* 8. Reports */
function renderReports() {
    let totalSPP = db.tuition.reduce((sum, item) => item.status === 'Lunas' ? sum + Number(item.amount) : sum, 0);
    document.getElementById('reportTotalSPP').innerText = 'Rp ' + totalSPP.toLocaleString('id-ID');

    if (db.grades.length > 0) {
        let totalAvg = db.grades.reduce((sum, g) => {
            let final = (g.task * 0.3) + (g.uts * 0.3) + (g.uas * 0.4);
            return sum + final;
        }, 0) / db.grades.length;
        document.getElementById('reportAvgGrade').innerText = totalAvg.toFixed(1);
    } else {
        document.getElementById('reportAvgGrade').innerText = '0';
    }
}

// Initial Check on Load
checkAuth();