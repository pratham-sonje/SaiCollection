import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Info } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export default function Toast() {
  const { toast } = useStore();

  return (
    <AnimatePresence>
      {toast && (
        <motion.div
          key={toast.id}
          initial={{ opacity: 0, y: 24, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 16, scale: 0.95 }}
          className="fixed bottom-5 right-5 z-50 max-w-sm rounded-xl bg-[#111111] text-[#F7F6F2] dark:bg-[#F7F6F2] dark:text-[#111111] px-4 py-3 shadow-2xl border border-[#C6A46C]/40 flex items-center gap-3"
        >
          {toast.type === 'info' ? (
            <Info className="w-4 h-4 text-[#C6A46C] shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 text-[#C6A46C] shrink-0" />
          )}
          <p className="text-xs sm:text-sm font-medium">{toast.message}</p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
