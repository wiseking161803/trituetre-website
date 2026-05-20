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

async function migrate() {
  // Create tables
  await new Promise((resolve, reject) => {
    db.exec(schema, (err) => err ? reject(err) : resolve());
  });

  // Default settings
  const defaultSettings = {
    'hero_title': 'Nơi Rèn Luyện - Tư Duy Chiến Lược',
    'hero_subtitle': 'Nơi rèn luyện tư duy — Nơi khơi nguồn trí tuệ',
    'hero_cta_text': 'Khám phá Học Viện',
    'hero_cta_link': 'https://hocvien.trituetre.com.vn',
    'about_title': 'Về CLB Trí Tuệ Trẻ',
    'about_content': 'CLB Trí Tuệ Trẻ là nơi quy tụ những bạn trẻ yêu thích cờ vua và khao khát phát triển tư duy. Chúng tôi tin rằng cờ vua không chỉ là một môn thể thao trí tuệ, mà còn là công cụ tuyệt vời để rèn luyện sự kiên nhẫn, tư duy chiến lược và khả năng giải quyết vấn đề.',
    'contact_address': 'TP. Hồ Chí Minh, Việt Nam',
    'contact_phone': '',
    'contact_email': '',
    'contact_facebook': '',
    'contact_zalo': '',
    'footer_text': '© 2026 CLB Trí Tuệ Trẻ. All rights reserved.',
    'seo_title': 'CLB Trí Tuệ Trẻ — Cờ Vua & Tư Duy',
    'seo_description': 'CLB Trí Tuệ Trẻ — Nơi rèn luyện tư duy chiến lược qua cờ vua, trí tuệ nhân tạo và ngoại ngữ cho thế hệ trẻ Việt Nam.',
  };

  for (const [key, value] of Object.entries(defaultSettings)) {
    await db.asyncRun('INSERT OR IGNORE INTO site_settings (key, value) VALUES (?, ?)', [key, value]);
  }

  // Default stats
  const statsCount = await db.asyncGet('SELECT COUNT(*) as c FROM stats');
  if (statsCount.c === 0) {
    const statsData = [
      ['Học viên', '100+', '👥', 0],
      ['Năm hoạt động', '5+', '📅', 1],
      ['Giải thưởng', '50+', '🏆', 2],
      ['Huấn luyện viên', '10+', '🎓', 3],
    ];
    for (const [label, value, icon, order] of statsData) {
      await db.asyncRun('INSERT INTO stats (label, value, icon, order_index) VALUES (?, ?, ?, ?)', [label, value, icon, order]);
    }
  }

  // Default activities
  const actCount = await db.asyncGet('SELECT COUNT(*) as c FROM activities');
  if (actCount.c === 0) {
    const acts = [
      ['Cờ Vua', 'Hoạt động chủ lực của CLB. Học viên được đào tạo bài bản từ cơ bản đến nâng cao, tham gia các giải đấu trong và ngoài nước.', '♟️', 1, 0],
      ['Trí Tuệ Nhân Tạo', 'Khám phá thế giới AI và công nghệ. Hiểu cách máy tính "suy nghĩ" và ứng dụng AI trong học tập hàng ngày.', '🤖', 0, 1],
      ['Ngoại Ngữ', 'Tăng cường khả năng giao tiếp quốc tế thông qua các chương trình học ngoại ngữ thực hành, vui và hiệu quả.', '🌏', 0, 2],
      ['Góc Sách', 'Review, tóm tắt và thảo luận sách — khai phá kho tàng tri thức từ những cuốn sách hay nhất.', '📚', 0, 3],
    ];
    for (const [title, desc, icon, active, order] of acts) {
      await db.asyncRun('INSERT INTO activities (title, description, icon, is_active, order_index) VALUES (?, ?, ?, ?, ?)', [title, desc, icon, active, order]);
    }
  }

  // Default achievements
  const achCount = await db.asyncGet('SELECT COUNT(*) as c FROM achievements');
  if (achCount.c === 0) {
    const achs = [
      [2025, 'Giải Nhất Cờ Vua Cấp Quận', 'Học viên CLB đạt giải Nhất bảng U10 giải cờ vua cấp quận.', 'chess', 0],
      [2024, 'Top 3 Giải Cờ Vua Thành phố', 'CLB có 3 học viên lọt vào top 3 giải cờ vua thành phố.', 'chess', 1],
      [2024, 'Thành lập Học Viện Online', 'Ra mắt nền tảng học cờ vua trực tuyến hocvien.trituetre.com.vn.', 'milestone', 2],
    ];
    for (const [year, title, desc, cat, order] of achs) {
      await db.asyncRun('INSERT INTO achievements (year, title, description, category, order_index) VALUES (?, ?, ?, ?, ?)', [year, title, desc, cat, order]);
    }
  }

  // Default programs
  const progCount = await db.asyncGet('SELECT COUNT(*) as c FROM programs');
  if (progCount.c === 0) {
    const progs = [
      ['Học Viện Cờ Vua Online', 'Luyện tập cờ vua mọi lúc mọi nơi với hệ thống bài tập, puzzle, và thi đấu online được gamify hóa độc đáo.', '♟️', 'active', 'https://hocvien.trituetre.com.vn', 'Đang hoạt động', 0],
      ['AI & Tư Duy Máy Tính', 'Khóa học trí tuệ nhân tạo dành cho học sinh, giúp các em hiểu và ứng dụng AI trong thực tế.', '🤖', 'coming_soon', null, 'Sắp ra mắt', 1],
      ['Ngoại Ngữ Thực Chiến', 'Học ngoại ngữ qua các trò chơi, câu chuyện và tình huống thực tế — vui mà vẫn hiệu quả.', '🌏', 'coming_soon', null, 'Sắp ra mắt', 2],
      ['Góc Sách & Tóm Tắt Sách', 'Review, tóm tắt và chia sẻ những cuốn sách hay — xây dựng thói quen đọc sách từ nhỏ.', '📖', 'coming_soon', null, 'Sắp ra mắt', 3],
    ];
    for (const [title, desc, icon, status, link, badge, order] of progs) {
      await db.asyncRun('INSERT INTO programs (title, description, icon, status, link_url, badge_text, order_index) VALUES (?, ?, ?, ?, ?, ?, ?)', [title, desc, icon, status, link, badge, order]);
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

  console.log('✅ Migrations complete!');
  // Don't close db here — it stays open for the server
}

// If run directly
if (require.main === module) {
  migrate().then(() => {
    db.close();
    process.exit(0);
  }).catch(err => {
    console.error('Migration error:', err);
    process.exit(1);
  });
} else {
  // Export for server use
  module.exports = migrate;
}
