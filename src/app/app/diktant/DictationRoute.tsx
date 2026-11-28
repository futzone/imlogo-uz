'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect } from 'react';

import DictationSession from '@/components/app/dictation/DictationSession';

/** Diktant identifikatori manzildagi `?id=`, ovoz esa `?ovoz=ayol` parametridan olinadi. */
export default function DictationRoute() {
    const router = useRouter();
    const params = useSearchParams();
    const id = params.get('id');
    const voice = params.get('ovoz') === 'ayol' ? 'ayol' : 'erkak';

    useEffect(() => {
        if (!id) router.replace('/app');
    }, [id, router]);

    return id ? <DictationSession key={id} id={id} voice={voice} /> : null;
}
