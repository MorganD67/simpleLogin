function togglePass(id, btn) {
    const input = document.getElementById(id);
    if(input.type === 'password') {
        input.type = 'text';
        btn.textContent = '🙈';
    } else {
        input.type = 'password';
        btn.textContent = '👁';
    }
}

const API = 'http://localhost:3000/api';
let token = localStorage.getItem('token');
let currentUser = JSON.parse(localStorage.getItem('user') || 'null');

if (token && currentUser) { loadDashboard(); showScreen('dashboard'); }

function showScreen(s) {
    document.querySelectorAll('.screen').forEach(el => el.classList.remove('active'));
    document.getElementById(s + '-screen').classList.add('active');
    if (s === 'dashboard') document.body.classList.add('dashboard-mode');
    else document.body.classList.remove('dashboard-mode');
    }

    function showMsg(id, txt, type) {
    const el = document.getElementById(id);
    el.className = 'msg ' + type;
    el.textContent = txt;
    el.style.display = 'block';
    setTimeout(() => el.style.display = 'none', 3500);
    }

    async function doLogin() {
    const email = document.getElementById('l-email').value.trim();
    const password = document.getElementById('l-pass').value;
    if (!email || !password) { showMsg('login-msg', 'Completa todos los campos.', 'error'); return; }
    try {
        const res = await fetch(API + '/login', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
        });
        const data = await res.json();
        if (!res.ok) { showMsg('login-msg', data.error, 'error'); return; }
        token = data.token;
        currentUser = data.user;
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(currentUser));
        loadDashboard();
        showScreen('dashboard');
    } catch (e) { showMsg('login-msg', 'Error al conectar con el servidor.', 'error'); }
    }

    async function doRegister() {
    const nombre = document.getElementById('r-name').value.trim();
    const apellido = document.getElementById('r-lastname').value.trim();
    const email = document.getElementById('r-email').value.trim();
    const password = document.getElementById('r-pass').value;
    if (!nombre || !apellido || !email || !password) { showMsg('reg-msg', 'Completa todos los campos.', 'error'); return; }
    if (password.length < 6) { showMsg('reg-msg', 'La contraseña debe tener al menos 6 caracteres.', 'error'); return; }
    try {
        const res = await fetch(API + '/register', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nombre, apellido, email, password })
        });
        const data = await res.json();
        if (!res.ok) { showMsg('reg-msg', data.error, 'error'); return; }
        showMsg('reg-msg', 'Cuenta creada. Inicia sesión.', 'success');
        setTimeout(() => showScreen('login'), 1500);
    } catch (e) { showMsg('reg-msg', 'Error al conectar con el servidor.', 'error'); }
    }

    function doLogout() {
    token = null; currentUser = null;
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    showScreen('login');
    }

    async function loadDashboard() {
    document.getElementById('dash-user').textContent = 'Bienvenido, ' + currentUser.nombre;
    document.getElementById('profile-av').textContent = currentUser.nombre[0].toUpperCase();
    document.getElementById('profile-name').textContent = currentUser.nombre;
    document.getElementById('p-name').value = currentUser.nombre;
    document.getElementById('p-email').value = currentUser.email;
    await renderUsers();
    }

    async function renderUsers() {
    const list = document.getElementById('user-list');
    try {
        const res = await fetch(API + '/users', { headers: { Authorization: 'Bearer ' + token } });
        const users = await res.json();
        if (!users.length) { list.innerHTML = '<div class="empty">No hay usuarios registrados.</div>'; return; }
        list.innerHTML = users.map(u => `
        <div class="user-card">
            <div class="user-info">
            <div class="avatar">${u.nombre[0].toUpperCase()}</div>
            <div><div class="user-name">${u.nombre} ${u.apellido}</div><div class="user-email">${u.email}</div></div>
            </div>
            <div class="user-actions">
            <button class="btn-edit" onclick="editUser(${u.id},'${u.nombre}','${u.apellido}','${u.email}')">Editar</button>
            <button class="btn-del" onclick="deleteUser(${u.id})">Eliminar</button>
            </div>
        </div>`).join('');
    } catch (e) { list.innerHTML = '<div class="empty">Error al cargar usuarios.</div>'; }
    }

    function editUser(id, nombre, apellido, email) {
    document.getElementById('edit-area').innerHTML = `
        <div class="edit-modal">
        <h3>Editando: ${nombre} ${apellido}</h3>
        <div class="cf-grid">
            <div class="cf-field"><label>Nombre</label><input type="text" id="e-name" value="${nombre}"></div>
            <div class="cf-field"><label>Apellido</label><input type="text" id="e-last" value="${apellido}"></div>
            <div class="cf-field"><label>Correo</label><input type="email" id="e-email" value="${email}"></div>
            <div class="cf-field"><label>Nueva contraseña</label><input type="password" id="e-pass" placeholder="Dejar vacío"></div>
        </div>
        <div style="display:flex;gap:8px;margin-top:12px">
            <button class="btn-create" onclick="updateUser(${id})">Guardar</button>
            <button class="btn-edit" onclick="cancelEdit()">Cancelar</button>
        </div>
        </div>`;
    }

    async function updateUser(id) {
    const nombre = document.getElementById('e-name').value.trim();
    const apellido = document.getElementById('e-last').value.trim();
    const email = document.getElementById('e-email').value.trim();
    const password = document.getElementById('e-pass').value;
    if (!nombre || !apellido || !email) return;
    const body = { nombre, apellido, email };
    if (password) body.password = password;
    await fetch(API + '/users/' + id, {
        method: 'PUT', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
        body: JSON.stringify(body)
    });
    cancelEdit();
    renderUsers();
    }

    function cancelEdit() { document.getElementById('edit-area').innerHTML = ''; }

    async function deleteUser(id) {
    if (!confirm('¿Eliminar este usuario?')) return;
    await fetch(API + '/users/' + id, { method: 'DELETE', headers: { Authorization: 'Bearer ' + token } });
    renderUsers();
    }

    async function createUser() {
    const nombre = document.getElementById('c-name').value.trim();
    const apellido = document.getElementById('c-last').value.trim();
    const email = document.getElementById('c-email').value.trim();
    const password = document.getElementById('c-pass').value;
    if (!nombre || !apellido || !email || !password) { showMsg('create-msg', 'Completa todos los campos.', 'error'); return; }
    const res = await fetch(API + '/register', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nombre, apellido, email, password })
    });
    const data = await res.json();
    if (!res.ok) { showMsg('create-msg', data.error, 'error'); return; }
    document.getElementById('c-name').value = '';
    document.getElementById('c-last').value = '';
    document.getElementById('c-email').value = '';
    document.getElementById('c-pass').value = '';
    showMsg('create-msg', 'Usuario creado correctamente.', 'success');
    renderUsers();
    showTab('users');
    }

    async function saveProfile() {
    const name = document.getElementById('p-name').value.trim();
    const email = document.getElementById('p-email').value.trim();
    const password = document.getElementById('p-pass').value;
    if (!name || !email) { showMsg('profile-msg', 'Completa nombre y correo.', 'error'); return; }
    const parts = name.split(' ');
    const nombre = parts[0];
    const apellido = parts.slice(1).join(' ') || '-';
    const body = { nombre, apellido, email };
    if (password) body.password = password;
    await fetch(API + '/users/' + currentUser.id, {
        method: 'PUT', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
        body: JSON.stringify(body)
    });
    currentUser.nombre = nombre;
    currentUser.email = email;
    localStorage.setItem('user', JSON.stringify(currentUser));
    document.getElementById('profile-av').textContent = nombre[0].toUpperCase();
    document.getElementById('profile-name').textContent = name;
    document.getElementById('dash-user').textContent = 'Bienvenido, ' + nombre;
    showMsg('profile-msg', 'Perfil actualizado correctamente.', 'success');
    }

    function showTab(t) {
    document.querySelectorAll('.tab').forEach(el => el.classList.remove('active'));
    document.querySelectorAll('.crud-panel').forEach(el => el.classList.remove('active'));
    const tabs = ['users', 'create', 'profile'];
    document.querySelectorAll('.tab')[tabs.indexOf(t)].classList.add('active');
    document.getElementById('tab-' + t).classList.add('active');
}