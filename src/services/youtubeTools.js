// Tool declarations for YouTube channel JSON analysis and image generation.
// Use exact field names as in the channel JSON (e.g. viewCount, likeCount, commentCount, durationSeconds, publishedAt).

const CHANNEL_NOTE =
  'Use exact field names from the loaded channel JSON: viewCount, likeCount, commentCount, durationSeconds, publishedAt, etc.';

export const YOUTUBE_TOOL_DECLARATIONS = [
  {
    name: 'generateImage',
    description:
      'Generate an image from a text prompt and the anchor/reference image the user attached. ' +
      'Use when the user asks to create, modify, or generate an image based on their description and the reference image they dropped in the chat. ' +
      'Call with a clear text prompt describing the desired image.',
    parameters: {
      type: 'OBJECT',
      properties: {
        prompt: {
          type: 'STRING',
          description: 'Full text prompt describing the image to generate (style, subject, modifications relative to the anchor image).',
        },
      },
      required: ['prompt'],
    },
  },
  {
    name: 'plot_metric_vs_time',
    description:
      'Plot a numeric metric (views, likes, comments, duration, etc.) vs time for the channel videos. ' +
      'Use when the user asks for a time series, trend over time, or "X vs time" for the loaded channel JSON. ' +
      CHANNEL_NOTE,
    parameters: {
      type: 'OBJECT',
      properties: {
        metric_field: {
          type: 'STRING',
          description:
            'Exact numeric field name from the channel JSON, e.g. viewCount, likeCount, commentCount, durationSeconds.',
        },
      },
      required: ['metric_field'],
    },
  },
  {
    name: 'play_video',
    description:
      'Open or play a YouTube video from the loaded channel data. ' +
      'Use when the user asks to "play", "open", or "watch" a video. ' +
      'The user can specify by: title (e.g. "play the asbestos video"), ordinal (e.g. "first", "second", "1"), or "most viewed".',
    parameters: {
      type: 'OBJECT',
      properties: {
        selector: {
          type: 'STRING',
          description:
            'How to pick the video: "most_viewed" for highest view count; "first" or "1" for first video; "second" or "2" for second; or a title substring (e.g. "asbestos") to match the video title.',
        },
      },
      required: ['selector'],
    },
  },
  {
    name: 'compute_stats_json',
    description:
      'Compute mean, median, std, min, and max for a numeric field in the loaded channel JSON. ' +
      'Use when the user asks for statistics, average, distribution, or summary of a numeric column (e.g. view count, likes, comments, duration). ' +
      CHANNEL_NOTE,
    parameters: {
      type: 'OBJECT',
      properties: {
        field: {
          type: 'STRING',
          description:
            'Exact numeric field name from the channel JSON, e.g. viewCount, likeCount, commentCount, durationSeconds.',
        },
      },
      required: ['field'],
    },
  },
];

function resolveField(videos, fieldName) {
  if (!videos?.length || !fieldName) return fieldName;
  const keys = Object.keys(videos[0]);
  if (keys.includes(fieldName)) return fieldName;
  const norm = (s) => s.toLowerCase().replace(/[\s_-]+/g, '');
  const target = norm(fieldName);
  return keys.find((k) => norm(k) === target) || fieldName;
}

function numericValues(videos, field) {
  return videos.map((v) => parseFloat(v[field])).filter((v) => !isNaN(v));
}

function median(sorted) {
  if (!sorted.length) return null;
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
}

/**
 * Execute a YouTube/JSON tool. context = { videos, anchorImage }.
 * For generateImage, the actual API call is done by the caller (needs to call backend).
 */
export function executeYouTubeTool(toolName, args, context) {
  const { videos = [] } = context || {};
  const v = Array.isArray(videos) ? videos : [];

  switch (toolName) {
    case 'compute_stats_json': {
      const field = resolveField(v, args.field);
      const vals = numericValues(v, field);
      if (!vals.length)
        return {
          error: `No numeric values for "${field}". Available: ${v.length ? Object.keys(v[0]).join(', ') : 'none'}`,
        };
      const mean = vals.reduce((a, b) => a + b, 0) / vals.length;
      const sorted = [...vals].sort((a, b) => a - b);
      const variance = vals.reduce((a, b) => a + (b - mean) ** 2, 0) / vals.length;
      return {
        field,
        count: vals.length,
        mean: +mean.toFixed(4),
        median: median(sorted),
        std: +Math.sqrt(variance).toFixed(4),
        min: Math.min(...vals),
        max: Math.max(...vals),
      };
    }

    case 'plot_metric_vs_time': {
      const field = resolveField(v, args.metric_field);
      const vals = numericValues(v, field);
      if (!vals.length)
        return {
          error: `No numeric values for "${field}". Available: ${v.length ? Object.keys(v[0]).join(', ') : 'none'}`,
        };
      const dateKey = v[0].publishedAt != null ? 'publishedAt' : 'date';
      const data = v
        .map((vid) => ({
          date: vid.publishedAt || vid.date || '',
          value: parseFloat(vid[field]),
          title: vid.title,
        }))
        .filter((d) => !isNaN(d.value))
        .sort((a, b) => new Date(a.date) - new Date(b.date));
      return {
        _chartType: 'metric_vs_time',
        metricField: field,
        data,
      };
    }

    case 'play_video': {
      const sel = String(args.selector || '').trim().toLowerCase();
      if (!v.length) return { error: 'No channel videos loaded.' };
      let chosen = null;
      if (sel === 'most_viewed' || sel === 'most viewed') {
        chosen = [...v].sort((a, b) => (b.viewCount || 0) - (a.viewCount || 0))[0];
      } else if (sel === 'first' || sel === '1') {
        chosen = v[0];
      } else if (sel === 'second' || sel === '2') {
        chosen = v[1];
      } else if (sel === 'third' || sel === '3') {
        chosen = v[2];
      } else if (/^\d+$/.test(sel)) {
        const idx = parseInt(sel, 10) - 1;
        chosen = v[idx];
      } else {
        const query = sel.replace(/^(play|open|watch)\s+/i, '');
        chosen = v.find((vid) => (vid.title || '').toLowerCase().includes(query));
      }
      if (!chosen)
        return {
          error: `No video matched "${args.selector}". Try "most_viewed", "first", or a word from the video title.`,
        };
      return {
        _displayType: 'play_video',
        videoId: chosen.videoId,
        title: chosen.title,
        thumbnailUrl: chosen.thumbnailUrl || `https://i.ytimg.com/vi/${chosen.videoId}/mqdefault.jpg`,
        url: chosen.videoUrl || `https://www.youtube.com/watch?v=${chosen.videoId}`,
      };
    }

    case 'generateImage':
      return { _needsGenerateImage: true, prompt: args.prompt };

    default:
      return { error: `Unknown tool: ${toolName}` };
  }
}
