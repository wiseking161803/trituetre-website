/* ═══════════════════════════════════════════════════════════════════════════════
   CLB CỜ VUA TRÍ TUỆ TRẺ — Interactive Royal Chess Portal JS
═══════════════════════════════════════════════════════════════════════════════ */

const ROADMAP_STAGES = [
  {
    badge: '4 – 6 tuổi · Làng Mầm Non',
    platform: 'Học viện /mam-non',
    title: 'Giai đoạn 1: Làm Quen & Khơi Gợi Tư Duy',
    desc: 'Các bé mầm non bắt đầu tiếp cận cờ vua thông qua câu chuyện cổ tích có giọng đọc, ghi nhớ tên và cách đi từng quân cờ một cách tự nhiên.',
    skills: [
      'Nhận biết bàn cờ 64 ô và cách đi – bắt quân chuẩn xác',
      'Rèn thói quen ngồi tập trung, quan sát và chờ đến lượt',
      'Thực hành 64 ô Bàn Cờ Anh Hùng cùng chú Chim Lạc tại Làng Mầm Non',
    ],
    eloLabel: 'Khởi đầu (4–6 tuổi)',
    eloPct: 18,
    schedule: 'Lớp Mầm Non Online (/mam-non) & Lớp Vỡ lòng Bến Cát (T7–CN: 15:15 – 16:30)',
    interestValue: 'Làng Mầm Non Online (4–6 tuổi)',
  },
  {
    badge: 'Từ 5 tuổi · < 500 ELO',
    platform: 'Giáo trình Cấp độ 1',
    title: 'Giai đoạn 2: Vỡ Lòng & Cấp Độ 1',
    desc: 'Xây dựng nền tảng luật cờ vua chuẩn quốc tế (nhập thành, bắt tốt qua đường, phong cấp) và các đòn chiếu hết cơ bản 1–2 nước.',
    skills: [
      'Chiếu hết bằng Hậu, Xe và các thế chiếu hết 1–2 nước cơ bản',
      'Nhận diện đòn bắt đôi, giằng quân và bảo vệ quân không bị mất không',
      'Hoàn thành giáo trình Cấp độ 1 và cọ xát thi đấu tính giờ làm quen đồng hồ',
    ],
    eloLabel: '0 → 500 ELO',
    eloPct: 34,
    schedule: 'Vỡ lòng (T7–CN: 15:15–16:30) · Cấp độ 1 (T7–CN: 17:00–18:30)',
    interestValue: 'Lớp Vỡ lòng (Từ 5 tuổi - Offline Bến Cát)',
  },
  {
    badge: '500 – 1200 ELO',
    platform: 'Vương Quốc Cờ Vua',
    title: 'Giai đoạn 3: Cấp Độ 2 & Cấp Độ 2+',
    desc: 'Học viên nắm vững nguyên tắc khai cuộc, phối hợp quân trong trung cuộc và bắt đầu giải các chuỗi thế cờ chiến thuật có hệ thống.',
    skills: [
      'Ba nguyên tắc vàng khai cuộc: Chiếm trung tâm, phát triển quân, an toàn Vua',
      'Các đòn chiến thuật phối hợp: Xiên, mở đường, thu hút, đánh lạc hướng',
      'Luyện tập thường xuyên trên Học viện Online Vương Quốc Cờ Vua & đấu giải phong trào',
    ],
    eloLabel: '500 → 1200 ELO',
    eloPct: 58,
    schedule: 'Cấp độ 2 (T7–CN: 09:00–10:30) · Cấp độ 2+ (T2–T4: 18:00–18:30)',
    interestValue: 'Lớp Cấp độ 2 & 2+ (500–1200 ELO - Offline)',
  },
  {
    badge: '1200 – 2000+ ELO',
    platform: 'Góc Kiến & Đội Tuyển',
    title: 'Giai đoạn 4: Cấp Độ 3–4 & Đội Tuyển Thi Đấu',
    desc: 'Chương trình nâng cao chuyên sâu về chiến lược, cờ tàn chuẩn mực, quản lý thời gian trên đồng hồ điện tử và chuẩn bị cho các giải Quốc gia – Quốc tế.',
    skills: [
      'Phân tích cấu trúc tốt, ô yếu, phối hợp Song Tượng và cờ tàn Xe/Tốt',
      'Luyện phản xạ Woodpecker trên Góc Kiến (gokien.trituetre.com.vn)',
      'Tham dự chuỗi giải Trẻ Quốc gia, CLB Quốc gia và giải Quốc tế ASEAN+',
    ],
    eloLabel: '1200 → 2000+ ELO',
    eloPct: 82,
    schedule: 'T3 & T5: 18:00–19:30 | T7 & CN: 07:30–09:00 (cùng lớp tập huấn KV2 TP.HCM)',
    interestValue: 'Lớp Cấp độ 3–4 / Đội tuyển (Offline)',
  },
  {
    badge: '1000 – 2600 ELO',
    platform: 'Học Trực Tuyến Tương Tác',
    title: 'Giai đoạn 5: Các Lớp Online (Sơ · Trung · Cao Cấp)',
    desc: 'Dành cho học viên ở xa hoặc muốn tăng cường chuyên môn buổi tối cùng giáo án trực quan, luyện tập trên Học viện Online và đánh giải cuối tuần.',
    skills: [
      'Sơ cấp (1000–1600 ELO): Hoàn thiện chiến thuật và sửa lỗi ván đấu thực chiến',
      'Trung cấp (1600–2200 ELO): Hệ thống khai cuộc chủ động và đánh giá thế cờ sâu',
      'Cao cấp (2200–2600 ELO): Bootcamp thứ 7 và chuyên đề trình độ kiện tướng',
    ],
    eloLabel: '1000 → 2600 ELO',
    eloPct: 96,
    schedule: 'T3, T4, T5 buổi tối (19:00–21:30) & Thứ 7 (19:00–20:30)',
    interestValue: 'Lớp Online (Sơ / Trung / Cao cấp)',
  },
];

let siteState = {
  settings: {},
  stats: [],
  schedules: [],
  achievements: [],
  gallery: [],
  programs: [],
  videos: [],
};
let activeGalItems = [];
let currentLbIndex = 0;

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/* ── Scroll Progress & Navbar ── */
function initScrollEffects() {
  const bar = document.getElementById('scroll-progress');
  const nav = document.getElementById('navbar');
  window.addEventListener('scroll', () => {
    const scrollTop = window.scrollY;
    const docH = document.documentElement.scrollHeight - window.innerHeight;
    if (bar && docH > 0) bar.style.width = `${Math.min(100, (scrollTop / docH) * 100)}%`;
    if (nav) nav.classList.toggle('scrolled', scrollTop > 24);
  }, { passive: true });
}

/* ── Mobile Drawer ── */
function initMobileNav() {
  const btn = document.getElementById('mobile-toggle');
  const drawer = document.getElementById('mobile-drawer');
  if (!btn || !drawer) return;
  btn.addEventListener('click', () => {
    const open = drawer.hidden;
    drawer.hidden = !open;
    btn.setAttribute('aria-expanded', String(open));
  });
  drawer.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      drawer.hidden = true;
      btn.setAttribute('aria-expanded', 'false');
    });
  });
}

/* ── Subtle Golden Particles in Hero ── */
function initHeroParticles() {
  const canvas = document.getElementById('hero-particles');
  if (!canvas || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const ctx = canvas.getContext('2d');
  let w = 0, h = 0;
  const dots = Array.from({ length: 34 }, () => ({
    x: Math.random(),
    y: Math.random(),
    r: 1.1 + Math.random() * 2.2,
    vy: 0.00018 + Math.random() * 0.00028,
    phase: Math.random() * Math.PI * 2,
    alpha: 0.18 + Math.random() * 0.42,
  }));

  function resize() {
    w = canvas.width = canvas.offsetWidth;
    h = canvas.height = canvas.offsetHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  let raf;
  function tick(ts) {
    ctx.clearRect(0, 0, w, h);
    const t = ts * 0.001;
    for (const d of dots) {
      d.y -= d.vy;
      if (d.y < -0.05) d.y = 1.05;
      const px = d.x * w + Math.sin(t + d.phase) * 14;
      const py = d.y * h;
      const a = d.alpha * (0.65 + 0.35 * Math.sin(t * 1.6 + d.phase));
      ctx.beginPath();
      ctx.arc(px, py, d.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(253, 230, 138, ${a.toFixed(3)})`;
      ctx.fill();
    }
    raf = requestAnimationFrame(tick);
  }
  raf = requestAnimationFrame(tick);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) cancelAnimationFrame(raf);
    else raf = requestAnimationFrame(tick);
  });
}

/* ── 3D Tilt Cards ── */
function initPortalTilt() {
  if (window.matchMedia('(pointer: coarse)').matches) return;
  document.querySelectorAll('.tilt-card').forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width;
      const y = (e.clientY - r.top) / r.height;
      const rx = (0.5 - y) * 6;
      const ry = (x - 0.5) * 6;
      card.style.transform = `perspective(1000px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-4px)`;
      card.style.setProperty('--mx', `${(x * 100).toFixed(1)}%`);
      card.style.setProperty('--my', `${(y * 100).toFixed(1)}%`);
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
}

/* ── Intersection Reveal ── */
function observeReveals() {
  const els = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) {
    els.forEach(el => el.classList.add('visible'));
    return;
  }
  const io = new IntersectionObserver((entries) => {
    entries.forEach(ent => {
      if (ent.isIntersecting) {
        ent.target.classList.add('visible');
        io.unobserve(ent.target);
      }
    });
  }, { threshold: 0.12 });
  els.forEach(el => io.observe(el));
}

/* ── Roadmap Interaction ── */
function renderRoadmapStage(idx) {
  const st = ROADMAP_STAGES[idx] || ROADMAP_STAGES[0];
  const box = document.getElementById('stage-detail-card');
  if (!box) return;
  box.innerHTML = `
    <div class="stage-detail-left">
      <div class="stage-badge-row">
        <span class="stage-pill">${esc(st.badge)}</span>
        <span class="stage-platform">${esc(st.platform)}</span>
      </div>
      <h3>${esc(st.title)}</h3>
      <p>${esc(st.desc)}</p>
      <ul class="stage-skills">
        ${st.skills.map(s => `<li>${esc(s)}</li>`).join('')}
      </ul>
    </div>
    <div class="stage-detail-right">
      <div>
        <div class="elo-meter-label">
          <span>Mục tiêu trình độ</span>
          <strong>${esc(st.eloLabel)}</strong>
        </div>
        <div class="elo-track"><div class="elo-fill" style="width:${st.eloPct}%"></div></div>
      </div>
      <div class="stage-sched-box">
        <span>LỊCH HỌC THAM KHẢO</span>
        ${esc(st.schedule)}
      </div>
      <button type="button" class="btn btn-gold btn-full" id="stage-register-btn">
        <span>Đăng ký học thử chặng này</span>
        <span aria-hidden="true">→</span>
      </button>
    </div>
  `;
  document.getElementById('stage-register-btn')?.addEventListener('click', () => {
    const sel = document.getElementById('msg-interest');
    if (sel && st.interestValue) sel.value = st.interestValue;
    document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
    setTimeout(() => document.getElementById('msg-name')?.focus(), 450);
  });
}

function initRoadmap() {
  const tabs = document.querySelectorAll('.stage-tab');
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => { t.classList.remove('active'); t.setAttribute('aria-selected', 'false'); });
      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');
      renderRoadmapStage(Number(tab.dataset.stage || 0));
    });
  });
  renderRoadmapStage(0);
}

/* ── Render Dynamic Site Content ── */
function applySettings(s) {
  if (!s) return;
  if (s.seo_title) document.title = s.seo_title;
  const metaDesc = document.getElementById('meta-description');
  if (metaDesc && s.seo_description) metaDesc.setAttribute('content', s.seo_description);

  // Announcement bar
  const annBar = document.getElementById('announcement-bar');
  const annTxt = document.getElementById('announcement-text');
  if (annBar && annTxt) {
    if (s.announcement_enabled === '1' && s.announcement_text && sessionStorage.getItem('ttt_ann_closed') !== '1') {
      annTxt.textContent = s.announcement_text;
      annBar.hidden = false;
    } else {
      annBar.hidden = true;
    }
  }
  document.getElementById('announcement-close')?.addEventListener('click', () => {
    if (annBar) annBar.hidden = true;
    sessionStorage.setItem('ttt_ann_closed', '1');
  });

  const setText = (id, val) => { const el = document.getElementById(id); if (el && val) el.textContent = val; };
  setText('hero-badge', s.hero_badge);
  setText('hero-title', s.hero_title);
  setText('hero-title-highlight', s.hero_title_highlight);
  setText('hero-subtitle', s.hero_subtitle);
  setText('hero-cta-text', s.hero_cta_text);
  setText('coach-name', s.coach_name);
  setText('coach-title', s.coach_title);
  setText('coach-bio', s.coach_bio);
  setText('contact-address', s.contact_address);
  setText('footer-text', s.footer_text);

  if (s.hero_cta_link) {
    document.getElementById('hero-cta-btn')?.setAttribute('href', s.hero_cta_link);
    document.getElementById('nav-cta')?.setAttribute('href', s.hero_cta_link);
  }
  if (s.contact_phone) {
    const cleanTel = s.contact_phone.replace(/\s+/g, '');
    const ph = document.getElementById('contact-phone-link');
    if (ph) { ph.textContent = s.contact_phone; ph.href = `tel:${cleanTel}`; }
  }
  if (s.contact_zalo) document.getElementById('contact-zalo-link')?.setAttribute('href', s.contact_zalo);
  if (s.contact_facebook) {
    document.getElementById('contact-fb-link')?.setAttribute('href', s.contact_facebook);
    document.getElementById('portal-fb-link')?.setAttribute('href', s.contact_facebook);
  }
  if (s.contact_youtube) {
    document.getElementById('contact-yt-link')?.setAttribute('href', s.contact_youtube);
    document.getElementById('portal-yt-link')?.setAttribute('href', s.contact_youtube);
    document.getElementById('yt-channel-btn')?.setAttribute('href', s.contact_youtube);
  }
  if (s.contact_email) {
    const et = document.getElementById('email-tile');
    const el = document.getElementById('contact-email-link');
    if (et && el) {
      el.textContent = s.contact_email;
      el.href = `mailto:${s.contact_email}`;
      et.hidden = false;
    }
  }
}

function renderStats(stats) {
  const grid = document.getElementById('hero-stats-grid');
  if (!grid) return;
  grid.innerHTML = (stats || []).slice(0, 4).map(st => `
    <div class="stat-tile">
      <div class="stat-tile-top">
        <span class="stat-tile-val">${esc(st.value)}</span>
        <span class="stat-tile-icon">${esc(st.icon || '♟️')}</span>
      </div>
      <div class="stat-tile-lbl">${esc(st.label)}</div>
    </div>
  `).join('');
}

function renderSchedules(group = 'offline') {
  const grid = document.getElementById('schedule-grid');
  if (!grid) return;
  const items = (siteState.schedules || []).filter(s => s.group_type === group);
  const offlineExtraCard = group === 'offline' ? `
    <div class="sched-card">
      <span class="sched-elo">Trường học &amp; Đội tuyển</span>
      <h4>Trường Liên Kết &amp; Tuyển KV2 TP.HCM</h4>
      <div class="sched-time">🕒 TH Trần Quốc Tuấn (T3 &amp; T5) · Tuyển KV2 (Tối T6)</div>
      <div class="sched-note">Chương trình ngoại khóa cờ vua học đường và tập huấn lực lượng VĐV tuyển KV2 (Bình Dương cũ) của TP.HCM.</div>
    </div>` : '';
  const extraCard = group === 'special' ? `
    <div class="sched-card">
      <span class="sched-elo">Trường học &amp; Đội tuyển</span>
      <h4>Lớp Liên Kết &amp; Tuyển KV2 TP.HCM</h4>
      <div class="sched-time">🕒 TH Trần Quốc Tuấn (T3 &amp; T5) · Tuyển KV2 (Tối T6)</div>
      <div class="sched-note">CLB triển khai giảng dạy cờ vua học đường và tập huấn lực lượng VĐV tuyển KV2 (Bình Dương cũ) của TP.HCM.</div>
    </div>` : '';

  grid.innerHTML = items.map(sc => `
    <div class="sched-card">
      <span class="sched-elo">${esc(sc.elo_range || 'Mọi trình độ')}</span>
      <h4>${esc(sc.level_name)}</h4>
      <div class="sched-time">🕒 ${esc(sc.schedule_text)}</div>
      <div class="sched-note">${esc(sc.note)}</div>
    </div>
  `).join('') + offlineExtraCard + extraCard;
}

function initScheduleTabs() {
  const btns = document.querySelectorAll('[data-sched-group]');
  btns.forEach(btn => {
    btn.addEventListener('click', () => {
      btns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderSchedules(btn.dataset.schedGroup);
    });
  });
}

function renderAchievements(year = 'all') {
  const grid = document.getElementById('achievements-grid');
  if (!grid) return;
  const items = (siteState.achievements || []).filter(a => year === 'all' || String(a.year) === String(year));
  const catLabel = { international: 'Quốc tế', national: 'Quốc gia', milestone: 'Cột mốc', chess: 'Giải đấu' };

  grid.innerHTML = items.map(a => `
    <article class="ach-card">
      ${a.image_url ? `<div class="ach-thumb"><img src="${esc(a.image_url)}" alt="${esc(a.title)}" loading="lazy" /></div>` : ''}
      <div class="ach-body">
        <div class="ach-meta">
          <span class="ach-year">${esc(a.year)}</span>
          <span class="ach-cat">${esc(catLabel[a.category] || 'Thành tích')}</span>
        </div>
        <h4>${esc(a.title)}</h4>
        <p>${esc(a.description || '')}</p>
      </div>
    </article>
  `).join('');
}

function initAchievementFilters() {
  const container = document.getElementById('ach-filters');
  if (!container) return;
  container.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-ach-year]');
    if (!btn) return;
    container.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
    btn.classList.add('active');
    renderAchievements(btn.dataset.achYear);
  });
}

/* ── YouTube Feed & Cinema Modal ── */
function renderVideos(cat = 'Tất cả') {
  const grid = document.getElementById('videos-grid');
  if (!grid) return;
  const filtered = (siteState.videos || []).filter(v => cat === 'Tất cả' || v.category === cat).slice(0, 9);
  grid.innerHTML = filtered.map(v => `
    <button type="button" class="video-card" data-video-id="${esc(v.videoId)}" data-video-title="${esc(v.title)}">
      <div class="video-thumb-wrap">
        <img src="${esc(v.thumbnail)}" alt="${esc(v.title)}" loading="lazy" />
        <span class="video-play-btn" aria-hidden="true">▶</span>
      </div>
      <div class="video-info">
        <div class="video-meta-row">
          <span class="video-cat-pill">${esc(v.category)}</span>
          <span class="video-date">${esc(v.published)}</span>
        </div>
        <div class="video-title">${esc(v.title)}</div>
      </div>
    </button>
  `).join('');
}

function initYouTubeSection(yt) {
  siteState.videos = yt.videos || [];
  const filtersEl = document.getElementById('yt-filters');
  if (filtersEl && Array.isArray(yt.categories)) {
    filtersEl.innerHTML = yt.categories.map((cat, idx) => `
      <button type="button" class="filter-chip ${idx === 0 ? 'active' : ''}" data-yt-cat="${esc(cat)}">${esc(cat)}</button>
    `).join('');
    filtersEl.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-yt-cat]');
      if (!btn) return;
      filtersEl.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
      btn.classList.add('active');
      renderVideos(btn.dataset.ytCat);
    });
  }
  renderVideos('Tất cả');

  const modal = document.getElementById('video-modal');
  const iframe = document.getElementById('video-modal-iframe');
  const titleEl = document.getElementById('video-modal-title');
  const closeBtn = document.getElementById('video-modal-close');

  const closeModal = () => {
    if (!modal || !iframe) return;
    modal.hidden = true;
    iframe.src = '';
  };

  document.getElementById('videos-grid')?.addEventListener('click', (e) => {
    const card = e.target.closest('[data-video-id]');
    if (!card || !modal || !iframe) return;
    const vid = card.dataset.videoId;
    titleEl.textContent = card.dataset.videoTitle || 'Video CLB Cờ Vua Trí Tuệ Trẻ';
    iframe.src = `https://www.youtube.com/embed/${encodeURIComponent(vid)}?autoplay=1&rel=0`;
    modal.hidden = false;
  });

  closeBtn?.addEventListener('click', closeModal);
  modal?.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && modal && !modal.hidden) closeModal(); });
}

/* ── Gallery & Lightbox ── */
function renderGallery(cat = 'all') {
  const grid = document.getElementById('gallery-grid');
  if (!grid) return;
  activeGalItems = (siteState.gallery || []).filter(g => cat === 'all' || g.category === cat);
  grid.innerHTML = activeGalItems.map((g, idx) => `
    <button type="button" class="gallery-tile" data-gal-idx="${idx}" aria-label="Phóng to: ${esc(g.caption)}">
      <img src="${esc(g.image_url)}" alt="${esc(g.caption)}" loading="lazy" />
      <div class="gallery-caption">${esc(g.caption)}</div>
    </button>
  `).join('');
}

function initGalleryAndLightbox() {
  const filtersEl = document.getElementById('gallery-filters');
  filtersEl?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-gal-cat]');
    if (!btn) return;
    filtersEl.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
    btn.classList.add('active');
    renderGallery(btn.dataset.galCat);
  });

  const lb = document.getElementById('lightbox-modal');
  const lbImg = document.getElementById('lb-img');
  const lbCap = document.getElementById('lb-caption-text');
  const lbCount = document.getElementById('lb-counter');

  function showSlide(idx) {
    if (!activeGalItems.length) return;
    currentLbIndex = (idx + activeGalItems.length) % activeGalItems.length;
    const item = activeGalItems[currentLbIndex];
    lbImg.src = item.image_url;
    lbImg.alt = item.caption || '';
    lbCap.textContent = item.caption || '';
    lbCount.textContent = `${currentLbIndex + 1} / ${activeGalItems.length}`;
  }

  document.getElementById('gallery-grid')?.addEventListener('click', (e) => {
    const tile = e.target.closest('[data-gal-idx]');
    if (!tile || !lb) return;
    showSlide(Number(tile.dataset.galIdx || 0));
    lb.hidden = false;
  });

  document.getElementById('lb-prev')?.addEventListener('click', () => showSlide(currentLbIndex - 1));
  document.getElementById('lb-next')?.addEventListener('click', () => showSlide(currentLbIndex + 1));
  document.getElementById('lb-close')?.addEventListener('click', () => { lb.hidden = true; });
  lb?.addEventListener('click', (e) => { if (e.target === lb) lb.hidden = true; });

  document.addEventListener('keydown', (e) => {
    if (!lb || lb.hidden) return;
    if (e.key === 'Escape') lb.hidden = true;
    if (e.key === 'ArrowLeft') showSlide(currentLbIndex - 1);
    if (e.key === 'ArrowRight') showSlide(currentLbIndex + 1);
  });
}

/* ── Expanded Ecosystem Cards ── */
function renderEcosystem(programs) {
  const grid = document.getElementById('ecosystem-grid');
  if (!grid) return;
  grid.innerHTML = (programs || []).map(p => {
    const isActive = p.status === 'active';
    return `
      <article class="eco-card">
        <div class="eco-top">
          <div class="eco-icon">${esc(p.icon || '📚')}</div>
          <span class="eco-badge ${isActive ? 'active' : 'soon'}">${esc(p.badge_text || (isActive ? 'Đang hoạt động' : 'Đang phát triển'))}</span>
        </div>
        <h3>${esc(p.title)}</h3>
        <p>${esc(p.description || '')}</p>
        ${p.link_url ? `<a href="${esc(p.link_url)}" class="eco-link">Đăng ký tham gia →</a>` : ''}
      </article>
    `;
  }).join('');
}

/* ── Contact Form Submission ── */
function initContactForm() {
  const form = document.getElementById('contact-form');
  const feedback = document.getElementById('form-feedback');
  const btn = document.getElementById('contact-submit');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    feedback.className = 'form-feedback';
    feedback.textContent = '';
    btn.disabled = true;
    const orig = btn.innerHTML;
    btn.textContent = 'Đang gửi thông tin...';

    try {
      const res = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: document.getElementById('msg-name').value.trim(),
          phone: document.getElementById('msg-phone').value.trim(),
          email: document.getElementById('msg-email').value.trim(),
          program_interest: document.getElementById('msg-interest').value,
          message: document.getElementById('msg-body').value.trim(),
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        feedback.className = 'form-feedback ok';
        feedback.textContent = '✓ Đã gửi đăng ký thành công! CLB sẽ liên hệ qua SĐT/Zalo trong thời gian sớm nhất.';
        form.reset();
      } else {
        throw new Error(data.error || 'Gửi thông tin chưa thành công');
      }
    } catch (err) {
      feedback.className = 'form-feedback err';
      feedback.textContent = `✕ ${err.message || 'Lỗi kết nối máy chủ, vui lòng gọi trực tiếp 0382 917 357.'}`;
    } finally {
      btn.disabled = false;
      btn.innerHTML = orig;
    }
  });
}

/* ── Boot ── */
async function boot() {
  initScrollEffects();
  initMobileNav();
  initHeroParticles();
  initPortalTilt();
  initRoadmap();
  initScheduleTabs();
  initAchievementFilters();
  initGalleryAndLightbox();
  initContactForm();
  observeReveals();

  try {
    const [contentRes, ytRes] = await Promise.all([
      fetch('/api/content'),
      fetch('/api/youtube'),
    ]);

    if (contentRes.ok) {
      const content = await contentRes.json();
      siteState = { ...siteState, ...content };
      applySettings(content.settings);
      renderStats(content.stats);
      renderSchedules('offline');
      renderAchievements('all');
      renderGallery('all');
      renderEcosystem(content.programs);
    }

    if (ytRes.ok) {
      const yt = await ytRes.json();
      initYouTubeSection(yt);
    }
  } catch (err) {
    console.error('Failed to hydrate page data:', err);
  }
}

document.addEventListener('DOMContentLoaded', boot);
