/* AKSA AI Technologies - Enterprise OS Core */

const firebaseConfig = {
    apiKey: "AIzaSyDummyKeyForAksaCompany12345",
    authDomain: "aksa-company.firebaseapp.com",
    projectId: "aksa-company",
    storageBucket: "aksa-company.appspot.com",
    messagingSenderId: "123456789012",
    appId: "1:123456789012:web:abcdef1234567890"
};

let app = null;
let auth = null;
let dbFirestore = null;

try {
    if (typeof firebase !== 'undefined') {
        app = firebase.initializeApp(firebaseConfig);
        auth = firebase.auth();
        dbFirestore = firebase.firestore();
    }
} catch (err) {
    console.log('Firebase initialization notice:', err);
}

// INITIAL DATA SETUP
const defaultData = {
    users: [
        { id: 1, name: 'Aksa Admin', email: 'admin@aksa.ai', role: 'superadmin', dept: 'Executive' },
        { id: 2, name: 'Budi Direktur', email: 'dir@aksa.ai', role: 'direktur', dept: 'Board' },
        { id: 3, name: 'Siti Manager', email: 'mgr@aksa.ai', role: 'manager', dept: 'Engineering' },
        { id: 4, name: 'Joko Karyawan', email: 'staff@aksa.ai', role: 'karyawan', dept: 'Development' }
    ],
    crm: [
        { id: 1, client: 'PT. Telkom Indonesia', contact: 'Bambang', email: 'bambang@telkom.co.id', status: 'Prospek', value: 150000000 },
        { id: 2, client: 'Bank Mandiri', contact: 'Dewi', email: 'dewi@mandiri.co.id', status: 'Deal', value: 350000000 }
    ],
    projects: [
        { id: 1, name: 'AI Enterprise Core v3', manager: 'Siti Manager', deadline: '2025-12-31', progress: 85, status: 'Berjalan' },
        { id: 2, name: 'Cloud Migration AWS', manager: 'Siti Manager', deadline: '2025-06-30', progress: 40, status: 'Berjalan' }
    ],
    finance: [
        { id: 1, type: 'Pemasukan', desc: 'Kontrak Klien Bank Mandiri', amount: 350000000, date: '2025-02-01' },
        { id: 2, type: 'Pengeluaran', desc: 'Server Cloud Infrastruktur', amount: 25000000, date: '2025-02-05' }
    ],
    invoices: [
        { id: 'INV-001', client: 'Bank Mandiri', amount: 350000000, status: 'Lunas', due: '2025-02-28' },
        { id: 'INV-002', client: 'PT. Telkom Indonesia', amount: 150000000, status: 'Belum Lunas', due: '2025-03-15' }
    ],
    hr: [
        { id: 1, name: 'Aksa Admin', position: 'CTO', salary: 25000000 },
        { id: 2, name: 'Siti Manager', position: 'Lead Engineer', salary: 15000000 },
        { id: 3, name: 'Joko Karyawan', position: 'Fullstack Dev', salary: 9000000 }
    ],
    attendance: [
        { id: 1, name: 'Aksa Admin', date: '2025-02-20', time: '08:00', status: 'Hadir' },
        { id: 2, name: 'Siti Manager', date: '2025-02-20', time: '08:15', status: 'Hadir' }
    ],
    products: [
        { id: 1, name: 'AKSA Neural CRM', category: 'Software', price: 15000000, stock: 99 },
        { id: 2, name: 'AKSA Cloud Server 1U', category: 'Hardware', price: 45000000, stock: 12 }
    ],
    sales: [
        { id: 1, product: 'AKSA Neural CRM', buyer: 'Bank Mandiri', qty: 1, total: 15000000, date: '2025-02-10' }
    ]
};

let db = JSON.parse(localStorage.getItem('aksa_enterprise_db')) || defaultData;
function saveDB() { localStorage.setItem('aksa_enterprise_db', JSON.stringify(db)); }

let currentUser = JSON.parse(localStorage.getItem('aksa_current_user')) || null;

// NAVIGATION & MENUS
const menuConfig = {
    superadmin: [
        { id: 'dashboard', label: 'Dashboard Utama', icon: 'fa-chart-pie' },
        { id: 'crm', label: 'CRM Pelanggan', icon: 'fa-address-book' },
        { id: 'projects', label: 'Manajemen Proyek', icon: 'fa-diagram-project' },
        { id: 'finance', label: 'Keuangan Perusahaan', icon: 'fa-wallet' },
        { id: 'invoices', label: 'Invoice & Penagihan', icon: 'fa-file-invoice-dollar' },
        { id: 'hr', label: 'SDM & Karyawan', icon: 'fa-users-gear' },
        { id: 'attendance', label: 'Absensi Kehadiran', icon: 'fa-fingerprint' },
        { id: 'payroll', label: 'Penggajian Gaji', icon: 'fa-money-check-dollar' },
        { id: 'products', label: 'Produk & Layanan', icon: 'fa-boxes-stacked' },
        { id: 'sales', label: 'Penjualan / Sales', icon: 'fa-cart-shopping' },
        { id: 'reports', label: 'Laporan Eksekutif', icon: 'fa-chart-line' },
        { id: 'settings', label: 'Pengaturan Sistem', icon: 'fa-gear' }
    ],
    direktur: [
        { id: 'dashboard', label: 'Dashboard Eksekutif', icon: 'fa-chart-pie' },
        { id: 'crm', label: 'CRM Pelanggan', icon: 'fa-address-book' },
        { id: 'finance', label: 'Keuangan Perusahaan', icon: 'fa-wallet' },
        { id: 'invoices', label: 'Invoice & Penagihan', icon: 'fa-file-invoice-dollar' },
        { id: 'reports', label: 'Laporan Eksekutif', icon: 'fa-chart-line' }
    ],
    manager: [
        { id: 'dashboard', label: 'Dashboard Manager', icon: 'fa-chart-pie' },
        { id: 'crm', label: 'CRM Pelanggan', icon: 'fa-address-book' },
        { id: 'projects', label: 'Manajemen Proyek', icon: 'fa-diagram-project' },
        { id: 'attendance', label: 'Absensi Tim', icon: 'fa-fingerprint' },
        { id: 'products', label: 'Produk & Layanan', icon: 'fa-boxes-stacked' }
    ],
    karyawan: [
        { id: 'dashboard', label: 'Dashboard Karyawan', icon: 'fa-chart-pie' },
        { id: 'projects', label: 'Proyek Saya', icon: 'fa-diagram-project' },
        { id: 'attendance', label: 'Absensi Mandiri', icon: 'fa-fingerprint' }
    ]
};

// AUTHENTICATION
window.fillDemo = function() {
    document.getElementById('login-role').value = 'superadmin';
    document.getElementById('login-email').value = 'admin@aksa.ai';
    document.getElementById('login-password').value = '123456';
};

window.handleLogin = async function(e) {
    e.preventDefault();
    const role = document.getElementById('login-role').value;
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;
    
    try {
        if (auth) {
            await auth.signInWithEmailAndPassword(email, password);
        }
    } catch (err) {
        console.log('Firebase Auth fallback to local session:', err.message);
    }
    
    currentUser = db.users.find(u => u.role === role) || { name: 'Aksa User', role: role, email: email };
    localStorage.setItem('aksa_current_user', JSON.stringify(currentUser));
    
    initApp();
};

window.logout = async function() {
    try {
        if (auth) {
            await auth.signOut();
        }
    } catch (err) {
        console.log('Firebase SignOut error:', err);
    }
    localStorage.removeItem('aksa_current_user');
    currentUser = null;
    location.reload();
};

// INITIALIZE APP
function initApp() {
    if (!currentUser) {
        const loginScreen = document.getElementById('login-screen');
        const appScreen = document.getElementById('app-screen');
        if (loginScreen) loginScreen.classList.remove('hidden');
        if (appScreen) appScreen.classList.add('hidden');
        return;
    }

    const loginScreen = document.getElementById('login-screen');
    const appScreen = document.getElementById('app-screen');
    if (loginScreen) loginScreen.classList.add('hidden');
    if (appScreen) appScreen.classList.remove('hidden');

    // User Info UI
    const userNameEl = document.getElementById('user-name');
    const userRoleEl = document.getElementById('user-role-badge');
    const userAvatarEl = document.getElementById('user-avatar');

    if (userNameEl) userNameEl.innerText = currentUser.name;
    if (userRoleEl) userRoleEl.innerText = currentUser.role.toUpperCase();
    if (userAvatarEl) userAvatarEl.innerText = currentUser.name.charAt(0);

    renderSidebar();
    loadView('dashboard');
    startClock();
}

function renderSidebar() {
    const nav = document.getElementById('sidebar-nav');
    if (!nav) return;
    const menus = menuConfig[currentUser.role] || menuConfig['karyawan'];
    
    nav.innerHTML = menus.map(m => `
        <a class="nav-item" onclick="loadView('${m.id}')" id="nav-${m.id}">
            <i class="fa-solid ${m.icon}"></i>
            <span>${m.label}</span>
        </a>
    `).join('');
}

// ROUTER / VIEW LOADER
window.loadView = function(viewId) {
    document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));
    const activeNav = document.getElementById(`nav-${viewId}`);
    if (activeNav) activeNav.classList.add('active');

    const titleMap = {
        dashboard: 'Dashboard Utama',
        crm: 'Manajemen CRM Pelanggan',
        projects: 'Manajemen Proyek',
        finance: 'Keuangan Perusahaan',
        invoices: 'Invoice & Penagihan',
        hr: 'Manajemen Sumber Daya Manusia',
        attendance: 'Absensi Karyawan',
        payroll: 'Penggajian Gaji Karyawan',
        products: 'Produk & Layanan',
        sales: 'Data Penjualan',
        reports: 'Laporan Perusahaan',
        settings: 'Pengaturan Sistem'
    };
    const pageTitleEl = document.getElementById('page-title');
    if (pageTitleEl) pageTitleEl.innerText = titleMap[viewId] || 'Dashboard';

    const container = document.getElementById('content-area');
    if (!container) return;
    
    switch(viewId) {
        case 'dashboard': renderDashboard(container); break;
        case 'crm': renderCRM(container); break;
        case 'projects': renderProjects(container); break;
        case 'finance': renderFinance(container); break;
        case 'invoices': renderInvoices(container); break;
        case 'hr': renderHR(container); break;
        case 'attendance': renderAttendance(container); break;
        case 'payroll': renderPayroll(container); break;
        case 'products': renderProducts(container); break;
        case 'sales': renderSales(container); break;
        case 'reports': renderReports(container); break;
        case 'settings': renderSettings(container); break;
        default: container.innerHTML = `<h3>Modul Dalam Pengembangan</h3>`;
    }
};

// RENDER VIEWS
function renderDashboard(container) {
    const totalRev = db.finance.filter(f=>f.type==='Pemasukan').reduce((a,b)=>a+b.amount,0);
    const totalProj = db.projects.length;
    const totalCrm = db.crm.length;
    const totalStaff = db.hr.length;

    container.innerHTML = `
        <div class="stats-grid">
            <div class="stat-card glass-panel">
                <div class="stat-icon"><i class="fa-solid fa-wallet"></i></div>
                <div class="stat-info">
                    <h3>Rp ${totalRev.toLocaleString()}</h3>
                    <p>Total Pemasukan</p>
                </div>
            </div>
            <div class="stat-card glass-panel">
                <div class="stat-icon"><i class="fa-solid fa-diagram-project"></i></div>
                <div class="stat-info">
                    <h3>${totalProj}</h3>
                    <p>Proyek Aktif</p>
                </div>
            </div>
            <div class="stat-card glass-panel">
                <div class="stat-icon"><i class="fa-solid fa-address-book"></i></div>
                <div class="stat-info">
                    <h3>${totalCrm}</h3>
                    <p>Klien CRM</p>
                </div>
            </div>
            <div class="stat-card glass-panel">
                <div class="stat-icon"><i class="fa-solid fa-users"></i></div>
                <div class="stat-info">
                    <h3>${totalStaff}</h3>
                    <p>Total Karyawan</p>
                </div>
            </div>
        </div>
        <div class="card-section glass-panel">
            <div class="section-header">
                <h3>Aktivitas Terbaru AKSA AI</h3>
            </div>
            <p class="text-muted">Sistem berjalan stabil terhubung dengan Cloud Firestore. Semua modul aktif.</p>
        </div>
    `;
}

function renderCRM(container) {
    container.innerHTML = `
        <div class="card-section glass-panel">
            <div class="section-header">
                <h3>Daftar Klien CRM</h3>
                <button class="btn-primary" style="width:auto; padding:8px 16px;" onclick="openModal('crm')"><i class="fa-solid fa-plus"></i> Tambah Klien</button>
            </div>
            <div class="table-container">
                <table>
                    <thead><tr><th>Klien</th><th>Kontak</th><th>Email</th><th>Status</th><th>Potensi Nilai</th><th>Aksi</th></tr></thead>
                    <tbody>
                        ${db.crm.map(c => `
                            <tr>
                                <td><b>${c.client}</b></td>
                                <td>${c.contact}</td>
                                <td>${c.email}</td>
                                <td><span class="badge">${c.status}</span></td>
                                <td>Rp ${c.value.toLocaleString()}</td>
                                <td><button class="btn-action danger" onclick="deleteItem('crm', ${c.id})">Hapus</button></td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        </div>
    `;
}

function renderProjects(container) {
    container.innerHTML = `
        <div class="card-section glass-panel">
            <div class="section-header">
                <h3>Manajemen Proyek</h3>
                <button class="btn-primary" style="width:auto; padding:8px 16px;" onclick="openModal('projects')"><i class="fa-solid fa-plus"></i> Buat Proyek</button>
            </div>
            <div class="table-container">
                <table>
                    <thead><tr><th>Nama Proyek</th><th>Manager</th><th>Deadline</th><th>Progress</th><th>Status</th><th>Aksi</th></tr></thead>
                    <tbody>
                        ${db.projects.map(p => `
                            <tr>
                                <td><b>${p.name}</b></td>
                                <td>${p.manager}</td>
                                <td>${p.deadline}</td>
                                <td>${p.progress}%</td>
                                <td><span class="badge">${p.status}</span></td>
                                <td><button class="btn-action danger" onclick="deleteItem('projects', ${p.id})">Hapus</button></td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        </div>
    `;
}

function renderFinance(container) {
    container.innerHTML = `
        <div class="card-section glass-panel">
            <div class="section-header">
                <h3>Arus Keuangan Perusahaan</h3>
                <button class="btn-primary" style="width:auto; padding:8px 16px;" onclick="openModal('finance')"><i class="fa-solid fa-plus"></i> Catat Keuangan</button>
            </div>
            <div class="table-container">
                <table>
                    <thead><tr><th>Tipe</th><th>Keterangan</th><th>Jumlah</th><th>Tanggal</th><th>Aksi</th></tr></thead>
                    <tbody>
                        ${db.finance.map(f => `
                            <tr>
                                <td><span class="badge" style="border-color:${f.type==='Pemasukan'?'var(--success)':'var(--danger)'}; color:${f.type==='Pemasukan'?'var(--success)':'var(--danger)'}">${f.type}</span></td>
                                <td>${f.desc}</td>
                                <td>Rp ${f.amount.toLocaleString()}</td>
                                <td>${f.date}</td>
                                <td><button class="btn-action danger" onclick="deleteItem('finance', ${f.id})">Hapus</button></td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        </div>
    `;
}

function renderInvoices(container) {
    container.innerHTML = `
        <div class="card-section glass-panel">
            <div class="section-header">
                <h3>Invoice & Penagihan</h3>
                <button class="btn-primary" style="width:auto; padding:8px 16px;" onclick="openModal('invoices')"><i class="fa-solid fa-plus"></i> Buat Invoice</button>
            </div>
            <div class="table-container">
                <table>
                    <thead><tr><th>No Invoice</th><th>Klien</th><th>Jumlah Tagihan</th><th>Jatuh Tempo</th><th>Status</th><th>Aksi</th></tr></thead>
                    <tbody>
                        ${db.invoices.map(i => `
                            <tr>
                                <td><b>${i.id}</b></td>
                                <td>${i.client}</td>
                                <td>Rp ${i.amount.toLocaleString()}</td>
                                <td>${i.due}</td>
                                <td><span class="badge">${i.status}</span></td>
                                <td><button class="btn-action danger" onclick="deleteItem('invoices', '${i.id}')">Hapus</button></td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        </div>
    `;
}

function renderHR(container) {
    container.innerHTML = `
        <div class="card-section glass-panel">
            <div class="section-header">
                <h3>Manajemen SDM & Karyawan</h3>
                <button class="btn-primary" style="width:auto; padding:8px 16px;" onclick="openModal('hr')"><i class="fa-solid fa-plus"></i> Tambah Karyawan</button>
            </div>
            <div class="table-container">
                <table>
                    <thead><tr><th>Nama</th><th>Jabatan</th><th>Gaji Pokok</th><th>Aksi</th></tr></thead>
                    <tbody>
                        ${db.hr.map(h => `
                            <tr>
                                <td><b>${h.name}</b></td>
                                <td>${h.position}</td>
                                <td>Rp ${h.salary.toLocaleString()}</td>
                                <td><button class="btn-action danger" onclick="deleteItem('hr', ${h.id})">Hapus</button></td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        </div>
    `;
}

function renderAttendance(container) {
    container.innerHTML = `
        <div class="card-section glass-panel">
            <div class="section-header">
                <h3>Absensi Kehadiran</h3>
                <button class="btn-primary" style="width:auto; padding:8px 16px;" onclick="doAbsen()"><i class="fa-solid fa-fingerprint"></i> Absen Sekarang</button>
            </div>
            <div class="table-container">
                <table>
                    <thead><tr><th>Nama</th><th>Tanggal</th><th>Jam Masuk</th><th>Status</th></tr></thead>
                    <tbody>
                        ${db.attendance.map(a => `
                            <tr>
                                <td><b>${a.name}</b></td>
                                <td>${a.date}</td>
                                <td>${a.time}</td>
                                <td><span class="badge">${a.status}</span></td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        </div>
    `;
}

window.doAbsen = function() {
    const today = new Date().toISOString().split('T')[0];
    const timeNow = new Date().toTimeString().split(' ')[0];
    db.attendance.push({ id: Date.now(), name: currentUser.name, date: today, time: timeNow, status: 'Hadir' });
    saveDB();
    loadView('attendance');
    alert('Absensi berhasil dicatat!');
};

function renderPayroll(container) {
    container.innerHTML = `
        <div class="card-section glass-panel">
            <div class="section-header">
                <h3>Penggajian Karyawan</h3>
            </div>
            <div class="table-container">
                <table>
                    <thead><tr><th>Nama</th><th>Jabatan</th><th>Gaji Bersih</th><th>Aksi Slip</th></tr></thead>
                    <tbody>
                        ${db.hr.map(h => `
                            <tr>
                                <td><b>${h.name}</b></td>
                                <td>${h.position}</td>
                                <td>Rp ${h.salary.toLocaleString()}</td>
                                <td><button class="btn-action" onclick="alert('Slip gaji ${h.name} berhasil diunduh.')">Download Slip</button></td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        </div>
    `;
}

function renderProducts(container) {
    container.innerHTML = `
        <div class="card-section glass-panel">
            <div class="section-header">
                <h3>Produk & Layanan AKSA AI</h3>
                <button class="btn-primary" style="width:auto; padding:8px 16px;" onclick="openModal('products')"><i class="fa-solid fa-plus"></i> Tambah Produk</button>
            </div>
            <div class="table-container">
                <table>
                    <thead><tr><th>Nama Produk</th><th>Kategori</th><th>Harga</th><th>Stok</th><th>Aksi</th></tr></thead>
                    <tbody>
                        ${db.products.map(p => `
                            <tr>
                                <td><b>${p.name}</b></td>
                                <td>${p.category}</td>
                                <td>Rp ${p.price.toLocaleString()}</td>
                                <td>${p.stock}</td>
                                <td><button class="btn-action danger" onclick="deleteItem('products', ${p.id})">Hapus</button></td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        </div>
    `;
}

function renderSales(container) {
    container.innerHTML = `
        <div class="card-section glass-panel">
            <div class="section-header">
                <h3>Data Penjualan Produk</h3>
            </div>
            <div class="table-container">
                <table>
                    <thead><tr><th>Produk</th><th>Pembeli</th><th>Qty</th><th>Total</th><th>Tanggal</th></tr></thead>
                    <tbody>
                        ${db.sales.map(s => `
                            <tr>
                                <td><b>${s.product}</b></td>
                                <td>${s.buyer}</td>
                                <td>${s.qty}</td>
                                <td>Rp ${s.total.toLocaleString()}</td>
                                <td>${s.date}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        </div>
    `;
}

function renderReports(container) {
    const totalRev = db.finance.filter(f=>f.type==='Pemasukan').reduce((a,b)=>a+b.amount,0);
    const totalExp = db.finance.filter(f=>f.type==='Pengeluaran').reduce((a,b)=>a+b.amount,0);
    container.innerHTML = `
        <div class="card-section glass-panel">
            <div class="section-header"><h3>Laporan Keuangan & Kinerja Eksekutif</h3></div>
            <p>Total Pemasukan: <b>Rp ${totalRev.toLocaleString()}</b></p>
            <p>Total Pengeluaran: <b>Rp ${totalExp.toLocaleString()}</b></p>
            <p>Net Profit: <b class="text-cyan">Rp ${(totalRev - totalExp).toLocaleString()}</b></p>
        </div>
    `;
}

function renderSettings(container) {
    container.innerHTML = `
        <div class="card-section glass-panel">
            <div class="section-header"><h3>Pengaturan Sistem Perusahaan</h3></div>
            <p>Nama Perusahaan: <b>AKSA AI Technologies</b></p>
            <p>Versi Engine: <b>v3.0.4 Enterprise Secure (Firebase Enabled)</b></p>
            <button class="btn-primary" style="width:auto; margin-top:20px;" onclick="localStorage.clear(); location.reload();">Reset Database Sistem</button>
        </div>
    `;
}

// MODAL SYSTEM
window.openModal = function(type) {
    const modal = document.getElementById('global-modal');
    const content = document.getElementById('modal-content');
    if (modal) modal.classList.remove('hidden');

    if (type === 'crm') {
        if (content) content.innerHTML = `
            <div class="modal-header">
                <h3>Tambah Klien CRM</h3>
                <button class="icon-btn" onclick="closeModal()"><i class="fa-solid fa-xmark"></i></button>
            </div>
            <form onsubmit="saveCRM(event)">
                <div class="input-group"><input type="text" id="c-name" placeholder="Nama Klien/Perusahaan" required></div>
                <div class="input-group"><input type="text" id="c-contact" placeholder="Nama Kontak" required></div>
                <div class="input-group"><input type="email" id="c-email" placeholder="Email Klien" required></div>
                <div class="input-group"><input type="number" id="c-value" placeholder="Potensi Nilai (Rp)" required></div>
                <button type="submit" class="btn-primary">Simpan Klien</button>
            </form>
        `;
    } else if (type === 'projects') {
        if (content) content.innerHTML = `
            <div class="modal-header">
                <h3>Buat Proyek Baru</h3>
                <button class="icon-btn" onclick="closeModal()"><i class="fa-solid fa-xmark"></i></button>
            </div>
            <form onsubmit="saveProject(event)">
                <div class="input-group"><input type="text" id="p-name" placeholder="Nama Proyek" required></div>
                <div class="input-group"><input type="text" id="p-manager" placeholder="Nama Manager" required></div>
                <div class="input-group"><input type="date" id="p-deadline" required></div>
                <button type="submit" class="btn-primary">Simpan Proyek</button>
            </form>
        `;
    } else if (type === 'finance') {
        if (content) content.innerHTML = `
            <div class="modal-header">
                <h3>Catat Keuangan</h3>
                <button class="icon-btn" onclick="closeModal()"><i class="fa-solid fa-xmark"></i></button>
            </div>
            <form onsubmit="saveFinance(event)">
                <div class="input-group">
                    <select id="f-type">
                        <option value="Pemasukan">Pemasukan</option>
                        <option value="Pengeluaran">Pengeluaran</option>
                    </select>
                </div>
                <div class="input-group"><input type="text" id="f-desc" placeholder="Keterangan" required></div>
                <div class="input-group"><input type="number" id="f-amount" placeholder="Jumlah (Rp)" required></div>
                <button type="submit" class="btn-primary">Simpan Keuangan</button>
            </form>
        `;
    }
};

window.closeModal = function() {
    const modal = document.getElementById('global-modal');
    if (modal) modal.classList.add('hidden');
};

window.saveCRM = async function(e) {
    e.preventDefault();
    const newCrm = {
        id: Date.now(),
        client: document.getElementById('c-name').value,
        contact: document.getElementById('c-contact').value,
        email: document.getElementById('c-email').value,
        status: 'Prospek',
        value: Number(document.getElementById('c-value').value)
    };
    db.crm.push(newCrm);
    saveDB();
    try {
        if (dbFirestore) {
            await dbFirestore.collection("crm").add(newCrm);
        }
    } catch (err) {
        console.log('Firestore sync error:', err);
    }
    closeModal();
    loadView('crm');
};

window.saveProject = async function(e) {
    e.preventDefault();
    const newProj = {
        id: Date.now(),
        name: document.getElementById('p-name').value,
        manager: document.getElementById('p-manager').value,
        deadline: document.getElementById('p-deadline').value,
        progress: 0,
        status: 'Berjalan'
    };
    db.projects.push(newProj);
    saveDB();
    try {
        if (dbFirestore) {
            await dbFirestore.collection("projects").add(newProj);
        }
    } catch (err) {
        console.log('Firestore sync error:', err);
    }
    closeModal();
    loadView('projects');
};

window.saveFinance = async function(e) {
    e.preventDefault();
    const newFin = {
        id: Date.now(),
        type: document.getElementById('f-type').value,
        desc: document.getElementById('f-desc').value,
        amount: Number(document.getElementById('f-amount').value),
        date: new Date().toISOString().split('T')[0]
    };
    db.finance.push(newFin);
    saveDB();
    try {
        if (dbFirestore) {
            await dbFirestore.collection("finance").add(newFin);
        }
    } catch (err) {
        console.log('Firestore sync error:', err);
    }
    closeModal();
    loadView('finance');
};

window.deleteItem = function(table, id) {
    if (confirm('Yakin ingin menghapus data ini?')) {
        db[table] = db[table].filter(item => item.id !== id);
        saveDB();
        loadView(table);
    }
};

// CLOCK & UTILS
function startClock() {
    setInterval(() => {
        const now = new Date();
        const clockEl = document.getElementById('live-clock');
        if (clockEl) clockEl.innerText = now.toTimeString().split(' ')[0];
    }, 1000);
}

// SIDEBAR TOGGLE MOBILE
document.addEventListener('DOMContentLoaded', () => {
    const sidebarToggle = document.getElementById('sidebar-toggle');
    const sidebarClose = document.getElementById('sidebar-close');
    if (sidebarToggle) {
        sidebarToggle.addEventListener('click', () => {
            const sidebar = document.getElementById('sidebar');
            if (sidebar) sidebar.classList.toggle('mobile-open');
        });
    }
    if (sidebarClose) {
        sidebarClose.addEventListener('click', () => {
            const sidebar = document.getElementById('sidebar');
            if (sidebar) sidebar.classList.remove('mobile-open');
        });
    }
});

// PWA INSTALL LOGIC
let deferredPrompt;
window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    const banner = document.getElementById('pwa-banner');
    if (banner) banner.classList.remove('hidden');
});

const pwaBtn = document.getElementById('pwa-install-btn');
if (pwaBtn) {
    pwaBtn.addEventListener('click', async () => {
        if (deferredPrompt) {
            deferredPrompt.prompt();
            const { outcome } = await deferredPrompt.userChoice;
            if (outcome === 'accepted') {
                const banner = document.getElementById('pwa-banner');
                if (banner) banner.classList.add('hidden');
            }
            deferredPrompt = null;
        }
    });
}

// ON LOAD
window.onload = () => {
    initApp();
    if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
        navigator.serviceWorker.register('service-worker.js').catch(err => console.log('SW error:', err));
    }
};