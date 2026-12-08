'use client';

import { motion, useScroll, useSpring } from 'framer-motion';

/** Sahifa tepasidagi ingichka scroll ko'rsatkichi (faqat transform — arzon). */
const ScrollProgress: React.FC = () => {
    const { scrollYProgress } = useScroll();
    const scaleX = useSpring(scrollYProgress, { stiffness: 200, damping: 30, restDelta: 0.001 });

    return (
        <motion.div
            aria-hidden
            className="fixed inset-x-0 top-0 z-[60] h-[3px] origin-left bg-brand-gradient"
            style={{ scaleX }}
        />
    );
};

export default ScrollProgress;
