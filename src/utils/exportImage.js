import { toPng } from 'html-to-image';

function isMobileDevice() {
  if (typeof navigator === 'undefined') return false;
  return /Android|iPhone|iPad|iPod/i.test(navigator.userAgent || '');
}

function isInAppWebView() {
  if (typeof navigator === 'undefined') return false;
  return /Instagram|FBAN|FBAV|Line|TikTok/i.test(navigator.userAgent || '');
}

async function dataUrlToFile(dataUrl, filename) {
  const res = await fetch(dataUrl);
  const blob = await res.blob();
  return new File([blob], filename, { type: 'image/png' });
}

function triggerDownload(dataUrl, filename) {
  const link = document.createElement('a');
  link.download = filename;
  link.href = dataUrl;
  document.body.appendChild(link);
  link.click();
  link.remove();
}

export async function exportNodeAsImage(
  node,
  filename,
  shareTitle,
  { preferShare = false } = {}
) {
  if (!node) throw new Error('Elemento no disponible');

  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  const dataUrl = await toPng(node, {
    pixelRatio: 3,
    cacheBust: true,
    skipFonts: true,
    backgroundColor: '#050608',
  });

  const mobile = isMobileDevice();

  // Desktop: always download PNG directly (never invoke Windows/macOS Share sheet)
  if (!mobile) {
    triggerDownload(dataUrl, filename);
    return { mode: 'downloaded', dataUrl };
  }

  // Mobile with preferShare (Story mode): try Web Share API with File first
  if (preferShare) {
    try {
      const file = await dataUrlToFile(dataUrl, filename);
      if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: shareTitle,
          files: [file],
        });
        return { mode: 'shared', dataUrl };
      }
    } catch (err) {
      if (err && err.name === 'AbortError') {
        return { mode: 'cancelled', dataUrl };
      }
    }
  }

  // In-app WebViews (Instagram/FB/TikTok) block <a download>; show long-press preview
  if (isInAppWebView()) {
    return { mode: 'fallback', dataUrl };
  }

  try {
    triggerDownload(dataUrl, filename);
    return { mode: 'downloaded', dataUrl };
  } catch {
    return { mode: 'fallback', dataUrl };
  }
}
