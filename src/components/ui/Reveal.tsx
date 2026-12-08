'use client';

import { motion, useReducedMotion } from 'framer-motion';

/**
 * Ko'rinish maydoniga kirganda pastdan silliq chiqib kelish.
 * Faqat transform va opacity ishlatiladi — kuchsiz telefonda ham silliq.
 */
const Reveal: React.FC<React.PropsWithChildren<{ className?: string; delay?: number }>> = ({
    className,
    delay = 0,
    children,
}) => {
    const reduce = useReducedMotion();

    return (
        <motion.div
            className={className}
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 48, scale: 0.97 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
        >
            {children}
        </motion.div>
    );
};

export default Reveal;
