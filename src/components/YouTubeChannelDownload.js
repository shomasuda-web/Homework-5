import { useState, useRef } from 'react';

const API = process.env.REACT_APP_API_URL || '';

export default function YouTubeChannelDownload() {
  const [channelUrl, setChannelUrl] = useState('https://www.youtube.com/@veritasium');
  const [maxVideos, setMaxVideos] = useState(10);
  const [progress, setProgress] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const progressInterval = useRef(null);

  const handleDownload = async () => {
    setError('');
    setResult(null);
    setProgress(0);
    setLoading(true);
    progressInterval.current = setInterval(() => {
      setProgress((p) => Math.min(p + 4, 90));
    }, 300);
    try {
      const res = await fetch(
        `${API}/api/youtube/channel?url=${encodeURIComponent(channelUrl)}&maxVideos=${Math.min(100, Math.max(1, maxVideos))}`
      );
      if (progressInterval.current) clearInterval(progressInterval.current);
      setProgress(100);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || res.statusText);
      setResult(data);
    } catch (err) {
      if (progressInterval.current) clearInterval(progressInterval.current);
      setProgress(0);
      setError(err.message || 'Download failed');
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadJson = () => {
    if (!result) return;
    const blob = new Blob([JSON.stringify(result, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `channel_${(result.channelTitle || 'data').replace(/[^a-z0-9]/gi, '_')}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <div className="youtube-download-page">
      <div className="youtube-download-card">
        <h1 className="youtube-download-title">YouTube Channel Download</h1>
        <p className="youtube-download-desc">
          Enter a YouTube channel page URL to download metadata for its videos (title, description,
          duration, views, likes, comments, video URL). Optionally drag the downloaded JSON into
          Chat to analyze it.
        </p>
        <div className="youtube-download-form">
          <label>
            Channel URL
            <input
              type="url"
              value={channelUrl}
              onChange={(e) => setChannelUrl(e.target.value)}
              placeholder="https://www.youtube.com/@channel or https://www.youtube.com/channel/UC..."
              disabled={loading}
            />
          </label>
          <label>
            Max videos (1–100)
            <input
              type="number"
              min={1}
              max={100}
              value={maxVideos}
              onChange={(e) => setMaxVideos(Number(e.target.value) || 10)}
              disabled={loading}
            />
          </label>
          <button
            type="button"
            className="youtube-download-btn"
            onClick={handleDownload}
            disabled={loading}
          >
            {loading ? 'Downloading…' : 'Download Channel Data'}
          </button>
        </div>
        {loading && (
          <div className="youtube-progress-wrap">
            <div className="youtube-progress-bar" style={{ width: `${progress}%` }} />
          </div>
        )}
        {error && <p className="youtube-download-error">{error}</p>}
        {result && (
          <div className="youtube-result">
            <p className="youtube-result-meta">
              {result.channelTitle} — {result.videos?.length ?? 0} videos
            </p>
            <button type="button" className="youtube-download-json-btn" onClick={handleDownloadJson}>
              Download JSON file
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
