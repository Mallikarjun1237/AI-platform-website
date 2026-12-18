import { AnimatePresence, motion } from "framer-motion";

interface Props {
  wipeKey: number;
  color: string;
}

export function BlobWipe({ wipeKey, color }: Props) {
  if (wipeKey === 0) return null;
  return (
    <AnimatePresence>
      <motion.div
        key={wipeKey}
        initial={{ scale: 0, opacity: 0.95 }}
        animate={{ scale: 22, opacity: 0 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
        style={{ backgroundColor: color }}
        className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-36 h-36 rounded-full pointer-events-none z-40"
      />
    </AnimatePresence>
  );
}
