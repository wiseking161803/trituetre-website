require('dotenv').config();
const db = require('./database');
const bcrypt = require('bcryptjs');

console.log('🚀 Running migrations...');

const schema = `
  CREATE TABLE IF NOT EXISTS site_settings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    key TEXT UNIQUE NOT NULL,
    value TEXT,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS stats (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    label TEXT NOT NULL,
    value TEXT NOT NULL,
    icon TEXT DEFAULT '🏆',
    order_index INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS schedules (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    group_type TEXT NOT NULL DEFAULT 'offline',
    level_name TEXT NOT NULL,
    elo_range TEXT DEFAULT '',
    schedule_text TEXT NOT NULL,
    note TEXT DEFAULT '',
    order_index INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS activities (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT,
    icon TEXT DEFAULT '♟️',
    image_url TEXT,
    is_active INTEGER DEFAULT 1,
    order_index INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS achievements (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    year INTEGER,
    title TEXT NOT NULL,
    description TEXT,
    image_url TEXT,
    category TEXT DEFAULT 'chess',
    order_index INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS gallery (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    image_url TEXT NOT NULL,
    caption TEXT,
    category TEXT DEFAULT 'general',
    order_index INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS programs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT,
    icon TEXT DEFAULT '📚',
    status TEXT DEFAULT 'coming_soon',
    link_url TEXT,
    badge_text TEXT,
    order_index INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT,
    phone TEXT,
    program_interest TEXT DEFAULT '',
    message TEXT NOT NULL,
    is_read INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS admin_users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`;

const SEED_VERSION = '2.0';

async function ensureColumns() {
  const cols = await db.asyncAll("PRAGMA table_info('messages')");
  const names = new Set(cols.map(c => c.name));
  if (!names.has('program_interest')) {
    await db.asyncExec("ALTER TABLE messages ADD COLUMN program_interest TEXT DEFAULT ''");
  }
}

async function migrate() {
  await db.asyncExec(schema);
  await ensureColumns();

  const verRow = await db.asyncGet("SELECT value FROM site_settings WHERE key = 'schema_version'");
  const needsUpgradeSeed = !verRow || verRow.value !== SEED_VERSION;

  const defaultSettings = {
    announcement_enabled: '1',
    announcement_text: 'CLB Cờ Vua Trí Tuệ Trẻ đạt Cúp Vô Địch & 4 HCV tại 24th ASEAN+ Singapore 2026 · Đang chiêu sinh khóa Vỡ lòng cho bé từ 5 tuổi!',
    hero_badge: 'CLB CỜ VUA TRÍ TUỆ TRẺ · THÀNH LẬP 06/2023',
    hero_title: 'Nơi Rèn Luyện Tư Duy',
    hero_title_highlight: 'Vững Bước Trên 64 Ô Cờ',
    hero_subtitle: 'Đào tạo cờ vua bài bản từ 4 tuổi đến đội tuyển tại Bến Cát (TP.HCM), kết nối Học viện Online Vương Quốc Cờ Vua, kho ~200 video bài giảng và các đấu trường Quốc gia – Đông Nam Á.',
    hero_cta_text: 'Vào Học Viện Online',
    hero_cta_link: 'https://hocvien.trituetre.com.vn',
    about_title: 'CLB Cờ Vua Trí Tuệ Trẻ',
    about_content: 'Thành lập từ tháng 06/2023 tại Bến Cát (TP.HCM), CLB Cờ Vua Trí Tuệ Trẻ xây dựng lộ trình rèn luyện tư duy logic, bản lĩnh thi đấu và thói quen tự học cho học viên từ mầm non (4–6 tuổi) đến các đội tuyển trẻ.',
    coach_name: 'HLV Trưởng Huỳnh Nguyễn Anh Quân',
    coach_title: 'HLV Tuyến Trẻ Đội Cờ Vua TP. Hồ Chí Minh',
    coach_bio: 'Người sáng lập CLB Cờ Vua Trí Tuệ Trẻ (06/2023), trực tiếp xây dựng giáo trình từ vỡ lòng đến đội tuyển và nền tảng Học viện Online. Giành 1 HCV & 2 HCB tại Đại hội TDTT TP.HCM lần 1, từng hòa Kiện tướng Quốc tế (IM), thắng Đại kiện tướng (GM) và biểu diễn đánh cờ bịt mắt 8 bàn.',
    contact_address: '96A đường DB13, phường Bến Cát, TP. Hồ Chí Minh',
    contact_phone: '0382 917 357',
    contact_zalo: 'https://zalo.me/0382917357',
    contact_email: '',
    contact_facebook: 'https://www.facebook.com/clbcovuatrituetre/',
    contact_youtube: 'https://www.youtube.com/@CoVuaTriTueTre',
    youtube_channel_id: 'UCQicjFNAtOSmsCjxWD84QkA',
    footer_text: '© 2026 CLB Cờ Vua Trí Tuệ Trẻ — 96A đường DB13, phường Bến Cát, TP. Hồ Chí Minh.',
    seo_title: 'CLB Cờ Vua Trí Tuệ Trẻ — Cờ Vua, Học Viện Online & Phát Triển Tư Duy',
    seo_description: 'CLB Cờ Vua Trí Tuệ Trẻ (96A đường DB13, phường Bến Cát, TP. Hồ Chí Minh) — Đào tạo cờ vua bài bản từ 4 tuổi đến đội tuyển, kết nối Học viện Online Vương Quốc Cờ Vua (hocvien.trituetre.com.vn) và Góc Kiến (gokien.trituetre.com.vn).',
  };

  if (needsUpgradeSeed) {
    for (const [key, value] of Object.entries(defaultSettings)) {
      await db.asyncRun(
        'INSERT OR REPLACE INTO site_settings (key, value, updated_at) VALUES (?, ?, CURRENT_TIMESTAMP)',
        [key, value]
      );
    }
  } else {
    for (const [key, value] of Object.entries(defaultSettings)) {
      await db.asyncRun('INSERT OR IGNORE INTO site_settings (key, value) VALUES (?, ?)', [key, value]);
    }
  }

  // Stats
  const statsCount = await db.asyncGet('SELECT COUNT(*) as c FROM stats');
  if (statsCount.c === 0 || needsUpgradeSeed) {
    await db.asyncRun('DELETE FROM stats');
    const statsData = [
      ['Hoạt động từ 06/2023', '3,5+ Năm', '♟️', 0],
      ['HCV · HCB · HCĐ CLB QG 2026', '12 · 7 · 24', '🏅', 1],
      ['24th ASEAN+ Singapore', '4 HCV + Cúp', '🏆', 2],
      ['Bài giảng @CoVuaTriTueTre', '~200 Video', '🎬', 3],
    ];
    for (const [label, value, icon, order] of statsData) {
      await db.asyncRun('INSERT INTO stats (label, value, icon, order_index) VALUES (?, ?, ?, ?)', [label, value, icon, order]);
    }
  }

  // Schedules
  const schedCount = await db.asyncGet('SELECT COUNT(*) as c FROM schedules');
  if (schedCount.c === 0 || needsUpgradeSeed) {
    await db.asyncRun('DELETE FROM schedules');
    const schedulesData = [
      ['offline', 'Lớp Vỡ lòng', 'Từ 5 tuổi (Mới bắt đầu)', 'Thứ 7 & Chủ Nhật · 15:15 – 16:30', 'Làm quen quân cờ, luật chơi và tư duy cơ bản tại Bến Cát (tặng bàn cờ + 1 buổi học thử).', 0],
      ['offline', 'Cấp độ 1', '< 500 ELO', 'Thứ 7 & Chủ Nhật · 17:00 – 18:30', 'Đòn chiến thuật nền tảng, chiếu hết cơ bản và thực hành ván đấu có đồng hồ.', 1],
      ['offline', 'Cấp độ 2', '500 – 800 ELO', 'Thứ 7 & Chủ Nhật · 09:00 – 10:30', 'Nguyên tắc khai cuộc, phối hợp quân trung cuộc và kỹ năng cờ tàn thiết yếu.', 2],
      ['offline', 'Cấp độ 2+', '800 – 1200 ELO', 'Thứ 2 & Thứ 4 · 18:00 – 18:30', 'Luyện tốc độ tính toán, giải thế cờ và sửa lỗi thực chiến chuyên sâu.', 3],
      ['offline', 'Cấp độ 3–4', '1200 – 2000 ELO', 'Thứ 3 & Thứ 5 · 18:00 – 19:30 | T7 & CN · 07:30 – 09:00', 'Đào tạo nâng cao và đội tuyển, chuẩn bị thi đấu giải Thành phố, Quốc gia và Quốc tế.', 4],
      ['online', 'Online Sơ cấp', '1000 – 1600 ELO', 'T3 & T5 · 19:45 – 20:30 | T7 · 19:00 – 20:30', 'Học trực tuyến tương tác kết hợp bài tập & giải đấu trên Học viện Vương Quốc Cờ Vua.', 5],
      ['online', 'Online Trung cấp', '1600 – 2200 ELO', 'T3 & T5 · 20:45 – 21:30 | T7 · 19:00 – 20:30', 'Hệ thống khai cuộc, phân tích ván đấu logic và luyện chiến thuật trên Góc Kiến.', 6],
      ['online', 'Online Cao cấp', '2200 – 2600 ELO', 'T4 · 19:00 – 21:00 | T7 Bootcamp · 19:00 – 20:30', 'Phân tích chuyên sâu thế cờ phức tạp, cờ tàn chuẩn kiện tướng và tâm lý thi đấu.', 7],
      ['special', 'Lớp Tạo Ứng Dụng Bằng AI', 'Dành cho học viên CLB', 'Chủ Nhật cuối mỗi tháng · 09:30 – 11:00', 'Miễn phí 100% cho học viên CLB — làm quen tư duy công nghệ và tạo sản phẩm AI thực tế.', 8],
    ];
    for (const [group_type, level_name, elo_range, schedule_text, note, order_index] of schedulesData) {
      await db.asyncRun(
        'INSERT INTO schedules (group_type, level_name, elo_range, schedule_text, note, order_index) VALUES (?, ?, ?, ?, ?, ?)',
        [group_type, level_name, elo_range, schedule_text, note, order_index]
      );
    }
  }

  // Activities (kept synchronized for admin compatibility)
  const actCount = await db.asyncGet('SELECT COUNT(*) as c FROM activities');
  if (actCount.c === 0 || needsUpgradeSeed) {
    await db.asyncRun('DELETE FROM activities');
    const acts = [
      ['Đào tạo Cờ Vua bài bản', 'Lớp học Offline tại Bến Cát, trường liên kết và Online cho học viên từ 4 tuổi đến đội tuyển.', '♟️', '/images/gallery/class-volong-coach.jpg', 1, 0],
      ['Học viện Online Vương Quốc Cờ Vua', 'Nền tảng học, giải thế cờ và thi đấu được gamify hóa cùng khu Làng Mầm Non 4–6 tuổi.', '🏰', '/images/art/portal-kingdom.jpg', 1, 1],
      ['Thi đấu Quốc gia & Quốc tế', 'Tham dự các giải trẻ toàn quốc, giải CLB Quốc gia và giải trẻ Đông Nam Á ASEAN+.', '🏆', '/images/gallery/asean-focus.jpg', 1, 2],
      ['Ứng dụng AI trong học tập', 'Lớp học tạo ứng dụng bằng AI miễn phí hàng tháng dành riêng cho học viên CLB.', '🤖', null, 1, 3],
    ];
    for (const [title, desc, icon, img, active, order] of acts) {
      await db.asyncRun(
        'INSERT INTO activities (title, description, icon, image_url, is_active, order_index) VALUES (?, ?, ?, ?, ?, ?)',
        [title, desc, icon, img, active, order]
      );
    }
  }

  // Achievements (verified 2024–2026)
  const achCount = await db.asyncGet('SELECT COUNT(*) as c FROM achievements');
  if (achCount.c === 0 || needsUpgradeSeed) {
    await db.asyncRun('DELETE FROM achievements');
    const achs = [
      [2026, 'Cúp Vô Địch & 4 HCV — 24th ASEAN+ Age-Group (Singapore)', 'Đoàn kỳ thủ CLB đạt Cúp Vô Địch và 4 Huy chương Vàng cờ nhanh tại Giải Cờ Vua Trẻ Đông Nam Á mở rộng lần thứ 24 tổ chức tại Singapore (08/2026).', '/images/gallery/asean-trophy.jpg', 'international', 0],
      [2026, '12 HCV · 7 HCB · 24 HCĐ — Giải Cờ Vua Các CLB Quốc Gia', 'Thành tích nổi bật của đoàn học viên CLB tại Giải Vô địch Cờ Vua các CLB Quốc gia 2026 ở TP. Hồ Chí Minh (04–05/2026), với nhiều HCV các bảng U14, U16, U20.', '/images/gallery/cup-qg-podium.jpg', 'national', 1],
      [2026, 'Giải Cờ Vua Quốc Tế Quảng Ninh Mở Rộng Lần III', 'Đoàn CLB thi đấu xuất sắc tại Hạ Long (Quảng Ninh, 06/2026), giành nhiều huy chương và đứng bục trao giải chung cuộc ở sân chơi quốc tế.', '/images/gallery/quang-ninh-stage.jpg', 'international', 2],
      [2026, 'Giải Vô Địch Cờ Vua Trẻ Quốc Gia 2026 (Bắc Ninh)', 'Các kỳ thủ trẻ của CLB góp mặt trên bục nhận huy chương 1–2–3 tại đấu trường trẻ toàn quốc danh giá nhất năm (07/2026).', '/images/gallery/bac-ninh-podium.jpg', 'national', 3],
      [2026, 'Giải Đồng Đội Quốc Gia (Ninh Bình) & Trẻ Xuất Sắc QG (Quảng Trị)', 'Hoàn thành trọn vẹn hành trình Chess Tour 2026 xuyên Việt qua các giải Đồng Đội Quốc Gia tại Ninh Bình và Trẻ Xuất Sắc Quốc Gia tại Quảng Trị.', '/images/gallery/quang-tri-arena.jpg', 'national', 4],
      [2025, 'Ra mắt Học Viện Online Vương Quốc Cờ Vua & Góc Kiến', 'Đưa vào vận hành hệ thống học & thi đấu trực tuyến tại hocvien.trituetre.com.vn (gồm Làng Mầm Non 4–6 tuổi) và nền tảng luyện chiến thuật Woodpecker gokien.trituetre.com.vn.', null, 'milestone', 5],
      [2024, '2 HCV U9, 1 HCV U7, 1 HCB U15 — Giải CLB QG (Hồ Tràm) & Tuyển Tỉnh', 'Bước ngoặt lớn trong năm 2024: học viên CLB giành huy chương cấp Quốc gia tại Vũng Tàu và có 2 kỳ thủ đầu tiên được tuyển vào Trung tâm HL & TĐTT tỉnh.', null, 'national', 6],
      [2024, 'Tổ chức Giải P. Mỹ Phước Mở Rộng — Cúp Trí Tuệ Trẻ Lần 1', 'Phối hợp tổ chức thành công giải cờ vua mở rộng đầu tiên mang tên CLB (04/2024) cùng loạt thành tích cao tại Hội Khỏe Phù Đổng TP. Bến Cát 2024–2025.', null, 'milestone', 7],
    ];
    for (const [year, title, desc, img, cat, order] of achs) {
      await db.asyncRun(
        'INSERT INTO achievements (year, title, description, image_url, category, order_index) VALUES (?, ?, ?, ?, ?, ?)',
        [year, title, desc, img, cat, order]
      );
    }
  }

  // Gallery (15 verified real club photos)
  const galCount = await db.asyncGet('SELECT COUNT(*) as c FROM gallery');
  if (galCount.c === 0 || needsUpgradeSeed) {
    await db.asyncRun('DELETE FROM gallery');
    const galItems = [
      ['/images/gallery/asean-focus.jpg', 'Kỳ thủ CLB thi đấu tập trung trong màu áo đội tuyển Việt Nam tại 24th ASEAN+ Singapore 2026', 'tournaments', 0],
      ['/images/gallery/asean-trophy.jpg', 'Cúp Vô Địch & 4 Huy chương Vàng tại 24th ASEAN+ Age-Group Chess Championships (Singapore, 08/2026)', 'tournaments', 1],
      ['/images/gallery/asean-podium.jpg', 'Khoảnh khắc nhận Huy chương Vàng trên bục vinh danh tại Singapore 2026', 'tournaments', 2],
      ['/images/gallery/quang-ninh-stage.jpg', 'Đoàn kỳ thủ CLB trên sân khấu trao giải Cờ Vua Quốc Tế Quảng Ninh Mở Rộng Lần III 2026', 'tournaments', 3],
      ['/images/gallery/quang-ninh-podium.jpg', 'Nhận huy chương và chứng nhận giải Quốc tế Quảng Ninh 2026', 'tournaments', 4],
      ['/images/gallery/bac-ninh-podium.jpg', 'Bục nhận huy chương Giải Vô Địch Cờ Vua Trẻ Quốc Gia 2026 tại Bắc Ninh', 'tournaments', 5],
      ['/images/gallery/cup-qg-podium.jpg', 'Bục trao giải Vô Địch Cúp Cờ Vua & Cờ Vây Quốc Gia 2026 tại TP.HCM', 'tournaments', 6],
      ['/images/gallery/quang-tri-arena.jpg', 'Toàn cảnh nhà thi đấu Giải Trẻ Xuất Sắc Quốc Gia 2026 tại Quảng Trị', 'tournaments', 7],
      ['/images/gallery/class-volong-coach.jpg', 'Offline Bến Cát — Lớp Vỡ lòng / Cấp độ 1: Giờ giảng trực tiếp trên bảng demo', 'classes', 8],
      ['/images/gallery/class-volong-hand.jpg', 'Offline Bến Cát — Lớp Vỡ lòng / Cấp độ 1: Không khí phát biểu sôi nổi cuối tuần', 'classes', 9],
      ['/images/gallery/class-capdo2.jpg', 'Offline Bến Cát — Lớp Cấp độ 2: Lớp học sáng Chủ Nhật tập trung phân tích thế cờ', 'classes', 10],
      ['/images/gallery/class-capdo34.jpg', 'Offline Bến Cát — Lớp Cấp độ 3–4: Thực chiến có đồng hồ thi đấu LEAP', 'classes', 11],
      ['/images/gallery/class-tranquoctuan.jpg', 'Lớp liên kết Trường Tiểu học Trần Quốc Tuấn trong màu áo đồng phục CLB Trí Tuệ Trẻ', 'school_team', 12],
      ['/images/gallery/class-tuyen-kv2.jpg', 'Các Vận động viên tuyển cờ vua KV2 (Bình Dương cũ) của TP.HCM trong buổi tập huấn', 'school_team', 13],
      ['/images/gallery/club-20-10.jpg', 'Tiệc nhỏ Mừng ngày 20/10 cùng các nữ kỳ thủ nhí tại CLB Bến Cát', 'community', 14],
    ];
    for (const [image_url, caption, category, order_index] of galItems) {
      await db.asyncRun(
        'INSERT INTO gallery (image_url, caption, category, order_index) VALUES (?, ?, ?, ?)',
        [image_url, caption, category, order_index]
      );
    }
  }

  // Programs (Expanded ecosystem pillars)
  const progCount = await db.asyncGet('SELECT COUNT(*) as c FROM programs');
  if (progCount.c === 0 || needsUpgradeSeed) {
    await db.asyncRun('DELETE FROM programs');
    const progs = [
      ['Lớp Tạo Ứng Dụng Bằng AI', 'Tổ chức định kỳ Chủ Nhật cuối mỗi tháng (09:30 – 11:00), miễn phí 100% cho học viên CLB để rèn tư duy công nghệ và làm quen AI thực tế.', '🤖', 'active', '#contact', 'Miễn phí hàng tháng', 0],
      ['Góc Sách & Tư Duy', 'Chia sẻ sách hay, phương pháp tự học và những câu chuyện giúp học viên xây dựng thói quen đọc và suy ngẫm sâu.', '📚', 'coming_soon', null, 'Đang phát triển', 1],
      ['Ngoại Ngữ Thực Hành', 'Mở rộng vốn từ vựng cờ vua quốc tế và kỹ năng giao tiếp tiếng Anh thực tế cho các kỳ thủ trẻ sẵn sàng thi đấu giải nước ngoài.', '🌏', 'coming_soon', null, 'Định hướng mở rộng', 2],
    ];
    for (const [title, desc, icon, status, link, badge, order] of progs) {
      await db.asyncRun(
        'INSERT INTO programs (title, description, icon, status, link_url, badge_text, order_index) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [title, desc, icon, status, link, badge, order]
      );
    }
  }

  // Default admin user
  const adminCount = await db.asyncGet('SELECT COUNT(*) as c FROM admin_users');
  if (adminCount.c === 0) {
    const username = process.env.ADMIN_USERNAME || 'admin';
    const password = process.env.ADMIN_PASSWORD || 'trituetre@2026';
    const hash = bcrypt.hashSync(password, 10);
    await db.asyncRun('INSERT INTO admin_users (username, password_hash) VALUES (?, ?)', [username, hash]);
    console.log(`✅ Admin user created: ${username}`);
  }

  // Mark seed version last so partial crashes retry safely
  await db.asyncRun(
    "INSERT OR REPLACE INTO site_settings (key, value, updated_at) VALUES ('schema_version', ?, CURRENT_TIMESTAMP)",
    [SEED_VERSION]
  );

  console.log('✅ Migrations complete!');
}

if (require.main === module) {
  migrate().then(() => {
    db.close();
    process.exit(0);
  }).catch(err => {
    console.error('Migration error:', err);
    process.exit(1);
  });
} else {
  module.exports = migrate;
}
