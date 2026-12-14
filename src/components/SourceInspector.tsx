import { useMemo, useState } from 'react';
import { Check, Copy, FileCode2, FileImage, Film, Music } from 'lucide-react';
import manifest from '../data/projectsManifest.json';

interface ProjectFileEntry {
  path: string;
  size: number;
  binary: boolean;
  content: string | null;
}

type ProjectKey = 'melodyPlayer' | 'natureMoments';

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function getFileIcon(path: string) {
  if (path.endsWith('.mp3')) return <Music className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />;
  if (path.endsWith('.mp4')) return <Film className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />;
  if (path.endsWith('.jpg') || path.endsWith('.png')) {
    return <FileImage className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />;
  }
  return <FileCode2 className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />;
}

export default function SourceInspector() {
  const [activeProject, setActiveProject] = useState<ProjectKey>('melodyPlayer');
  const files = useMemo(
    () => (manifest[activeProject].files as ProjectFileEntry[]),
    [activeProject]
  );

  const defaultPath =
    activeProject === 'melodyPlayer'
      ? 'app/src/main/java/com/melodyplayer/app/MainActivity.kt'
      : 'app/src/main/java/com/naturemoments/app/MainActivity.kt';

  const [selectedPath, setSelectedPath] = useState<string>(defaultPath);
  const [copied, setCopied] = useState(false);

  const activeFile = useMemo(
    () => files.find((f) => f.path === selectedPath) ?? files[0],
    [files, selectedPath]
  );

  const handleSwitchProject = (next: ProjectKey) => {
    setActiveProject(next);
    setSelectedPath(
      next === 'melodyPlayer'
        ? 'app/src/main/java/com/melodyplayer/app/MainActivity.kt'
        : 'app/src/main/java/com/naturemoments/app/MainActivity.kt'
    );
    setCopied(false);
  };

  const handleCopy = async () => {
    if (!activeFile?.content) return;
    await navigator.clipboard.writeText(activeFile.content);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 px-5 py-3.5">
        <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => handleSwitchProject('melodyPlayer')}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              activeProject === 'melodyPlayer'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Melody Player ({manifest.melodyPlayer.files.length} files)
          </button>
          <button
            type="button"
            onClick={() => handleSwitchProject('natureMoments')}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              activeProject === 'natureMoments'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Nature Moments ({manifest.natureMoments.files.length} files)
          </button>
        </div>

        <div className="flex items-center gap-3">
          <span className="hidden font-mono text-xs text-slate-500 sm:inline">
            {activeFile?.path}
          </span>
          {activeFile?.content && (
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                  <span>Copy File</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Split File Tree + Code Viewport */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        <aside className="max-h-[480px] overflow-y-auto border-b border-slate-200 bg-slate-50/70 p-2 lg:col-span-4 lg:border-r lg:border-b-0">
          <div className="space-y-0.5">
            {files.map((file) => {
              const isSelected = file.path === activeFile?.path;
              return (
                <button
                  key={file.path}
                  type="button"
                  onClick={() => {
                    setSelectedPath(file.path);
                    setCopied(false);
                  }}
                  className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition-colors ${
                    isSelected
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-700 hover:bg-slate-200/60'
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-2">
                    {getFileIcon(file.path)}
                    <span className="truncate font-mono text-[11px]">{file.path}</span>
                  </span>
                  <span
                    className={`shrink-0 font-mono text-[10px] tabular-nums ${
                      isSelected ? 'text-slate-300' : 'text-slate-400'
                    }`}
                  >
                    {formatBytes(file.size)}
                  </span>
                </button>
              );
            })}
          </div>
        </aside>

        <div className="max-h-[480px] overflow-auto bg-slate-950 p-5 text-slate-100 lg:col-span-8">
          {activeFile?.content ? (
            <pre className="font-mono text-xs leading-6 whitespace-pre text-slate-200">
              <code>{activeFile.content}</code>
            </pre>
          ) : (
            <div className="flex h-full min-h-[260px] flex-col items-center justify-center text-center">
              <p className="text-sm font-medium text-slate-200">{activeFile?.path}</p>
              <p className="mt-1 font-mono text-xs text-slate-400">
                Bundled binary asset · {formatBytes(activeFile?.size ?? 0)}
              </p>
              {activeFile?.path.endsWith('.mp3') && (
                <audio controls src="/media/melody_ambient.mp3" className="mt-5 w-full max-w-xs" />
              )}
              {activeFile?.path.endsWith('.mp4') && (
                <video
                  controls
                  src="/media/nature_moments.mp4"
                  className="mt-5 aspect-video w-full max-w-md rounded-lg border border-slate-800"
                />
              )}
              {activeFile?.path.endsWith('album_cover.jpg') && (
                <img
                  src="/media/melody_album_cover.jpg"
                  alt="Album cover asset"
                  referrerPolicy="no-referrer"
                  className="mt-5 h-44 w-44 rounded-xl object-cover"
                />
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
