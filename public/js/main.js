/* ═══════════════════════════════════════════════════════════════
   Main JS — CLB Trí Tuệ Trẻ Landing Page
════════════════════════════════════════════════════════════════ */

(async () => {
  // ── Load all content from API ──────────────────────────────────
  let data = { settings: {}, stats: [], activities: [], achievements: [], gallery: [], programs: [] };
  try {
    const res = await fetch('/api/content');
    data = await res.json();
  } catch (e) {
    console.warn('Could not load content from API');
  }

  const s = data.settings;

  // ── Update SEO / head ──────────────────────────────────────────
  if (s.seo_title) document.getElementById('page-title').textContent = s.seo_title;
  if (s.seo_description) document.getElementById('page-desc').setAttribute('content', s.seo_description);

  // ── Hero ───────────────────────────────────────────────────────
  if (s.hero_title) {
    document.getElementById('hero-title').innerHTML = s.hero_title.replace(' - ', '<br/><span class="gradient-text">') + '</span>';
  }
  if (s.hero_subtitle) document.getElementById('hero-subtitle').textContent = s.hero_subtitle;
  if (s.hero_cta_text) document.getElementById('hero-cta').querySelector('span').textContent = s.hero_cta_text;
  if (s.hero_cta_link) document.getElementById('hero-cta').href = s.hero_cta_link;

  // ── Animated chess board ───────────────────────────────────────
  buildChessGrid('chess-grid', true);
  buildChessGrid('about-chess-grid', false);

  // ── Stats bar ─────────────────────────────────────────────────
  const statsEl = document.getElementById('stats-container');
  if (data.stats.length > 0) {
    statsEl.innerHTML = data.stats.map(st => `
      <div class="stat-item reveal">
        <div class="stat-icon">${st.icon || '🏆'}</div>
        <div class="stat-value count-up" data-target="${st.value.replace(/\D/g, '') || '0'}" data-suffix="${st.value.replace(/[\d]/g, '')}">${st.value}</div>
        <div class="stat-label">${st.label}</div>
      </div>
    `).join('');
  }

  // ── About ──────────────────────────────────────────────────────
  if (s.about_title) document.getElementById('about-title').textContent = s.about_title;
  if (s.about_content) document.getElementById('about-content').textContent = s.about_content;

  // ── Activities ─────────────────────────────────────────────────
  const actsEl = document.getElementById('activities-grid');
  if (data.activities.length > 0) {
    actsEl.innerHTML = data.activities.map(act => `
      <div class="activity-card ${!act.is_active ? 'inactive' : ''} reveal">
        <div class="activity-icon-wrap">${act.icon}</div>
        <div class="activity-title">${act.title}</div>
        <div class="activity-desc">${act.description || ''}</div>
        <span class="activity-badge ${!act.is_active ? 'coming' : ''}">${act.is_active ? 'Đang hoạt động' : 'Sắp ra mắt'}</span>
      </div>
    `).join('');
  }

  // ── Achievements ───────────────────────────────────────────────
  const achEl = document.getElementById('achievements-timeline');
  if (data.achievements.length > 0) {
    achEl.innerHTML = data.achievements.map((ach, i) => {
      const isEven = i % 2 === 1;
      return `
        <div class="achievement-item reveal">
          ${isEven ? '<div class="achievement-spacer"></div>' : ''}
          <div class="achievement-content">
            <div class="achievement-year-badge">${ach.year || '2024'}</div>
            <div class="achievement-title">${ach.title}</div>
            <div class="achievement-desc">${ach.description || ''}</div>
            <span class="achievement-cat">${categoryLabel(ach.category)}</span>
          </div>
          ${!isEven ? '<div class="achievement-spacer"></div>' : ''}
        </div>
      `;
    }).join('');
  }

  // ── Gallery ────────────────────────────────────────────────────
  const galEl = document.getElementById('gallery-grid');
  if (data.gallery.length > 0) {
    galEl.innerHTML = data.gallery.map(img => `
      <div class="gallery-item reveal" data-src="${img.image_url}" data-caption="${img.caption || ''}">
        <img src="${img.image_url}" alt="${img.caption || 'Gallery'}" loading="lazy" />
        <div class="gallery-overlay">
          <span class="gallery-caption">${img.caption || ''}</span>
        </div>
      </div>
    `).join('');
  } else {
    // Placeholder gallery
    galEl.innerHTML = Array(6).fill(0).map((_, i) => `
      <div class="gallery-placeholder reveal">
        <span>${['♟', '♜', '♝', '♛', '♞', '♔'][i]}</span>
        <small style="font-size:12px;color:rgba(255,255,255,0.3)">Ảnh sắp có</small>
      </div>
    `).join('');
  }

  // Gallery lightbox
  document.getElementById('gallery-grid').addEventListener('click', (e) => {
    const item = e.target.closest('.gallery-item');
    if (!item) return;
    openLightbox(item.dataset.src, item.dataset.caption);
  });
  document.getElementById('lightbox-close').addEventListener('click', closeLightbox);
  document.getElementById('lightbox').addEventListener('click', (e) => {
    if (e.target === e.currentTarget) closeLightbox();
  });

  // ── Programs ───────────────────────────────────────────────────
  const progEl = document.getElementById('programs-grid');
  if (data.programs.length > 0) {
    progEl.innerHTML = data.programs.map(prog => `
      <div class="program-card ${prog.status === 'active' ? 'active' : ''} reveal">
        <span class="program-badge ${prog.status === 'active' ? 'active-badge' : 'coming-badge'}">${prog.badge_text || (prog.status === 'active' ? 'Đang hoạt động' : 'Sắp ra mắt')}</span>
        <div class="program-icon">${prog.icon}</div>
        <div class="program-title">${prog.title}</div>
        <div class="program-desc">${prog.description || ''}</div>
        ${prog.status === 'active' && prog.link_url
          ? `<a href="${prog.link_url}" class="program-cta" target="_blank" rel="noopener">Vào học ngay →</a>`
          : `<div class="program-cta-soon">🔔 Thông báo khi có khóa học</div>`
        }
      </div>
    `).join('');
  }

  // ── Contact ────────────────────────────────────────────────────
  if (s.contact_address) document.getElementById('contact-address').textContent = s.contact_address;
  if (s.contact_phone) {
    const el = document.getElementById('contact-phone');
    el.innerHTML = `<a href="tel:${s.contact_phone}" style="color:inherit">${s.contact_phone}</a>`;
  }
  if (s.contact_email) {
    const el = document.getElementById('contact-email');
    el.innerHTML = `<a href="mailto:${s.contact_email}" style="color:inherit">${s.contact_email}</a>`;
  }
  if (s.contact_facebook) {
    const fb = document.getElementById('contact-facebook-btn');
    if (fb) fb.href = s.contact_facebook;
  }
  if (s.contact_zalo) {
    const z = document.getElementById('contact-zalo-btn');
    if (z) z.href = s.contact_zalo;
  }

  if (s.footer_text) document.getElementById('footer-text').textContent = s.footer_text;

  // ── Contact form ───────────────────────────────────────────────
  document.getElementById('contact-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.getElementById('form-submit-btn');
    const status = document.getElementById('form-status');
    btn.disabled = true;
    btn.querySelector('span').textContent = 'Đang gửi...';
    status.className = 'form-status';
    status.textContent = '';

    try {
      const res = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: document.getElementById('form-name').value,
          email: document.getElementById('form-email').value,
          phone: document.getElementById('form-phone').value,
          message: document.getElementById('form-message').value,
        })
      });
      if (res.ok) {
        status.className = 'form-status success';
        status.textContent = '✅ Tin nhắn đã được gửi! Chúng tôi sẽ liên hệ bạn sớm.';
        e.target.reset();
      } else throw new Error();
    } catch {
      status.className = 'form-status error';
      status.textContent = '❌ Có lỗi xảy ra. Vui lòng thử lại.';
    }

    btn.disabled = false;
    btn.querySelector('span').textContent = 'Gửi tin nhắn';
  });

  // ── Navbar scroll effect ───────────────────────────────────────
  const navbar = document.getElementById('navbar');
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 60);
  }, { passive: true });

  // ── Mobile nav ─────────────────────────────────────────────────
  const hamburger = document.getElementById('nav-hamburger');
  const navLinks = document.getElementById('nav-links');
  hamburger.addEventListener('click', () => {
    navLinks.classList.toggle('open');
  });
  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => navLinks.classList.remove('open'));
  });

  // ── Scroll reveal ──────────────────────────────────────────────
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
        // Count-up animation for stats
        const counter = entry.target.querySelector('.count-up');
        if (counter) animateCount(counter);
      }
    });
  }, { threshold: 0.15 });

  setTimeout(() => {
    document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
  }, 100);

  // Smooth active nav link highlight
  const sections = document.querySelectorAll('section[id]');
  const navAnchors = document.querySelectorAll('.nav-links a[href^="#"]');
  window.addEventListener('scroll', () => {
    let current = '';
    sections.forEach(sec => {
      if (window.scrollY >= sec.offsetTop - 120) current = sec.id;
    });
    navAnchors.forEach(a => {
      a.style.color = a.getAttribute('href') === `#${current}` ? 'var(--gold)' : '';
    });
  }, { passive: true });


  // ── Schedule Modal ─────────────────────────────────────────────
  const activitiesGrid = document.getElementById('activities-grid');
  if (activitiesGrid) {
    activitiesGrid.addEventListener('click', (e) => {
      const card = e.target.closest('.activity-card');
      if (!card) return;
      const title = card.querySelector('.activity-title');
      if (title && title.textContent.toLowerCase().includes('cờ vua')) {
        document.getElementById('schedule-modal').classList.add('open');
        document.body.style.overflow = 'hidden';
      }
    });
  }
  
  const scheduleModalClose = document.getElementById('schedule-modal-close');
  if (scheduleModalClose) {
    scheduleModalClose.addEventListener('click', () => {
      document.getElementById('schedule-modal').classList.remove('open');
      document.body.style.overflow = '';
    });
  }
  
  const scheduleModal = document.getElementById('schedule-modal');
  if (scheduleModal) {
    scheduleModal.addEventListener('click', (e) => {
      if (e.target === scheduleModal) {
        scheduleModal.classList.remove('open');
        document.body.style.overflow = '';
      }
    });
  }
  
  // Tabs logic
  document.querySelectorAll('.schedule-tab').forEach(tab => {
    tab.addEventListener('click', (e) => {
      document.querySelectorAll('.schedule-tab').forEach(t => t.classList.remove('active'));
      document.querySelectorAll('.schedule-pane').forEach(p => p.classList.remove('active'));
      
      const target = e.target.getAttribute('data-target');
      e.target.classList.add('active');
      document.getElementById(target).classList.add('active');
    });
  });

})();


// ── Helpers ────────────────────────────────────────────────────

function buildChessGrid(id, animate) {
  const grid = document.getElementById(id);
  if (!grid) return;
  const cells = [];
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const cell = document.createElement('div');
      const isLight = (r + c) % 2 === 0;
      cell.className = `chess-cell ${isLight ? 'light' : 'dark'}`;
      grid.appendChild(cell);
      cells.push(cell);
    }
  }
  if (animate) {
    // Animate cells fading in
    cells.forEach((cell, i) => {
      setTimeout(() => {
        cell.style.opacity = '1';
      }, i * 10);
    });
    // Random chess flashes
    setInterval(() => {
      const random = cells[Math.floor(Math.random() * cells.length)];
      random.classList.toggle('active');
    }, 800);
  } else {
    cells.forEach(cell => cell.style.opacity = '1');
  }
}

function animateCount(el) {
  const target = parseInt(el.dataset.target) || 0;
  const suffix = el.dataset.suffix || '';
  const duration = 1500;
  const start = performance.now();
  const update = (now) => {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = Math.floor(eased * target);
    el.textContent = current + suffix;
    if (progress < 1) requestAnimationFrame(update);
  };
  requestAnimationFrame(update);
}

function categoryLabel(cat) {
  const map = { chess: '♟ Cờ vua', milestone: '🌟 Dấu mốc', ai: '🤖 AI', language: '🌏 Ngoại ngữ', book: '📚 Sách' };
  return map[cat] || cat || '♟ Cờ vua';
}

function openLightbox(src, caption) {
  document.getElementById('lightbox-img').src = src;
  document.getElementById('lightbox-caption').textContent = caption || '';
  document.getElementById('lightbox').classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeLightbox() {
  document.getElementById('lightbox').classList.remove('open');
  document.body.style.overflow = '';
}
