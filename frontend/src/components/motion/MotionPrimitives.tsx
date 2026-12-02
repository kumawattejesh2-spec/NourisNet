import { ReactNode } from "react";
import { motion, useReducedMotion, HTMLMotionProps } from "framer-motion";
import { Leaf } from "lucide-react";

const EASE_SMOOTH: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function RevealOnScroll({
  children,
  delay = 0,
  y = 16,
  className = ""
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}) {
  const reduced = useReducedMotion();

  if (reduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.55, delay, ease: EASE_SMOOTH }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerContainer({
  children,
  className = "",
  staggerDelay = 0.06
}: {
  children: ReactNode;
  className?: string;
  staggerDelay?: number;
}) {
  const reduced = useReducedMotion();

  if (reduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.08 }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: staggerDelay
          }
        }
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({ children, className = "" }: { children: ReactNode; className?: string }) {
  const reduced = useReducedMotion();

  if (reduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 14 },
        visible: {
          opacity: 1,
          y: 0,
          transition: { duration: 0.45, ease: EASE_SMOOTH }
        }
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function HoverCard({
  children,
  className = "",
  ...rest
}: { children: ReactNode; className?: string } & HTMLMotionProps<"div">) {
  const reduced = useReducedMotion();

  return (
    <motion.div
      whileHover={reduced ? undefined : { y: -2, transition: { duration: 0.2, ease: "easeOut" } }}
      className={className}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

export function PageTransition({ children, className = "" }: { children: ReactNode; className?: string }) {
  const reduced = useReducedMotion();

  if (reduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.32, ease: EASE_SMOOTH }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function NourishLoader({ label = "Loading NourishNet..." }: { label?: string }) {
  const reduced = useReducedMotion();

  return (
    <div className="flex flex-col items-center justify-center py-16 gap-3.5" role="status" aria-live="polite">
      <motion.div
        animate={reduced ? undefined : { scale: [1, 1.06, 1], opacity: [0.85, 1, 0.85] }}
        transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
        className="w-11 h-11 rounded-2xl bg-[#123B2A] text-[#B8E6C8] grid place-items-center shadow-[0_12px_30px_rgba(18,59,42,0.22)] border border-[#16865A]/40"
      >
        <Leaf size={20} />
      </motion.div>
      <p className="text-xs font-medium tracking-wide text-[#6C7B72]">{label}</p>
    </div>
  );
}
