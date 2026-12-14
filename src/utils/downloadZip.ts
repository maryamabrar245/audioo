import JSZip from 'jszip';
import manifest from '../data/projectsManifest.json';

interface ManifestFile {
  path: string;
  size: number;
  binary: boolean;
  content: string | null;
}

export type DownloadTarget =
  | 'melodyPlayer'
  | 'natureMoments'
  | 'melodyVercel'
  | 'natureVercel';

const FILE_CONFIG: Record<DownloadTarget, { url: string; filename: string }> = {
  melodyPlayer: {
    url: manifest.melodyPlayer.zipUrl,
    filename: 'MelodyPlayer_AndroidStudio.zip',
  },
  natureMoments: {
    url: manifest.natureMoments.zipUrl,
    filename: 'NatureMoments_AndroidStudio.zip',
  },
  melodyVercel: {
    url: '/downloads/MelodyPlayer_Web_Vercel.zip',
    filename: 'MelodyPlayer_Web_Vercel.zip',
  },
  natureVercel: {
    url: '/downloads/NatureMoments_Web_Vercel.zip',
    filename: 'NatureMoments_Web_Vercel.zip',
  },
};

function triggerBlobDownload(blob: Blob, filename: string) {
  const objectUrl = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = objectUrl;
  anchor.download = filename;
  anchor.style.display = 'none';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 15000);
}

async function buildAndroidZipInBrowser(projectKey: 'melodyPlayer' | 'natureMoments'): Promise<Blob> {
  const zip = new JSZip();
  const rootName = projectKey === 'melodyPlayer' ? 'MelodyPlayer' : 'NatureMoments';
  const root = zip.folder(rootName);
  if (!root) {
    throw new Error('Could not initialize ZIP archive.');
  }

  const files = manifest[projectKey].files as ManifestFile[];
  for (const file of files) {
    if (!file.binary && file.content !== null) {
      root.file(file.path, file.content);
    }
  }

  if (projectKey === 'melodyPlayer') {
    const [mp3Res, coverRes] = await Promise.all([
      fetch('/media/melody_ambient.mp3'),
      fetch('/media/melody_album_cover.jpg'),
    ]);
    if (mp3Res.ok) {
      root.file('app/src/main/res/raw/melody_ambient.mp3', await mp3Res.arrayBuffer());
    }
    if (coverRes.ok) {
      root.file('app/src/main/res/drawable/album_cover.jpg', await coverRes.arrayBuffer());
    }
  } else {
    const mp4Res = await fetch('/media/nature_moments.mp4');
    if (mp4Res.ok) {
      root.file('app/src/main/res/raw/nature_moments.mp4', await mp4Res.arrayBuffer());
    }
  }

  return zip.generateAsync({ type: 'blob', compression: 'DEFLATE' });
}

export async function downloadProjectZip(target: DownloadTarget): Promise<void> {
  const { url, filename } = FILE_CONFIG[target];

  try {
    const response = await fetch(url, { cache: 'no-store' });
    const contentType = response.headers.get('content-type') || '';
    if (response.ok && !contentType.includes('text/html')) {
      const blob = await response.blob();
      if (blob.size > 10000) {
        triggerBlobDownload(blob, filename);
        return;
      }
    }
  } catch {
    // Fall through to client-side fallback when available
  }

  if (target === 'melodyPlayer' || target === 'natureMoments') {
    const fallbackBlob = await buildAndroidZipInBrowser(target);
    triggerBlobDownload(fallbackBlob, filename);
    return;
  }

  throw new Error(`Unable to fetch ${filename}`);
}
