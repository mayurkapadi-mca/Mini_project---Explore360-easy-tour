import { useEffect } from 'react';

const BACKEND = import.meta.env.VITE_API_BASE || 'http://localhost:5051';

const Lightbox = ({ open, items = [], index = 0, onClose, onPrev, onNext }) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.();
      if (e.key === 'ArrowLeft') onPrev?.();
      if (e.key === 'ArrowRight') onNext?.();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose, onPrev, onNext]);

  if (!open) return null;

  const item = items[index] || {};
  const src = item.url?.startsWith('http') ? item.url : `${BACKEND}${item.url}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
      <div className="relative max-w-4xl w-full bg-transparent">
        <button aria-label="Close" onClick={onClose} className="absolute top-2 right-2 bg-white/90 rounded-full p-2">✕</button>
        <button aria-label="Prev" onClick={onPrev} className="absolute left-2 top-1/2 -translate-y-1/2 bg-white/90 rounded-full p-2">◀</button>
        <button aria-label="Next" onClick={onNext} className="absolute right-2 top-1/2 -translate-y-1/2 bg-white/90 rounded-full p-2">▶</button>

        <div className="w-full h-[60vh] flex items-center justify-center">
          {item.type === 'video' ? (
            <video controls className="max-h-full max-w-full rounded">
              <source src={src} />
            </video>
          ) : (
            <img src={src} alt={item.filename || 'media'} className="max-h-full max-w-full rounded shadow-lg object-contain" />
          )}
        </div>
        {item.caption && (
          <div className="mt-2 text-center text-sm text-white">{item.caption}</div>
        )}
      </div>
    </div>
  );
};

export default Lightbox;
