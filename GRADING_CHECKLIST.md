# HW5 Grading Checklist (100 Points)

Use this to verify each requirement before submission.

---

## 1. Chat personalization (10 pts)
**Requirement:** First Name and Last Name added to Create Account form, saved in database, and used in chat context.

| Check | Location |
|-------|----------|
| ✅ First Name and Last Name in Create Account form | `src/components/Auth.js` — inputs with placeholder "First Name" / "Last Name" |
| ✅ Saved in database | `server/index.js` — POST /api/users stores `firstName`, `lastName`; login returns them |
| ✅ Used in chat context | `src/services/gemini.js` — `buildSystemInstruction(rawPrompt, userContext)` injects user name; `src/App.js` passes `firstName`/`lastName` to Chat; Chat passes `userContext` to all gemini calls |

---

## 2. YouTube Channel Data Download Tab (20 pts)
**Requirement:** Tab functional with URL input, max videos field, progress bar, and JSON download.

| Check | Location |
|-------|----------|
| ✅ Tab "YouTube Channel Download" after login | `src/App.js` — tab nav; `src/components/YouTubeChannelDownload.js` |
| ✅ URL input | `YouTubeChannelDownload.js` — channelUrl state, input type="url" |
| ✅ Max videos field (default 10, max 100) | Same file — maxVideos state, input type="number" min={1} max={100} |
| ✅ Progress bar while downloading | Same file — `youtube-progress-wrap` / `youtube-progress-bar` during loading |
| ✅ JSON download | Same file — "Download JSON file" button, `handleDownloadJson()` |

---

## 3. JSON chat input (10 pts)
**Requirement:** User can drag JSON into chat; it loads into context and is available for code execution. Described in prompt_chat.txt.

| Check | Location |
|-------|----------|
| ✅ Drag JSON into chat | `src/components/Chat.js` — handleDrop/handleFileSelect accept .json; parse and set sessionChannelVideos |
| ✅ Loads into context | Chat.js — jsonPrefix and sessionChannelVideos passed to Gemini when channel data loaded |
| ✅ Available for code/tools | youtubeTools execute on sessionChannelVideos (plot_metric_vs_time, play_video, compute_stats_json) |
| ✅ Described in prompt | `public/prompt_chat.txt` — "When a user drags a JSON file into the chat, it loads into the conversation context and is available for code execution and for all your analysis tools" |

---

## 4. Chat Tool: generateImage (10 pts)
**Requirement:** Image generation from text prompt and anchor image works; images display in chat with download and lightbox. Described in prompt_chat.txt.

| Check | Location |
|-------|----------|
| ✅ Tool name exactly `generateImage` | `src/services/youtubeTools.js` — YOUTUBE_TOOL_DECLARATIONS name: 'generateImage' |
| ✅ Text prompt + anchor image | Chat.js — executeYouTubeFn calls /api/generate-image with prompt + capturedImages[0]; server uses anchor in request |
| ✅ Display in chat | Chat.js — toolCalls with result._displayType === 'generated_image' render img + actions |
| ✅ Download | Chat.js — Download link with download="generated-image.png" |
| ✅ Lightbox (enlarge) | Chat.js — setEnlargedImage; modal with enlarged image and close |
| ✅ Described in prompt | prompt_chat.txt — generateImage paragraph including "download button and a lightbox (click to enlarge)" |

---

## 5. Chat Tool: plot_metric_vs_time (15 pts)
**Requirement:** Plot metric vs time tool works with channel JSON; chart is React component in chat with enlarge and download. Described in prompt_chat.txt.

| Check | Location |
|-------|----------|
| ✅ Tool name exactly `plot_metric_vs_time` | youtubeTools.js — name: 'plot_metric_vs_time' |
| ✅ Works with channel JSON | youtubeTools.js — executeYouTubeTool(..., { videos }) returns _chartType: 'metric_vs_time', data sorted by date |
| ✅ React component in chat | `src/components/MetricVsTimeChart.js` — LineChart (recharts); Chat.js renders it for m.charts with _chartType === 'metric_vs_time' |
| ✅ Enlarge | MetricVsTimeChart.js — click opens modal (enlarged view) |
| ✅ Download | MetricVsTimeChart.js — "Download CSV" button |
| ✅ Described in prompt | prompt_chat.txt — "plot_metric_vs_time" paragraph |

---

## 6. Chat Tool: play_video (15 pts)
**Requirement:** Play video tool shows video title and thumbnail; click opens in new tab. Described in prompt_chat.txt.

| Check | Location |
|-------|----------|
| ✅ Tool name exactly `play_video` | youtubeTools.js — name: 'play_video' |
| ✅ Shows title and thumbnail | youtubeTools.js — returns _displayType: 'play_video' with title, thumbnailUrl; Chat.js renders .play-video-card with img + title |
| ✅ Click opens in new tab | Chat.js — onClick={() => window.open(v.url, '_blank')} |
| ✅ Described in prompt | prompt_chat.txt — "play_video" paragraph |

---

## 7. Chat Tool: compute_stats_json (10 pts)
**Requirement:** Stats tool computes mean, median, std, min, max for numeric fields in channel JSON. Described in prompt_chat.txt.

| Check | Location |
|-------|----------|
| ✅ Tool name exactly `compute_stats_json` | youtubeTools.js — name: 'compute_stats_json' |
| ✅ mean, median, std, min, max | youtubeTools.js — executeYouTubeTool case 'compute_stats_json' returns all five |
| ✅ For numeric fields in channel JSON | Uses sessionChannelVideos; resolveField for column name |
| ✅ Described in prompt | prompt_chat.txt — "compute_stats_json" paragraph |

---

## 8. Prompt engineering (5 pts)
**Requirement:** System prompt tells the AI it is a YouTube analyze assistant, will receive JSON files of channel data, and has tools to analyze data and generate content.

| Check | Location |
|-------|----------|
| ✅ YouTube analyze assistant | prompt_chat.txt — "You are a YouTube analyze assistant" |
| ✅ Will receive JSON files of channel data | prompt_chat.txt — "You will receive JSON files of YouTube channel data" + drag/load into context |
| ✅ Has tools to analyze data and generate content | prompt_chat.txt — "you have tools to analyze that data and generate content (including images and charts)" + all four tools listed |

---

## 9. Proper Submission (5 pts)
**Requirement:** Code is pushed to GitHub and the URL is submitted to the assignment on Canvas.

| Check | Action |
|-------|--------|
| ⬜ Push code to GitHub | `git add .` → `git commit -m "HW5 complete"` → `git push origin main` (or your branch) |
| ⬜ Submit repo URL on Canvas | Copy the GitHub repo URL and submit it in the HW5 assignment on Canvas |

---

**Total: 100 points.** All items 1–8 are implemented in code and prompt; item 9 is your submission step.
