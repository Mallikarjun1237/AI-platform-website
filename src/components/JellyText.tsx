import { motion } from "framer-motion";
import { soundEngine } from "../audio/soundEngine";

interface JellyHeadingProps {
  text: string;
  as?: "h1" | "h2" | "h3";
  className?: string;
}

export function JellyHeading({ text, as = "h2", className = "" }: JellyHeadingProps) {
  const words = text.split(" ");
  const Tag = motion[as];

  return (
    <Tag
      initial="hidden"
      whileInView="visible"
      viewport={{ once: false, amount: 0.25 }}
      variants={{
        hidden: {},
        visible: { transition: { staggerChildren: 0.015 } },
      }}
      className={className}
    >
      {words.map((word, wIdx) => (
        <span key={`${word}-${wIdx}`} className="inline-block mr-[0.26em] whitespace-nowrap">
          {Array.from(word).map((char, cIdx) => (
            <motion.span
              key={`${char}-${cIdx}`}
              variants={{
                hidden: { opacity: 0, y: 24, scaleX: 0.75, scaleY: 1.3 },
                visible: {
                  opacity: 1,
                  y: 0,
                  scaleX: 1,
                  scaleY: 1,
                  transition: { type: "spring", stiffness: 420, damping: 16, mass: 0.6 },
                },
              }}
              whileHover={{
                scaleX: 1.24,
                scaleY: 0.76,
                y: 3,
                transition: { type: "spring", stiffness: 520, damping: 10 },
              }}
              onMouseEnter={() => soundEngine.playPop(520 + ((cIdx * 35) % 240))}
              className="inline-block origin-bottom cursor-default select-none"
            >
              {char}
            </motion.span>
          ))}
        </span>
      ))}
    </Tag>
  );
}

interface JellyWordmarkProps {
  word: string;
  className?: string;
}

export function JellyWordmark({ word, className = "" }: JellyWordmarkProps) {
  return (
    <motion.div
      key={word}
      initial={{ scaleX: 1.28, scaleY: 0.72, opacity: 0 }}
      animate={{ scaleX: 1, scaleY: 1, opacity: 0.94 }}
      transition={{ type: "spring", stiffness: 260, damping: 13 }}
      className={`font-display font-bold select-none pointer-events-none leading-none ${className}`}
      style={{ color: "var(--word)" }}
    >
      {Array.from(word).map((ch, idx) => (
        <motion.span
          key={`${word}-${idx}`}
          animate={{
            y: [0, -6, 0],
            scaleY: [1, 1.04, 0.97, 1],
          }}
          transition={{
            duration: 2.6,
            repeat: Infinity,
            delay: idx * 0.08,
            ease: "easeInOut",
          }}
          className="inline-block"
        >
          {ch}
        </motion.span>
      ))}
    </motion.div>
  );
}
