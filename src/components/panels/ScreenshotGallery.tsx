import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Camera, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { useDashboardStore } from '../../store/dashboardStore';

export default function ScreenshotGallery() {
  const { screenshots } = useDashboardStore();
  const [selected, setSelected] = useState<number | null>(null);

  return (
    <div className="glass flex flex-col h-full" style={{ minHeight: 240 }}>
      <div className="flex items-center gap-2 px-4 py-3 border-b" style={{ borderColor: 'var(--border)' }}>
        <Camera size={15} style={{ color: 'var(--accent-blue)' }} />
        <span className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>Screenshot Gallery</span>
        <span className="text-xs px-2 py-0.5 rounded-full ml-auto" style={{ background: 'var(--bg-secondary)', color: 'var(--text-secondary)' }}>
          {screenshots.length}
        </span>
      </div>
      <div className="flex-1 overflow-y-auto p-3">
        {screenshots.length === 0 ? (
          <div className="flex items-center justify-center h-full text-sm" style={{ color: 'var(--text-muted)' }}>
            No screenshots captured yet
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-2">
            {screenshots.map((src, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                whileHover={{ scale: 1.03 }}
                className="relative cursor-pointer rounded-lg overflow-hidden"
                style={{ aspectRatio: '16/9', background: 'var(--bg-secondary)' }}
                onClick={() => setSelected(i)}
              >
                <img src={src} alt={`Screenshot ${i + 1}`} className="w-full h-full object-cover" />
                <div className="absolute bottom-0 left-0 right-0 py-0.5 text-center"
                  style={{ background: 'rgba(0,0,0,0.5)', fontSize: '10px', color: 'rgba(255,255,255,0.7)' }}>
                  #{i + 1}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Lightbox */}
      <AnimatePresence>
        {selected !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center"
            style={{ background: 'rgba(0,0,0,0.85)' }}
            onClick={() => setSelected(null)}
          >
            <motion.div
              initial={{ scale: 0.85 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.85 }}
              className="relative max-w-4xl w-full mx-4"
              onClick={e => e.stopPropagation()}
            >
              <img src={screenshots[selected]} alt="Screenshot" className="w-full rounded-xl" />
              <button onClick={() => setSelected(null)}
                className="absolute top-3 right-3 p-1.5 rounded-lg"
                style={{ background: 'rgba(0,0,0,0.6)', color: 'white' }}>
                <X size={16} />
              </button>
              <div className="absolute inset-y-0 left-3 flex items-center">
                <button onClick={() => setSelected(Math.max(0, selected - 1))}
                  disabled={selected === 0}
                  className="p-1.5 rounded-lg disabled:opacity-30"
                  style={{ background: 'rgba(0,0,0,0.6)', color: 'white' }}>
                  <ChevronLeft size={18} />
                </button>
              </div>
              <div className="absolute inset-y-0 right-3 flex items-center">
                <button onClick={() => setSelected(Math.min(screenshots.length - 1, selected + 1))}
                  disabled={selected === screenshots.length - 1}
                  className="p-1.5 rounded-lg disabled:opacity-30"
                  style={{ background: 'rgba(0,0,0,0.6)', color: 'white' }}>
                  <ChevronRight size={18} />
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
