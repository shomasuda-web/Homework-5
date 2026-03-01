/**
 * Fetches 10 videos from https://www.youtube.com/@veritasium and saves to public/veritasium_channel.json.
 * Requires YOUTUBE_API_KEY in .env. Run from project root: node scripts/fetch-veritasium.js
 */
require('dotenv').config();
const fs = require('fs');
const path = require('path');

const KEY = process.env.YOUTUBE_API_KEY || process.env.REACT_APP_YOUTUBE_API_KEY;
if (!KEY) {
  console.error('Set YOUTUBE_API_KEY in .env');
  process.exit(1);
}

function parseDuration(iso) {
  if (!iso || typeof iso !== 'string') return null;
  const match = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!match) return null;
  const h = parseInt(match[1] || 0, 10);
  const m = parseInt(match[2] || 0, 10);
  const s = parseInt(match[3] || 0, 10);
  return h * 3600 + m * 60 + s;
}

async function getChannelId() {
  const url = `https://www.googleapis.com/youtube/v3/search?part=snippet&type=channel&q=@veritasium&key=${KEY}`;
  const res = await fetch(url);
  const data = await res.json();
  if (data.error) throw new Error(data.error.message);
  const channel = data.items?.[0];
  if (!channel) throw new Error('Channel not found');
  return channel.snippet.channelId;
}

async function main() {
  const channelId = await getChannelId();
  const chRes = await fetch(
    `https://www.googleapis.com/youtube/v3/channels?part=snippet,contentDetails&id=${channelId}&key=${KEY}`
  );
  const chData = await chRes.json();
  if (chData.error) throw new Error(chData.error.message);
  const uploadsId = chData.items?.[0]?.contentDetails?.relatedPlaylists?.uploads;
  if (!uploadsId) throw new Error('No uploads playlist');

  const listRes = await fetch(
    `https://www.googleapis.com/youtube/v3/playlistItems?part=snippet&playlistId=${uploadsId}&maxResults=10&key=${KEY}`
  );
  const listData = await listRes.json();
  if (listData.error) throw new Error(listData.error.message);
  const videoIds = (listData.items || []).map((i) => i.snippet?.resourceId?.videoId).filter(Boolean);

  const vRes = await fetch(
    `https://www.googleapis.com/youtube/v3/videos?part=snippet,contentDetails,statistics&id=${videoIds.join(',')}&key=${KEY}`
  );
  const vData = await vRes.json();
  if (vData.error) throw new Error(vData.error.message);

  const videos = (vData.items || []).map((v) => {
    const snippet = v.snippet || {};
    const stats = v.statistics || {};
    const durationSec = parseDuration(v.contentDetails?.duration);
    return {
      videoId: v.id,
      title: snippet.title || '',
      description: snippet.description || '',
      publishedAt: snippet.publishedAt || null,
      duration: v.contentDetails?.duration || null,
      durationSeconds: durationSec,
      viewCount: parseInt(stats.viewCount || '0', 10),
      likeCount: parseInt(stats.likeCount || '0', 10),
      commentCount: parseInt(stats.commentCount || '0', 10),
      thumbnailUrl: snippet.thumbnails?.high?.url || snippet.thumbnails?.medium?.url || '',
      videoUrl: `https://www.youtube.com/watch?v=${v.id}`,
      transcript: null,
    };
  });

  const out = {
    channelId,
    channelTitle: chData.items?.[0]?.snippet?.title || 'Veritasium',
    videos,
  };

  const publicDir = path.join(__dirname, '..', 'public');
  const outPath = path.join(publicDir, 'veritasium_channel.json');
  fs.writeFileSync(outPath, JSON.stringify(out, null, 2), 'utf8');
  console.log('Wrote', outPath, 'with', videos.length, 'videos');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
