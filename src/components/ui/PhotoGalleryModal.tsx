import { Download, Images, Trash2, X } from 'lucide-react';
import type { CapturedPhoto } from '../../types/game';

interface PhotoGalleryModalProps {
  photos: CapturedPhoto[];
  onDelete: (id: string) => void;
  onClose: () => void;
}

export function PhotoGalleryModal({ photos, onDelete, onClose }: PhotoGalleryModalProps) {
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/80 p-3 sm:p-8 touch-manipulation">
      <div className="flex max-h-[90dvh] sm:max-h-[86vh] w-full max-w-4xl flex-col rounded-md border border-[#f2b866]/45 bg-[#171210] shadow-2xl">
        <div className="flex items-center justify-between gap-2 border-b border-[#f2b866]/20 px-4 py-3 sm:px-5 sm:py-3.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <Images className="h-5 w-5 text-[#f2b866] shrink-0" />
            <div className="min-w-0">
              <h2 className="truncate text-xs sm:text-sm font-bold tracking-[0.16em] text-[#faf6f0] uppercase">
                Jaipurverse Photo Gallery
              </h2>
              <p className="text-[11px] text-[#faf6f0]/65">
                {photos.length} {photos.length === 1 ? 'photograph' : 'photographs'} captured from Pink City viewpoints
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-9 sm:h-auto items-center gap-1 rounded border border-[#f2b866]/30 bg-[#231b18] px-3 py-1.5 text-xs font-medium text-[#faf6f0] hover:text-[#f2b866] cursor-pointer shrink-0"
          >
            <X className="h-4 w-4" />
            <span>Close</span>
          </button>
        </div>

        <div className="overflow-y-auto p-3.5 sm:p-5">
          {photos.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-14 text-center">
              <Images className="h-10 w-10 text-[#f2b866]/40 mb-3" />
              <p className="text-sm font-medium text-[#faf6f0]/85">No photographs captured yet</p>
              <p className="mt-1 max-w-md text-xs text-[#faf6f0]/60">
                Visit any of Jaipur’s 7 photography viewpoints (Amer Fort, Maota Lake, Hawa Mahal, Statue Circle, Raj Mandir, Patrika Gate, or GT–WTP Plaza) and press E to frame your shot.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {photos.map((photo) => (
                <div
                  key={photo.id}
                  className="overflow-hidden rounded-md border border-[#f2b866]/25 bg-[#110d0b]"
                >
                  <img
                    src={photo.dataUrl}
                    alt={photo.title}
                    className="aspect-video w-full object-cover"
                  />
                  <div className="flex items-center justify-between px-3.5 py-2.5">
                    <div>
                      <div className="text-xs font-semibold text-[#faf6f0]">{photo.title}</div>
                      <div className="text-[10px] text-[#f2b866]/80 uppercase tracking-wider">
                        {photo.timeOfDay} · {photo.timestamp}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <a
                        href={photo.dataUrl}
                        download={`jaipurverse-${photo.id}.jpg`}
                        title="Download Photo"
                        className="rounded border border-[#f2b866]/30 bg-[#1e1714] p-1.5 text-[#f2b866] hover:bg-[#2b211c]"
                      >
                        <Download className="h-3.5 w-3.5" />
                      </a>
                      <button
                        type="button"
                        onClick={() => onDelete(photo.id)}
                        title="Delete Photo"
                        className="rounded border border-white/15 bg-[#1e1714] p-1.5 text-[#e07a5f] hover:bg-[#2b211c] cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
