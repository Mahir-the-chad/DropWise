import {FALLBACK_VIDEO_POSTER} from '../data/initialData';

/**
 * Compresses an uploaded image file onto an offscreen HTML5 canvas
 * (max width 500px, JPEG 0.65 quality) so localStorage stays lean and crash-free.
 */
export async function compressImageFile(
  file: File,
  maxWidth = 500,
  quality = 0.65
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Could not decode image file.'));
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const targetW = Math.max(1, Math.round(img.width * scale));
        const targetH = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas 2D context unavailable.'));
          return;
        }
        ctx.drawImage(img, 0, 0, targetW, targetH);
        const compressed = canvas.toDataURL('image/jpeg', quality);
        resolve(compressed);
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Extracts a lightweight compressed JPEG poster frame from a video ObjectURL
 * so persisted ticket cards retain a crisp visual preview across page reloads,
 * while live video playback uses URL.createObjectURL(file) in memory.
 */
export async function extractVideoPoster(
  objectUrl: string,
  maxWidth = 500,
  quality = 0.65
): Promise<string> {
  return new Promise((resolve) => {
    const video = document.createElement('video');
    video.muted = true;
    video.playsInline = true;
    video.preload = 'metadata';

    let settled = false;
    const finish = (dataUrl: string) => {
      if (settled) return;
      settled = true;
      video.pause();
      video.removeAttribute('src');
      video.load();
      resolve(dataUrl);
    };

    const timeout = window.setTimeout(() => {
      finish(FALLBACK_VIDEO_POSTER);
    }, 3000);

    video.onloadeddata = () => {
      try {
        video.currentTime = Math.min(0.25, video.duration || 0);
      } catch {
        // Fallback if seek fails
      }
    };

    video.onseeked = () => {
      window.clearTimeout(timeout);
      try {
        const vw = video.videoWidth || 600;
        const vh = video.videoHeight || 450;
        const scale = vw > maxWidth ? maxWidth / vw : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(vw * scale));
        canvas.height = Math.max(1, Math.round(vh * scale));
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          finish(canvas.toDataURL('image/jpeg', quality));
          return;
        }
      } catch {
        // Ignore cross-codec frame read issues
      }
      finish(FALLBACK_VIDEO_POSTER);
    };

    video.onerror = () => {
      window.clearTimeout(timeout);
      finish(FALLBACK_VIDEO_POSTER);
    };

    video.src = objectUrl;
  });
}

export function formatNumberIN(value: number): string {
  return new Intl.NumberFormat('en-IN').format(Math.round(value));
}

export function formatDuration(totalMinutes: number): string {
  const mins = Math.max(1, Math.round(totalMinutes));
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}

export function formatRelativeTime(isoString: string, nowMs = Date.now()): string {
  const diffMs = Math.max(0, nowMs - new Date(isoString).getTime());
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ${mins % 60}m ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

export function formatTimeShort(isoString: string): string {
  const d = new Date(isoString);
  return d.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}
