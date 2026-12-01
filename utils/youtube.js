const https = require('https');

const DEFAULT_CHANNEL_ID = 'UCQicjFNAtOSmsCjxWD84QkA';
const CACHE_TTL_MS = 30 * 60 * 1000;

const FALLBACK_VIDEOS = [
  {
    videoId: 'q_sFU2BN07o',
    title: 'Ván 8 | Cờ Vua Logic - Giải Thích Từng Nước | Hy Sinh Mã 22.Nxh5+! Phá Tan Thành Trì Hệ Thống Colle!',
    published: '2026-11-16',
    category: 'Cờ Vua Logic',
  },
  {
    videoId: 'uXV8PWfYYhE',
    title: 'Ván 7 | Cờ Vua Logic - Giải Thích Từng Nước | Hy Sinh Xe 12.Rxe7!! Đập Tan Ô Yếu Phòng Thủ Pháp!',
    published: '2026-11-15',
    category: 'Cờ Vua Logic',
  },
  {
    videoId: 'qU5RMReOMNY',
    title: 'Ván 6 | Cờ Vua Logic - Giải Thích Từng Nước | Nghệ Thuật Xâm Nhập Ô Yếu Khóa Chết Vua!',
    published: '2026-11-14',
    category: 'Cờ Vua Logic',
  },
  {
    videoId: 'cdcuvJBhpWU',
    title: 'Ván 4 | Cờ Vua Logic | Đánh bịt mắt 8 bàn: Đòn thí Tượng 13.Bxh6! & Xe 16.Rxf7! hủy diệt!',
    published: '2026-11-10',
    category: 'Cờ Vua Logic',
  },
  {
    videoId: 'qHpi_bJTCRE',
    title: 'Bí Mật Cờ Tàn (Tập 2): Tuyệt Kỹ Chiếu Hết Bằng 2 Tượng, Mã + Tượng & Phép Màu 2 Mã + 1 Chốt!',
    published: '2026-11-08',
    category: 'Bí Mật Cờ Tàn',
  },
  {
    videoId: 'TO2rV4W-OtE',
    title: 'Bí mật chiếu bí bằng 2 Mã',
    published: '2026-11-08',
    category: 'Bí Mật Cờ Tàn',
  },
  {
    videoId: 'WsYGb_0rrWI',
    title: 'Bí Mật Cờ Tàn (Tập 1): Cú Lừa "Mất Hậu = Cờ Tàn", Bẫy Hòa Pat Phút 89 & Chiếu Hết Bằng Hậu, Xe',
    published: '2026-11-06',
    category: 'Bí Mật Cờ Tàn',
  },
  {
    videoId: 'wd8xh-VqSJ0',
    title: 'Coi Chừng Bẫy Hòa Pat Của Vua Đen Ở Góc a8!',
    published: '2026-11-06',
    category: 'Bí Mật Cờ Tàn',
  },
  {
    videoId: 'Pwm11h972tA',
    title: 'Bí Kíp 37 Đòn Chiếu Bí Cờ Vua (Phần 2): Chiếu Bí Cozio & Chiếu Bí Cái Hộp | CLB Cờ Vua Trí Tuệ Trẻ',
    published: '2026-11-04',
    category: '37 Dạng Chiếu Bí',
  },
  {
    videoId: '6qj33QIzUd0',
    title: '37 Dạng Chiếu Bí (#4): Chiếu Bí Cái Hộp (Kill Box Mate) #Shorts',
    published: '2026-11-05',
    category: '37 Dạng Chiếu Bí',
  },
  {
    videoId: 'tBSr2V0zE18',
    title: 'Bí Kíp 37 Đòn Chiếu Bí Cờ Vua (Phần 1): Chiếu Bí Cầu Vai & Đuôi Chim Én | CLB Cờ Vua Trí Tuệ Trẻ',
    published: '2026-11-02',
    category: '37 Dạng Chiếu Bí',
  },
  {
    videoId: 'LlefNum72BM',
    title: 'Ván 5 | Cờ Vua Logic | Cặp Tượng Sát Thủ & Đòn Hy Sinh Chốt 14.d6! Mở Đường Lạnh Lùng!',
    published: '2026-11-12',
    category: 'Cờ Vua Logic',
  },
].map(v => ({
  ...v,
  thumbnail: `https://i.ytimg.com/vi/${v.videoId}/hqdefault.jpg`,
  url: `https://www.youtube.com/watch?v=${v.videoId}`,
}));

let cache = {
  channelId: null,
  fetchedAt: 0,
  data: null,
};

function decodeXmlEntities(str) {
  return String(str || '')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .trim();
}

function classifyVideo(title) {
  const t = title.toLowerCase();
  if (t.includes('logic')) return 'Cờ Vua Logic';
  if (t.includes('cờ tàn') || t.includes('tàn cuộc') || t.includes('2 mã') || t.includes('hòa pat')) return 'Bí Mật Cờ Tàn';
  if (t.includes('37 dạng') || t.includes('37 đòn') || t.includes('chiếu bí') || t.includes('#shorts')) return '37 Dạng Chiếu Bí';
  return 'Bài Giảng & Thực Chiến';
}

function fetchXml(url) {
  return new Promise((resolve, reject) => {
    const req = https.get(url, {
      timeout: 6000,
      headers: { 'User-Agent': 'CLB-TriTueTre-Website/2.0' },
    }, (res) => {
      if (res.statusCode !== 200) {
        res.resume();
        return reject(new Error(`YouTube RSS HTTP ${res.statusCode}`));
      }
      let raw = '';
      res.setEncoding('utf8');
      res.on('data', chunk => { raw += chunk; });
      res.on('end', () => resolve(raw));
    });
    req.on('timeout', () => req.destroy(new Error('YouTube RSS timeout')));
    req.on('error', reject);
  });
}

function parseRssEntries(xml) {
  const entries = [];
  const entryRegex = /<entry>([\s\S]*?)<\/entry>/g;
  let match;
  while ((match = entryRegex.exec(xml)) !== null) {
    const block = match[1];
    const idMatch = block.match(/<yt:videoId>([^<]+)<\/yt:videoId>/);
    const titleMatch = block.match(/<title>([^<]+)<\/title>/);
    const pubMatch = block.match(/<published>([^<]+)<\/published>/);
    if (!idMatch || !titleMatch) continue;
    const videoId = idMatch[1].trim();
    const title = decodeXmlEntities(titleMatch[1]);
    const published = pubMatch ? pubMatch[1].slice(0, 10) : '';
    entries.push({
      videoId,
      title,
      published,
      category: classifyVideo(title),
      thumbnail: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
      url: `https://www.youtube.com/watch?v=${videoId}`,
    });
  }
  return entries;
}

async function getYouTubeFeed(channelId = DEFAULT_CHANNEL_ID, forceRefresh = false) {
  const cid = (channelId || DEFAULT_CHANNEL_ID).trim();
  const now = Date.now();
  if (!forceRefresh && cache.data && cache.channelId === cid && (now - cache.fetchedAt) < CACHE_TTL_MS) {
    return cache.data;
  }

  let videos = FALLBACK_VIDEOS;
  let source = 'fallback';
  try {
    const xml = await fetchXml(`https://www.youtube.com/feeds/videos.xml?channel_id=${encodeURIComponent(cid)}`);
    const parsed = parseRssEntries(xml);
    if (parsed.length > 0) {
      videos = parsed.slice(0, 15);
      source = 'rss_live';
    }
  } catch (err) {
    console.warn('⚠️ YouTube RSS fetch failed, using verified fallback:', err.message);
  }

  const categories = ['Tất cả', ...Array.from(new Set(videos.map(v => v.category)))];
  const payload = {
    channelHandle: '@CoVuaTriTueTre',
    channelUrl: 'https://www.youtube.com/@CoVuaTriTueTre',
    channelId: cid,
    source,
    updatedAt: new Date(now).toISOString(),
    categories,
    videos,
  };

  cache = { channelId: cid, fetchedAt: now, data: payload };
  return payload;
}

function clearYouTubeCache() {
  cache = { channelId: null, fetchedAt: 0, data: null };
}

module.exports = { getYouTubeFeed, clearYouTubeCache, DEFAULT_CHANNEL_ID };
