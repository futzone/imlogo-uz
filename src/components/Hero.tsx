'use client';

import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import clsx from 'clsx';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { LuArrowRight, LuLanguages } from 'react-icons/lu';

import AppStoreButton from './AppStoreButton';
import PlayStoreButton from './PlayStoreButton';
import WindowsButton from './WindowsButton';
import MacButton from './MacButton';
import Badge from './ui/Badge';
import CelebrationBadge from './celebration/CelebrationBadge';
import CelebrationBanner from './celebration/CelebrationBanner';
import Button from './ui/Button';
import LetterField from './hero/LetterField';
import { heroDetails } from '@/data/hero';
import { stats } from '@/data/stats';

const fadeUp = (delay: number) => ({
    initial: { opacity: 0, y: 24 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6, delay, ease: 'easeOut' },
});

// Yangi özbek alifbosi tartibida
const ALPHABET = ['A', 'B', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'X', 'Y', 'Z', 'Ö', 'Ğ', 'Ş', 'Ç'];
// Aylanish (2.8 s) + harfni bemalol o'qib olishga vaqt
const CYCLE_MS = 7000;

// Skrinshot atrofida suzuvchi statistik kartalarning joylashuvi
const floatingCards = [
    'left-0 top-[12%] lg:-left-10 animate-float',
    'right-0 top-[38%] lg:-right-12 animate-float-slow',
    'left-[4%] bottom-[10%] lg:-left-4 animate-float-slow',
];

const Hero: React.FC = () => {
    const reduce = !!useReducedMotion();
    const [letter, setLetter] = useState('A');
    const [autoCycle, setAutoCycle] = useState(true);

    useEffect(() => {
        if (!autoCycle || reduce) return;
        const id = setInterval(() => {
            setLetter(prev => ALPHABET[(ALPHABET.indexOf(prev) + 1) % ALPHABET.length]);
        }, CYCLE_MS);
        return () => clearInterval(id);
    }, [autoCycle, reduce]);

    // Scroll: matn yuqoriga ketib so'nadi, harflar maydoni kattalashadi
    const topRef = useRef<HTMLDivElement | null>(null);
    const { scrollYProgress: heroProgress } = useScroll({ target: topRef, offset: ['start start', 'end start'] });
    const copyY = useTransform(heroProgress, [0, 1], [0, reduce ? 0 : -120]);
    const copyOpacity = useTransform(heroProgress, [0, 0.8], [1, reduce ? 1 : 0]);
    const fieldScale = useTransform(heroProgress, [0, 1], [1, reduce ? 1 : 1.25]);
    const fieldOpacity = useTransform(heroProgress, [0, 1], [1, reduce ? 1 : 0.2]);

    // Scroll: skrinshot 3D qiyalikdan to'g'rilanadi
    const shotRef = useRef<HTMLDivElement | null>(null);
    const { scrollYProgress: shotProgress } = useScroll({ target: shotRef, offset: ['start end', 'center center'] });
    const shotRotate = useTransform(shotProgress, [0, 1], [reduce ? 0 : 24, 0]);
    const shotScale = useTransform(shotProgress, [0, 1], [reduce ? 1 : 0.88, 1]);
    const shotY = useTransform(shotProgress, [0, 1], [reduce ? 0 : 60, 0]);

    return (
        <section id="hero" className="relative overflow-hidden px-5 pb-10">
            {/* Iliq gradient fon — binafsha (yuqori-chap) → sarg'ish */}
            <div className="absolute inset-0 -z-20 hero-gradient" />
            {/* Katak naqsh */}
            <div className="absolute inset-0 -z-10 bg-grid-pattern" />
            {/* Pastga qarab oq rangga o'tish */}
            <div className="absolute inset-x-0 bottom-0 -z-10 h-40 bg-gradient-to-b from-transparent to-background" />

            {/* 1-qism: harflar maydoni ustida sarlavha */}
            <div
                ref={topRef}
                className="relative -mx-5 flex min-h-[100svh] items-center justify-center px-5 pb-16 pt-28 md:pt-32"
            >
                <motion.div className="absolute inset-x-0 top-0 h-[100svh] md:inset-y-0 md:h-auto" style={{ scale: fieldScale, opacity: fieldOpacity }}>
                    <LetterField letter={letter} reducedMotion={reduce} />
                </motion.div>

                <motion.div
                    className="relative z-10 mx-auto max-w-5xl text-center"
                    style={{ y: copyY, opacity: copyOpacity }}
                >
                    {/* Matn o'qilishi uchun yumshoq oq vinyetka (blur filtrsiz — arzon) */}
                    <div aria-hidden className="hero-vignette pointer-events-none absolute -inset-x-6 -inset-y-6 -z-10 md:-inset-x-16" />

                    <motion.div {...fadeUp(0)}>
                        <CelebrationBanner className="mx-auto mb-8 max-w-3xl" />
                        <div className="flex flex-wrap items-center justify-center gap-2">
                            <CelebrationBadge />
                            <Badge pulse className="bg-white/80">{heroDetails.badge}</Badge>
                        </div>
                    </motion.div>

                    <motion.h1
                        className="mx-auto mt-6 max-w-5xl text-4xl font-bold tracking-tight text-balance sm:text-5xl md:text-7xl"
                        {...fadeUp(0.1)}
                    >
                        {heroDetails.heading}{' '}
                        <span className="text-gradient">{heroDetails.headingAccent}</span>
                    </motion.h1>

                    <motion.p className="mx-auto mt-6 max-w-2xl text-base text-muted md:text-lg" {...fadeUp(0.2)}>
                        {heroDetails.subheading}
                    </motion.p>

                    <motion.div className="mt-8 flex flex-wrap justify-center gap-3" {...fadeUp(0.3)}>
                        <Button href={heroDetails.appUrl} size="lg">
                            Brauzerda sinab köriş
                            <LuArrowRight size={18} aria-hidden />
                        </Button>
                        <Button href={heroDetails.translatorUrl} variant="outline" size="lg" className="bg-white/80">
                            <LuLanguages size={18} aria-hidden />
                            Yangi alifbo translatori
                        </Button>
                    </motion.div>

                    <motion.div
                        className="mx-auto mt-6 flex w-full max-w-xs flex-col items-center gap-3 sm:max-w-none sm:flex-row sm:flex-wrap sm:justify-center sm:gap-4"
                        {...fadeUp(0.4)}
                    >
                        <AppStoreButton dark />
                        <PlayStoreButton dark />
                        <WindowsButton dark />
                        <MacButton dark />
                    </motion.div>

                    {/* Alifbo: faqat kompyuterda, ko'zga tashlanmaydigan qator. Bosilsa shu harf hosil bo'ladi */}
                    <motion.div className="mt-10 hidden md:block" {...fadeUp(0.5)}>
                        <div
                            role="group"
                            aria-label="Alifbo harflari"
                            className="mx-auto flex max-w-3xl flex-wrap items-center justify-center gap-x-0.5 opacity-60 transition-opacity duration-300 hover:opacity-100"
                        >
                            {ALPHABET.map(l => {
                                const isActive = letter === l;
                                return (
                                    <button
                                        key={l}
                                        type="button"
                                        aria-pressed={isActive}
                                        aria-label={`${l} harfi`}
                                        onClick={() => {
                                            setLetter(l);
                                            setAutoCycle(false);
                                        }}
                                        className={clsx(
                                            'h-7 w-6 rounded font-mono text-[11px] transition-colors',
                                            isActive
                                                ? 'font-semibold text-primary underline decoration-2 underline-offset-4'
                                                : 'text-muted/70 hover:text-primary'
                                        )}
                                    >
                                        {l}
                                    </button>
                                );
                            })}
                        </div>
                    </motion.div>
                </motion.div>
            </div>

            {/* 2-qism: ilova skrinshoti — scroll bilan 3D qiyalikdan to'g'rilanadi */}
            <div className="relative mx-auto max-w-7xl [perspective:1400px]">
                <motion.div
                    ref={shotRef}
                    className="relative mx-auto max-w-5xl will-change-transform"
                    style={{ rotateX: shotRotate, scale: shotScale, y: shotY, transformOrigin: 'center top' }}
                >
                    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 flex items-center justify-center">
                        <div className="soft-glow absolute h-[90%] w-[90%] rounded-full text-primary opacity-25" />
                        <div className="absolute hidden aspect-square h-[115%] rounded-full border border-dashed border-primary/30 animate-spin-slow md:block" />
                    </div>

                    <Image
                        src={heroDetails.centerImageSrc}
                        width={1100}
                        height={715}
                        sizes="(max-width: 768px) 100vw, 1000px"
                        unoptimized={true}
                        alt="Imlo Go ilovasining boş sahifasi: diktantlar röyxati"
                        className="mx-auto w-full"
                    />

                    {stats.map((stat, index) => (
                        <div
                            key={stat.title}
                            className={`glass absolute hidden items-center gap-3 rounded-2xl px-4 py-3 text-left shadow-glow-soft md:flex ${floatingCards[index]}`}
                        >
                            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-primary/30 bg-primary/10 text-primary">
                                {stat.icon}
                            </span>
                            <span>
                                <span className="block font-mono text-xl font-medium leading-none text-foreground">
                                    {stat.title}
                                </span>
                                <span className="mt-1 block font-mono text-[10px] uppercase tracking-widest text-muted">
                                    {stat.label}
                                </span>
                            </span>
                        </div>
                    ))}
                </motion.div>
            </div>
        </section>
    );
};

export default Hero;
