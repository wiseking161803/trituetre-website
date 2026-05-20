/* ═══════════════════════════════════════════════════════════════
   Admin Dashboard JS — CLB Trí Tuệ Trẻ
════════════════════════════════════════════════════════════════ */

let token = localStorage.getItem('admin_token') || '';

// ── Auth ───────────────────────────────────────────────────────
async function checkAuth() {
  if (!token) { showLogin(); return; }
  try {
    const res = await apiFetch('/api/admin/me');
    if (!res.ok) throw new Error();
    const data = await res.json();
    document.getElementById('admin-user').textContent = data.username;
    showDashboard();
  } catch {
    showLogin();
  }
}

function showLogin() {
  document.getElementById('login-overlay').style.display = 'flex';
  document.getElementById('admin-layout').style.display = 'none';
}

function showDashboard() {
  document.getElementById('login-overlay').style.display = 'none';
  document.getElementById('admin-layout').style.display = 'grid';
  loadSection('hero');
  loadMessages(); // check unread count
}

document.getElementById('login-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const btn = document.getElementById('login-btn');
  const err = document.getElementById('login-error');
  btn.textContent = 'Đang đăng nhập...';
  btn.disabled = true;
  err.textContent = '';

  try {
    const res = await fetch('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: document.getElementById('login-username').value,
        password: document.getElementById('login-password').value,
      })
    });
    const data = await res.json();
    if (res.ok && data.token) {
      token = data.token;
      localStorage.setItem('admin_token', token);
      showDashboard();
    } else {
      err.textContent = data.error || 'Đăng nhập thất bại';
    }
  } catch {
    err.textContent = 'Lỗi kết nối server';
  }
  btn.textContent = 'Đăng nhập';
  btn.disabled = false;
});

document.getElementById('logout-btn').addEventListener('click', () => {
  token = '';
  localStorage.removeItem('admin_token');
  showLogin();
});

// ── API Helper ─────────────────────────────────────────────────
function apiFetch(url, options = {}) {
  return fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
      ...(options.headers || {}),
    }
  });
}

// ── Navigation ─────────────────────────────────────────────────
let currentSection = 'hero';

document.querySelectorAll('.nav-item').forEach(btn => {
  btn.addEventListener('click', () => {
    const section = btn.dataset.section;
    document.querySelectorAll('.nav-item').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById('page-title').textContent = btn.textContent.trim();
    loadSection(section);
    // Mobile: close sidebar
    document.getElementById('sidebar').classList.remove('open');
  });
});

document.getElementById('mobile-menu-btn').addEventListener('click', () => {
  document.getElementById('sidebar').classList.toggle('open');
});

// ── Settings (generic) ────────────────────────────────────────
let settingsCache = {};

async function loadSettings() {
  const res = await apiFetch('/api/admin/settings');
  settingsCache = await res.json();
  // Populate all input fields matching setting keys
  for (const [key, value] of Object.entries(settingsCache)) {
    const el = document.getElementById(key);
    if (el) el.value = value || '';
  }
}

async function saveSettings(keys) {
  const data = {};
  for (const key of keys) {
    const el = document.getElementById(key);
    if (el) data[key] = el.value;
  }
  const res = await apiFetch('/api/admin/settings', {
    method: 'PUT',
    body: JSON.stringify(data)
  });
  if (res.ok) toast('✅ Đã lưu thành công!', 'success');
  else toast('❌ Lưu thất bại', 'error');
}
window.saveSettings = saveSettings;

// ── Section loader ─────────────────────────────────────────────
async function loadSection(section) {
  document.querySelectorAll('.admin-section').forEach(s => s.classList.remove('active'));
  const el = document.getElementById(`section-${section}`);
  if (el) el.classList.add('active');
  currentSection = section;

  switch (section) {
    case 'hero':
    case 'about':
    case 'contact':
      await loadSettings();
      break;
    case 'stats':
      await loadStats();
      break;
    case 'activities':
      await loadActivities();
      break;
    case 'achievements':
      await loadAchievements();
      break;
    case 'gallery':
      await loadGallery();
      break;
    case 'programs':
      await loadPrograms();
      break;
    case 'messages':
      await loadMessages();
      break;
  }
}

// ── Stats ──────────────────────────────────────────────────────
async function loadStats() {
  const res = await apiFetch('/api/admin/stats');
  const stats = await res.json();
  const list = document.getElementById('stats-list');
  list.innerHTML = stats.map(s => `
    <div class="list-item">
      <div class="list-item-icon">${s.icon}</div>
      <div class="list-item-info">
        <div class="list-item-title">${s.value} — ${s.label}</div>
      </div>
      <div class="list-item-actions">
        <button class="btn-edit" onclick="editStat(${s.id}, '${esc(s.label)}', '${esc(s.value)}', '${s.icon}', ${s.order_index})">Sửa</button>
        <button class="btn-delete" onclick="deleteStat(${s.id})">Xóa</button>
      </div>
    </div>
  `).join('') || '<div style="color:var(--white-40);padding:20px;text-align:center">Chưa có số liệu nào</div>';
}

window.addStat = function() {
  openModal('Thêm số liệu thống kê', `
    <div class="field"><label>Icon (emoji)</label><input id="m-icon" value="🏆" /></div>
    <div class="field"><label>Giá trị (VD: 100+)</label><input id="m-value" placeholder="100+" /></div>
    <div class="field"><label>Nhãn</label><input id="m-label" placeholder="Học viên" /></div>
    <div class="field"><label>Thứ tự</label><input id="m-order" type="number" value="0" /></div>
  `, async () => {
    const res = await apiFetch('/api/admin/stats', { method: 'POST', body: JSON.stringify({
      icon: document.getElementById('m-icon').value,
      value: document.getElementById('m-value').value,
      label: document.getElementById('m-label').value,
      order_index: parseInt(document.getElementById('m-order').value) || 0,
    })});
    if (res.ok) { toast('✅ Đã thêm!', 'success'); closeModal(); loadStats(); }
  });
};

window.editStat = function(id, label, value, icon, order) {
  openModal('Sửa số liệu', `
    <div class="field"><label>Icon (emoji)</label><input id="m-icon" value="${icon}" /></div>
    <div class="field"><label>Giá trị</label><input id="m-value" value="${value}" /></div>
    <div class="field"><label>Nhãn</label><input id="m-label" value="${label}" /></div>
    <div class="field"><label>Thứ tự</label><input id="m-order" type="number" value="${order}" /></div>
  `, async () => {
    const res = await apiFetch(`/api/admin/stats/${id}`, { method: 'PUT', body: JSON.stringify({
      icon: document.getElementById('m-icon').value,
      value: document.getElementById('m-value').value,
      label: document.getElementById('m-label').value,
      order_index: parseInt(document.getElementById('m-order').value) || 0,
    })});
    if (res.ok) { toast('✅ Đã cập nhật!', 'success'); closeModal(); loadStats(); }
  });
};

window.deleteStat = async function(id) {
  if (!confirm('Xóa số liệu này?')) return;
  await apiFetch(`/api/admin/stats/${id}`, { method: 'DELETE' });
  toast('🗑️ Đã xóa', 'success');
  loadStats();
};

// ── Activities ─────────────────────────────────────────────────
async function loadActivities() {
  const res = await apiFetch('/api/admin/activities');
  const items = await res.json();
  const list = document.getElementById('activities-list');
  list.innerHTML = items.map(a => `
    <div class="list-item">
      <div class="list-item-icon">${a.icon}</div>
      <div class="list-item-info">
        <div class="list-item-title">${a.title}</div>
        <div class="list-item-desc">${a.description || ''}</div>
      </div>
      <span class="list-item-badge ${a.is_active ? 'badge-active' : 'badge-inactive'}">${a.is_active ? 'Hoạt động' : 'Sắp ra mắt'}</span>
      <div class="list-item-actions">
        <button class="btn-edit" onclick="editActivity(${a.id})">Sửa</button>
        <button class="btn-delete" onclick="deleteActivity(${a.id})">Xóa</button>
      </div>
    </div>
  `).join('') || '<div style="color:var(--white-40);padding:20px;text-align:center">Chưa có hoạt động nào</div>';
}

window.addActivity = function() {
  openModal('Thêm hoạt động', activityForm(), async () => {
    const res = await apiFetch('/api/admin/activities', { method: 'POST', body: JSON.stringify(getActivityData()) });
    if (res.ok) { toast('✅ Đã thêm!', 'success'); closeModal(); loadActivities(); }
  });
};

window.editActivity = async function(id) {
  const res = await apiFetch('/api/admin/activities');
  const items = await res.json();
  const a = items.find(x => x.id === id);
  if (!a) return;
  openModal('Sửa hoạt động', activityForm(a), async () => {
    const res = await apiFetch(`/api/admin/activities/${id}`, { method: 'PUT', body: JSON.stringify(getActivityData()) });
    if (res.ok) { toast('✅ Đã cập nhật!', 'success'); closeModal(); loadActivities(); }
  });
};

window.deleteActivity = async function(id) {
  if (!confirm('Xóa hoạt động này?')) return;
  await apiFetch(`/api/admin/activities/${id}`, { method: 'DELETE' });
  toast('🗑️ Đã xóa', 'success');
  loadActivities();
};

function activityForm(a = {}) {
  return `
    <div class="field"><label>Icon (emoji)</label><input id="m-icon" value="${a.icon || '♟️'}" /></div>
    <div class="field"><label>Tiêu đề</label><input id="m-title" value="${esc(a.title || '')}" placeholder="Cờ Vua" /></div>
    <div class="field"><label>Mô tả</label><textarea id="m-desc" rows="3">${a.description || ''}</textarea></div>
    <div class="field"><label>Trạng thái</label>
      <select id="m-active">
        <option value="1" ${a.is_active ? 'selected' : ''}>Đang hoạt động</option>
        <option value="0" ${!a.is_active && a.id ? 'selected' : ''}>Sắp ra mắt</option>
      </select>
    </div>
    <div class="field"><label>Thứ tự</label><input id="m-order" type="number" value="${a.order_index || 0}" /></div>
  `;
}

function getActivityData() {
  return {
    icon: document.getElementById('m-icon').value,
    title: document.getElementById('m-title').value,
    description: document.getElementById('m-desc').value,
    is_active: document.getElementById('m-active').value === '1',
    order_index: parseInt(document.getElementById('m-order').value) || 0,
  };
}

// ── Achievements ───────────────────────────────────────────────
async function loadAchievements() {
  const res = await apiFetch('/api/admin/achievements');
  const items = await res.json();
  const list = document.getElementById('achievements-list');
  list.innerHTML = items.map(a => `
    <div class="list-item">
      <div class="list-item-icon">🏆</div>
      <div class="list-item-info">
        <div class="list-item-title">${a.year ? `[${a.year}] ` : ''}${a.title}</div>
        <div class="list-item-desc">${a.description || ''}</div>
      </div>
      <div class="list-item-actions">
        <button class="btn-edit" onclick="editAchievement(${a.id})">Sửa</button>
        <button class="btn-delete" onclick="deleteAchievement(${a.id})">Xóa</button>
      </div>
    </div>
  `).join('') || '<div style="color:var(--white-40);padding:20px;text-align:center">Chưa có thành tích nào</div>';
}

window.addAchievement = function() {
  openModal('Thêm thành tích', achievementForm(), async () => {
    const res = await apiFetch('/api/admin/achievements', { method: 'POST', body: JSON.stringify(getAchievementData()) });
    if (res.ok) { toast('✅ Đã thêm!', 'success'); closeModal(); loadAchievements(); }
  });
};

window.editAchievement = async function(id) {
  const res = await apiFetch('/api/admin/achievements');
  const items = await res.json();
  const a = items.find(x => x.id === id);
  if (!a) return;
  openModal('Sửa thành tích', achievementForm(a), async () => {
    const res = await apiFetch(`/api/admin/achievements/${id}`, { method: 'PUT', body: JSON.stringify(getAchievementData()) });
    if (res.ok) { toast('✅ Đã cập nhật!', 'success'); closeModal(); loadAchievements(); }
  });
};

window.deleteAchievement = async function(id) {
  if (!confirm('Xóa thành tích này?')) return;
  await apiFetch(`/api/admin/achievements/${id}`, { method: 'DELETE' });
  toast('🗑️ Đã xóa', 'success');
  loadAchievements();
};

function achievementForm(a = {}) {
  return `
    <div class="field"><label>Năm</label><input id="m-year" type="number" value="${a.year || new Date().getFullYear()}" /></div>
    <div class="field"><label>Tiêu đề giải thưởng</label><input id="m-title" value="${esc(a.title || '')}" /></div>
    <div class="field"><label>Mô tả</label><textarea id="m-desc" rows="3">${a.description || ''}</textarea></div>
    <div class="field"><label>Danh mục</label>
      <select id="m-category">
        <option value="chess" ${a.category === 'chess' ? 'selected' : ''}>♟ Cờ vua</option>
        <option value="milestone" ${a.category === 'milestone' ? 'selected' : ''}>🌟 Dấu mốc</option>
        <option value="ai" ${a.category === 'ai' ? 'selected' : ''}>🤖 AI</option>
        <option value="language" ${a.category === 'language' ? 'selected' : ''}>🌏 Ngoại ngữ</option>
        <option value="book" ${a.category === 'book' ? 'selected' : ''}>📚 Sách</option>
      </select>
    </div>
    <div class="field"><label>Thứ tự</label><input id="m-order" type="number" value="${a.order_index || 0}" /></div>
  `;
}

function getAchievementData() {
  return {
    year: parseInt(document.getElementById('m-year').value),
    title: document.getElementById('m-title').value,
    description: document.getElementById('m-desc').value,
    category: document.getElementById('m-category').value,
    order_index: parseInt(document.getElementById('m-order').value) || 0,
  };
}

// ── Gallery ────────────────────────────────────────────────────
async function loadGallery() {
  const res = await apiFetch('/api/admin/gallery');
  const items = await res.json();
  const grid = document.getElementById('gallery-list');
  grid.innerHTML = items.map(img => `
    <div class="gallery-admin-item">
      <img src="${img.image_url}" alt="${img.caption || ''}" loading="lazy" />
      <div class="gallery-admin-overlay">
        <span class="gallery-admin-caption">${img.caption || 'Không có caption'}</span>
        <button class="btn-delete" onclick="deleteGalleryItem(${img.id})">🗑️ Xóa</button>
      </div>
    </div>
  `).join('') || '';
}

// File upload
document.getElementById('gallery-upload').addEventListener('change', async (e) => {
  const files = Array.from(e.target.files);
  for (const file of files) {
    await uploadGalleryImage(file);
  }
  loadGallery();
});

// Drag & drop
const uploadArea = document.getElementById('upload-area');
uploadArea.addEventListener('dragover', (e) => { e.preventDefault(); uploadArea.classList.add('dragging'); });
uploadArea.addEventListener('dragleave', () => uploadArea.classList.remove('dragging'));
uploadArea.addEventListener('drop', async (e) => {
  e.preventDefault();
  uploadArea.classList.remove('dragging');
  const files = Array.from(e.dataTransfer.files).filter(f => f.type.startsWith('image/'));
  for (const file of files) await uploadGalleryImage(file);
  loadGallery();
});

async function uploadGalleryImage(file) {
  const caption = prompt(`Caption cho ảnh "${file.name}" (bỏ trống nếu không cần):`) || '';
  const formData = new FormData();
  formData.append('image', file);
  formData.append('caption', caption);
  const res = await fetch('/api/admin/gallery/upload', {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${token}` },
    body: formData
  });
  if (res.ok) toast(`✅ Đã upload: ${file.name}`, 'success');
  else toast(`❌ Lỗi upload: ${file.name}`, 'error');
}

window.deleteGalleryItem = async function(id) {
  if (!confirm('Xóa ảnh này?')) return;
  await apiFetch(`/api/admin/gallery/${id}`, { method: 'DELETE' });
  toast('🗑️ Đã xóa ảnh', 'success');
  loadGallery();
};

// ── Programs ───────────────────────────────────────────────────
async function loadPrograms() {
  const res = await apiFetch('/api/admin/programs');
  const items = await res.json();
  const list = document.getElementById('programs-list');
  list.innerHTML = items.map(p => `
    <div class="list-item">
      <div class="list-item-icon">${p.icon}</div>
      <div class="list-item-info">
        <div class="list-item-title">${p.title}</div>
        <div class="list-item-desc">${p.description || ''}</div>
      </div>
      <span class="list-item-badge ${p.status === 'active' ? 'badge-active' : 'badge-inactive'}">${p.badge_text || p.status}</span>
      <div class="list-item-actions">
        <button class="btn-edit" onclick="editProgram(${p.id})">Sửa</button>
        <button class="btn-delete" onclick="deleteProgram(${p.id})">Xóa</button>
      </div>
    </div>
  `).join('') || '<div style="color:var(--white-40);padding:20px;text-align:center">Chưa có chương trình nào</div>';
}

window.addProgram = function() {
  openModal('Thêm chương trình', programForm(), async () => {
    const res = await apiFetch('/api/admin/programs', { method: 'POST', body: JSON.stringify(getProgramData()) });
    if (res.ok) { toast('✅ Đã thêm!', 'success'); closeModal(); loadPrograms(); }
  });
};

window.editProgram = async function(id) {
  const res = await apiFetch('/api/admin/programs');
  const items = await res.json();
  const p = items.find(x => x.id === id);
  if (!p) return;
  openModal('Sửa chương trình', programForm(p), async () => {
    const res = await apiFetch(`/api/admin/programs/${id}`, { method: 'PUT', body: JSON.stringify(getProgramData()) });
    if (res.ok) { toast('✅ Đã cập nhật!', 'success'); closeModal(); loadPrograms(); }
  });
};

window.deleteProgram = async function(id) {
  if (!confirm('Xóa chương trình này?')) return;
  await apiFetch(`/api/admin/programs/${id}`, { method: 'DELETE' });
  toast('🗑️ Đã xóa', 'success');
  loadPrograms();
};

function programForm(p = {}) {
  return `
    <div class="field"><label>Icon (emoji)</label><input id="m-icon" value="${p.icon || '📚'}" /></div>
    <div class="field"><label>Tiêu đề</label><input id="m-title" value="${esc(p.title || '')}" /></div>
    <div class="field"><label>Mô tả</label><textarea id="m-desc" rows="3">${p.description || ''}</textarea></div>
    <div class="field"><label>Trạng thái</label>
      <select id="m-status">
        <option value="active" ${p.status === 'active' ? 'selected' : ''}>Đang hoạt động</option>
        <option value="coming_soon" ${p.status !== 'active' ? 'selected' : ''}>Sắp ra mắt</option>
      </select>
    </div>
    <div class="field"><label>Link (nếu active)</label><input id="m-link" type="url" value="${p.link_url || ''}" placeholder="https://..." /></div>
    <div class="field"><label>Text badge</label><input id="m-badge" value="${p.badge_text || 'Sắp ra mắt'}" /></div>
    <div class="field"><label>Thứ tự</label><input id="m-order" type="number" value="${p.order_index || 0}" /></div>
  `;
}

function getProgramData() {
  return {
    icon: document.getElementById('m-icon').value,
    title: document.getElementById('m-title').value,
    description: document.getElementById('m-desc').value,
    status: document.getElementById('m-status').value,
    link_url: document.getElementById('m-link').value || null,
    badge_text: document.getElementById('m-badge').value,
    order_index: parseInt(document.getElementById('m-order').value) || 0,
  };
}

// ── Messages ───────────────────────────────────────────────────
async function loadMessages() {
  const res = await apiFetch('/api/admin/messages');
  const msgs = await res.json();

  const unread = msgs.filter(m => !m.is_read).length;
  const badge = document.getElementById('unread-badge');
  if (unread > 0) {
    badge.textContent = unread;
    badge.style.display = 'inline';
  } else {
    badge.style.display = 'none';
  }

  if (currentSection !== 'messages') return;

  const list = document.getElementById('messages-list');
  if (msgs.length === 0) {
    list.innerHTML = '<div class="no-messages">📭 Chưa có tin nhắn nào</div>';
    return;
  }

  list.innerHTML = msgs.map(m => `
    <div class="message-item ${!m.is_read ? 'unread' : ''}" id="msg-${m.id}">
      <div class="message-header">
        <span class="message-name">${esc(m.name)}</span>
        ${!m.is_read ? '<span class="message-new-badge">MỚI</span>' : ''}
        <span class="message-contact">${m.email ? `✉️ ${m.email}` : ''}${m.phone ? ` · 📞 ${m.phone}` : ''}</span>
        <span class="message-date">${new Date(m.created_at).toLocaleString('vi-VN')}</span>
      </div>
      <div class="message-body">${esc(m.message)}</div>
      <div class="message-actions">
        ${!m.is_read ? `<button class="btn-edit" onclick="markRead(${m.id})">✓ Đánh dấu đã đọc</button>` : ''}
        <button class="btn-delete" onclick="deleteMessage(${m.id})">🗑️ Xóa</button>
      </div>
    </div>
  `).join('');
}

window.markRead = async function(id) {
  await apiFetch(`/api/admin/messages/${id}/read`, { method: 'PUT' });
  loadMessages();
};

window.deleteMessage = async function(id) {
  if (!confirm('Xóa tin nhắn này?')) return;
  await apiFetch(`/api/admin/messages/${id}`, { method: 'DELETE' });
  toast('🗑️ Đã xóa', 'success');
  loadMessages();
};

// ── Modal ──────────────────────────────────────────────────────
let modalCallback = null;

function openModal(title, body, onSave) {
  document.getElementById('modal-title').textContent = title;
  document.getElementById('modal-body').innerHTML = body;
  document.getElementById('modal-overlay').style.display = 'flex';
  modalCallback = onSave;
}

window.closeModal = function() {
  document.getElementById('modal-overlay').style.display = 'none';
  modalCallback = null;
};

document.getElementById('modal-save-btn').addEventListener('click', () => {
  if (modalCallback) modalCallback();
});

document.getElementById('modal-overlay').addEventListener('click', (e) => {
  if (e.target === e.currentTarget) closeModal();
});

// ── Toast ──────────────────────────────────────────────────────
function toast(message, type = 'success') {
  const container = document.getElementById('toast-container');
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.textContent = message;
  container.appendChild(el);
  setTimeout(() => el.remove(), 3500);
}

// ── Utils ──────────────────────────────────────────────────────
function esc(str) {
  return String(str || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#039;');
}

// ── Init ───────────────────────────────────────────────────────
checkAuth();
