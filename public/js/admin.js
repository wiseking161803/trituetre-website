let token = localStorage.getItem('admin_token') || '';
let modalSubmitHandler = null;
let cache = { schedules: [], achievements: [], stats: [], programs: [], gallery: [], messages: [] };

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function showToast(msg) {
  const c = document.getElementById('toast-container');
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = msg;
  c.appendChild(el);
  setTimeout(() => el.remove(), 3200);
}

function apiFetch(url, options = {}) {
  const isForm = options.body instanceof FormData;
  return fetch(url, {
    ...options,
    headers: {
      ...(isForm ? {} : { 'Content-Type': 'application/json' }),
      'Authorization': `Bearer ${token}`,
      ...(options.headers || {}),
    },
  });
}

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
  loadSettings();
  loadMessages();
  loadSchedules();
  loadAchievements();
  loadGallery();
  loadStats();
  loadPrograms();
}

document.getElementById('login-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const btn = document.getElementById('login-btn');
  const err = document.getElementById('login-error');
  btn.disabled = true;
  btn.textContent = 'Đang đăng nhập...';
  err.textContent = '';

  try {
    const res = await fetch('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: document.getElementById('login-username').value.trim(),
        password: document.getElementById('login-password').value,
      }),
    });
    const data = await res.json();
    if (res.ok && data.token) {
      token = data.token;
      localStorage.setItem('admin_token', token);
      showDashboard();
    } else {
      err.textContent = data.error || 'Sai tên đăng nhập hoặc mật khẩu';
    }
  } catch {
    err.textContent = 'Lỗi kết nối máy chủ';
  } finally {
    btn.disabled = false;
    btn.textContent = 'Đăng nhập';
  }
});

document.getElementById('logout-btn').addEventListener('click', async () => {
  await apiFetch('/api/admin/logout', { method: 'POST' }).catch(() => {});
  token = '';
  localStorage.removeItem('admin_token');
  showLogin();
});

document.querySelectorAll('.nav-item').forEach(btn => {
  btn.addEventListener('click', () => {
    const sec = btn.dataset.section;
    document.querySelectorAll('.nav-item').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    document.querySelectorAll('.admin-section').forEach(s => s.classList.remove('active'));
    document.getElementById(`section-${sec}`)?.classList.add('active');
    document.getElementById('page-title').textContent = btn.textContent.replace(/\d+$/, '').trim();
    document.getElementById('sidebar').classList.remove('open');
  });
});

document.getElementById('mobile-menu-btn').addEventListener('click', () => {
  document.getElementById('sidebar').classList.toggle('open');
});

/* ── Settings ── */
async function loadSettings() {
  const res = await apiFetch('/api/admin/settings');
  if (!res.ok) return;
  const data = await res.json();
  for (const [k, v] of Object.entries(data)) {
    const el = document.getElementById(k);
    if (el) el.value = v ?? '';
  }
}

async function saveSettings(keys) {
  const payload = {};
  keys.forEach(k => {
    const el = document.getElementById(k);
    if (el) payload[k] = el.value;
  });
  const res = await apiFetch('/api/admin/settings', { method: 'PUT', body: JSON.stringify(payload) });
  if (res.ok) showToast('✓ Đã lưu cấu hình');
  else showToast('✕ Lưu thất bại');
}

async function refreshYouTube() {
  const res = await apiFetch('/api/admin/youtube/refresh', { method: 'POST' });
  const data = await res.json();
  if (res.ok) showToast(`✓ Đã đồng bộ ${data.count} video (${data.source})`);
  else showToast('✕ Không thể làm mới cache YouTube');
}

/* ── Messages ── */
async function loadMessages() {
  const res = await apiFetch('/api/admin/messages');
  if (!res.ok) return;
  cache.messages = await res.json();
  const unread = cache.messages.filter(m => !m.is_read).length;
  const badge = document.getElementById('unread-badge');
  badge.textContent = unread;
  badge.style.display = unread > 0 ? 'inline-block' : 'none';

  const list = document.getElementById('messages-list');
  if (!cache.messages.length) {
    list.innerHTML = '<p style="color:#667085;">Chưa có tin nhắn đăng ký nào.</p>';
    return;
  }
  list.innerHTML = cache.messages.map(m => `
    <div class="msg-card ${m.is_read ? '' : 'unread'}">
      <div class="msg-top">
        <strong>${esc(m.name)}</strong>
        <span class="msg-meta">${esc(m.created_at || '')}</span>
      </div>
      ${m.program_interest ? `<div class="msg-interest">${esc(m.program_interest)}</div>` : ''}
      <div class="msg-meta" style="margin-bottom:8px;">📞 ${esc(m.phone || '—')} · ✉️ ${esc(m.email || '—')}</div>
      <p style="margin-bottom:10px;">${esc(m.message)}</p>
      <div class="item-actions">
        ${m.is_read ? '' : `<button type="button" class="btn-secondary" onclick="markRead(${m.id})">✓ Đánh dấu đã đọc</button>`}
        <button type="button" class="btn-danger" onclick="deleteMessage(${m.id})">Xóa</button>
      </div>
    </div>
  `).join('');
}

async function markRead(id) {
  await apiFetch(`/api/admin/messages/${id}/read`, { method: 'PUT' });
  loadMessages();
}
async function deleteMessage(id) {
  if (!confirm('Xóa tin nhắn này?')) return;
  await apiFetch(`/api/admin/messages/${id}`, { method: 'DELETE' });
  loadMessages();
}

/* ── Modal Helpers ── */
function openModal(title, bodyHtml, onSave) {
  document.getElementById('modal-title').textContent = title;
  document.getElementById('modal-body').innerHTML = bodyHtml;
  modalSubmitHandler = onSave;
  document.getElementById('modal-overlay').style.display = 'flex';
}
function closeModal() {
  document.getElementById('modal-overlay').style.display = 'none';
  modalSubmitHandler = null;
}
document.getElementById('modal-save-btn').addEventListener('click', async () => {
  if (modalSubmitHandler) await modalSubmitHandler();
});

/* ── Schedules ── */
async function loadSchedules() {
  const res = await apiFetch('/api/admin/schedules');
  if (!res.ok) return;
  cache.schedules = await res.json();
  const labels = { offline: 'Offline Bến Cát', online: 'Online', special: 'AI & Mở rộng' };
  document.getElementById('schedules-list').innerHTML = cache.schedules.map(s => `
    <div class="item-row">
      <div class="item-main">
        <div class="item-title">[${esc(labels[s.group_type] || s.group_type)}] ${esc(s.level_name)} — ${esc(s.elo_range)}</div>
        <div class="item-sub">🕒 ${esc(s.schedule_text)} · ${esc(s.note)}</div>
      </div>
      <div class="item-actions">
        <button type="button" class="btn-secondary" onclick="openScheduleModal(${s.id})">Sửa</button>
        <button type="button" class="btn-danger" onclick="deleteSchedule(${s.id})">Xóa</button>
      </div>
    </div>
  `).join('');
}

function openScheduleModal(id = null) {
  const s = cache.schedules.find(x => x.id === id) || { group_type: 'offline', level_name: '', elo_range: '', schedule_text: '', note: '', order_index: cache.schedules.length };
  openModal(id ? 'Sửa lịch lớp học' : 'Thêm lớp học mới', `
    <div class="field"><label>Nhóm lớp</label>
      <select id="m-gt">
        <option value="offline" ${s.group_type==='offline'?'selected':''}>Offline Bến Cát</option>
        <option value="online" ${s.group_type==='online'?'selected':''}>Online</option>
        <option value="special" ${s.group_type==='special'?'selected':''}>Lớp AI & Mở rộng</option>
      </select>
    </div>
    <div class="field"><label>Tên lớp</label><input id="m-lvl" value="${esc(s.level_name)}"></div>
    <div class="field"><label>Trình độ / ELO</label><input id="m-elo" value="${esc(s.elo_range)}"></div>
    <div class="field"><label>Lịch học</label><input id="m-time" value="${esc(s.schedule_text)}"></div>
    <div class="field"><label>Ghi chú</label><textarea id="m-note" rows="2">${esc(s.note)}</textarea></div>
    <div class="field"><label>Thứ tự</label><input type="number" id="m-ord" value="${s.order_index || 0}"></div>
  `, async () => {
    const payload = {
      group_type: document.getElementById('m-gt').value,
      level_name: document.getElementById('m-lvl').value,
      elo_range: document.getElementById('m-elo').value,
      schedule_text: document.getElementById('m-time').value,
      note: document.getElementById('m-note').value,
      order_index: Number(document.getElementById('m-ord').value || 0),
    };
    const url = id ? `/api/admin/schedules/${id}` : '/api/admin/schedules';
    await apiFetch(url, { method: id ? 'PUT' : 'POST', body: JSON.stringify(payload) });
    closeModal(); loadSchedules(); showToast('✓ Đã lưu lịch học');
  });
}
async function deleteSchedule(id) {
  if (!confirm('Xóa lịch lớp này?')) return;
  await apiFetch(`/api/admin/schedules/${id}`, { method: 'DELETE' });
  loadSchedules();
}

/* ── Achievements ── */
async function loadAchievements() {
  const res = await apiFetch('/api/admin/achievements');
  if (!res.ok) return;
  cache.achievements = await res.json();
  document.getElementById('achievements-list').innerHTML = cache.achievements.map(a => `
    <div class="item-row">
      <div class="item-main">
        <div class="item-title">[${esc(a.year)}] ${esc(a.title)}</div>
        <div class="item-sub">${esc(a.description || '')}</div>
      </div>
      <div class="item-actions">
        <button type="button" class="btn-secondary" onclick="openAchievementModal(${a.id})">Sửa</button>
        <button type="button" class="btn-danger" onclick="deleteAchievement(${a.id})">Xóa</button>
      </div>
    </div>
  `).join('');
}

function openAchievementModal(id = null) {
  const a = cache.achievements.find(x => x.id === id) || { year: 2026, title: '', description: '', image_url: '', category: 'national', order_index: cache.achievements.length };
  openModal(id ? 'Sửa thành tích' : 'Thêm thành tích mới', `
    <div class="field"><label>Năm</label><input type="number" id="m-yr" value="${a.year || 2026}"></div>
    <div class="field"><label>Nhóm</label>
      <select id="m-cat">
        <option value="international" ${a.category==='international'?'selected':''}>Quốc tế</option>
        <option value="national" ${a.category==='national'?'selected':''}>Quốc gia</option>
        <option value="milestone" ${a.category==='milestone'?'selected':''}>Cột mốc</option>
      </select>
    </div>
    <div class="field"><label>Tiêu đề</label><input id="m-ttl" value="${esc(a.title)}"></div>
    <div class="field"><label>Mô tả</label><textarea id="m-desc" rows="3">${esc(a.description || '')}</textarea></div>
    <div class="field"><label>URL ảnh (tùy chọn)</label><input id="m-img" value="${esc(a.image_url || '')}"></div>
    <div class="field"><label>Thứ tự</label><input type="number" id="m-ord" value="${a.order_index || 0}"></div>
  `, async () => {
    const payload = {
      year: Number(document.getElementById('m-yr').value),
      category: document.getElementById('m-cat').value,
      title: document.getElementById('m-ttl').value,
      description: document.getElementById('m-desc').value,
      image_url: document.getElementById('m-img').value.trim() || null,
      order_index: Number(document.getElementById('m-ord').value || 0),
    };
    const url = id ? `/api/admin/achievements/${id}` : '/api/admin/achievements';
    await apiFetch(url, { method: id ? 'PUT' : 'POST', body: JSON.stringify(payload) });
    closeModal(); loadAchievements(); showToast('✓ Đã lưu thành tích');
  });
}
async function deleteAchievement(id) {
  if (!confirm('Xóa thành tích này?')) return;
  await apiFetch(`/api/admin/achievements/${id}`, { method: 'DELETE' });
  loadAchievements();
}

/* ── Gallery ── */
async function loadGallery() {
  const res = await apiFetch('/api/admin/gallery');
  if (!res.ok) return;
  cache.gallery = await res.json();
  document.getElementById('gallery-list').innerHTML = cache.gallery.map(g => `
    <div class="gal-admin-card">
      <img src="${esc(g.image_url)}" alt="${esc(g.caption)}" />
      <div class="gal-admin-body">
        <span style="font-size:0.74rem;font-weight:700;color:#b87a14;">${esc(g.category)}</span>
        <div class="gal-admin-cap">${esc(g.caption || '')}</div>
        <div class="item-actions">
          <button type="button" class="btn-secondary" onclick="editGallery(${g.id})">Sửa</button>
          <button type="button" class="btn-danger" onclick="deleteGallery(${g.id})">Xóa</button>
        </div>
      </div>
    </div>
  `).join('');
}

document.getElementById('gallery-upload').addEventListener('change', async (e) => {
  const files = Array.from(e.target.files || []);
  const cat = document.getElementById('gal-upload-cat').value;
  const cap = document.getElementById('gal-upload-cap').value.trim();
  for (const f of files) {
    const fd = new FormData();
    fd.append('image', f);
    fd.append('category', cat);
    fd.append('caption', cap || f.name.replace(/\.[^.]+$/, ''));
    fd.append('order_index', String(cache.gallery.length));
    await apiFetch('/api/admin/gallery/upload', { method: 'POST', body: fd });
  }
  e.target.value = '';
  loadGallery();
  showToast(`✓ Đã tải lên ${files.length} ảnh`);
});

function editGallery(id) {
  const g = cache.gallery.find(x => x.id === id);
  if (!g) return;
  openModal('Chỉnh sửa chú thích ảnh', `
    <div class="field"><label>Nhóm ảnh</label>
      <select id="m-gcat">
        <option value="tournaments" ${g.category==='tournaments'?'selected':''}>Giải đấu</option>
        <option value="classes" ${g.category==='classes'?'selected':''}>Lớp học Bến Cát</option>
        <option value="school_team" ${g.category==='school_team'?'selected':''}>Trường liên kết & Đội tuyển</option>
        <option value="community" ${g.category==='community'?'selected':''}>Hoạt động CLB</option>
      </select>
    </div>
    <div class="field"><label>Chú thích</label><textarea id="m-gcap" rows="3">${esc(g.caption || '')}</textarea></div>
    <div class="field"><label>Thứ tự</label><input type="number" id="m-gord" value="${g.order_index || 0}"></div>
  `, async () => {
    await apiFetch(`/api/admin/gallery/${id}`, {
      method: 'PUT',
      body: JSON.stringify({
        category: document.getElementById('m-gcat').value,
        caption: document.getElementById('m-gcap').value,
        order_index: Number(document.getElementById('m-gord').value || 0),
      }),
    });
    closeModal(); loadGallery(); showToast('✓ Đã cập nhật ảnh');
  });
}
async function deleteGallery(id) {
  if (!confirm('Xóa ảnh này khỏi thư viện?')) return;
  await apiFetch(`/api/admin/gallery/${id}`, { method: 'DELETE' });
  loadGallery();
}

/* ── Stats ── */
async function loadStats() {
  const res = await apiFetch('/api/admin/stats');
  if (!res.ok) return;
  cache.stats = await res.json();
  document.getElementById('stats-list').innerHTML = cache.stats.map(s => `
    <div class="item-row">
      <div class="item-main">
        <div class="item-title">${esc(s.icon)} ${esc(s.value)} — ${esc(s.label)}</div>
      </div>
      <div class="item-actions">
        <button type="button" class="btn-secondary" onclick="openStatModal(${s.id})">Sửa</button>
        <button type="button" class="btn-danger" onclick="deleteStat(${s.id})">Xóa</button>
      </div>
    </div>
  `).join('');
}

function openStatModal(id = null) {
  const s = cache.stats.find(x => x.id === id) || { value: '', label: '', icon: '🏆', order_index: cache.stats.length };
  openModal(id ? 'Sửa số liệu' : 'Thêm số liệu', `
    <div class="field"><label>Icon</label><input id="m-sico" value="${esc(s.icon)}"></div>
    <div class="field"><label>Giá trị nổi bật</label><input id="m-sval" value="${esc(s.value)}"></div>
    <div class="field"><label>Nhãn mô tả</label><input id="m-slbl" value="${esc(s.label)}"></div>
    <div class="field"><label>Thứ tự</label><input type="number" id="m-sord" value="${s.order_index || 0}"></div>
  `, async () => {
    const payload = {
      icon: document.getElementById('m-sico').value,
      value: document.getElementById('m-sval').value,
      label: document.getElementById('m-slbl').value,
      order_index: Number(document.getElementById('m-sord').value || 0),
    };
    const url = id ? `/api/admin/stats/${id}` : '/api/admin/stats';
    await apiFetch(url, { method: id ? 'PUT' : 'POST', body: JSON.stringify(payload) });
    closeModal(); loadStats(); showToast('✓ Đã lưu số liệu');
  });
}
async function deleteStat(id) {
  if (!confirm('Xóa số liệu này?')) return;
  await apiFetch(`/api/admin/stats/${id}`, { method: 'DELETE' });
  loadStats();
}

/* ── Programs ── */
async function loadPrograms() {
  const res = await apiFetch('/api/admin/programs');
  if (!res.ok) return;
  cache.programs = await res.json();
  document.getElementById('programs-list').innerHTML = cache.programs.map(p => `
    <div class="item-row">
      <div class="item-main">
        <div class="item-title">${esc(p.icon)} ${esc(p.title)} (${esc(p.badge_text)})</div>
        <div class="item-sub">${esc(p.description || '')}</div>
      </div>
      <div class="item-actions">
        <button type="button" class="btn-secondary" onclick="openProgramModal(${p.id})">Sửa</button>
        <button type="button" class="btn-danger" onclick="deleteProgram(${p.id})">Xóa</button>
      </div>
    </div>
  `).join('');
}

function openProgramModal(id = null) {
  const p = cache.programs.find(x => x.id === id) || { icon: '📚', title: '', description: '', status: 'coming_soon', badge_text: 'Đang phát triển', link_url: '', order_index: cache.programs.length };
  openModal(id ? 'Sửa chương trình' : 'Thêm chương trình', `
    <div class="field"><label>Icon</label><input id="m-pico" value="${esc(p.icon)}"></div>
    <div class="field"><label>Tên chương trình</label><input id="m-pttl" value="${esc(p.title)}"></div>
    <div class="field"><label>Trạng thái</label>
      <select id="m-pst">
        <option value="active" ${p.status==='active'?'selected':''}>Đang hoạt động</option>
        <option value="coming_soon" ${p.status==='coming_soon'?'selected':''}>Đang phát triển</option>
      </select>
    </div>
    <div class="field"><label>Nhãn hiển thị</label><input id="m-pbdg" value="${esc(p.badge_text || '')}"></div>
    <div class="field"><label>Mô tả</label><textarea id="m-pdesc" rows="3">${esc(p.description || '')}</textarea></div>
    <div class="field"><label>Link (tùy chọn)</label><input id="m-plnk" value="${esc(p.link_url || '')}"></div>
    <div class="field"><label>Thứ tự</label><input type="number" id="m-pord" value="${p.order_index || 0}"></div>
  `, async () => {
    const payload = {
      icon: document.getElementById('m-pico').value,
      title: document.getElementById('m-pttl').value,
      status: document.getElementById('m-pst').value,
      badge_text: document.getElementById('m-pbdg').value,
      description: document.getElementById('m-pdesc').value,
      link_url: document.getElementById('m-plnk').value.trim() || null,
      order_index: Number(document.getElementById('m-pord').value || 0),
    };
    const url = id ? `/api/admin/programs/${id}` : '/api/admin/programs';
    await apiFetch(url, { method: id ? 'PUT' : 'POST', body: JSON.stringify(payload) });
    closeModal(); loadPrograms(); showToast('✓ Đã lưu chương trình');
  });
}
async function deleteProgram(id) {
  if (!confirm('Xóa chương trình này?')) return;
  await apiFetch(`/api/admin/programs/${id}`, { method: 'DELETE' });
  loadPrograms();
}

document.addEventListener('DOMContentLoaded', checkAuth);
