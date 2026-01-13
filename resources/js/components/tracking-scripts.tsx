import { TrackingCode } from '@/types';
import { useEffect } from 'react';

interface TrackingScriptsProps {
    trackingCodes: TrackingCode[];
    consent: 'accepted' | 'rejected' | null;
}

export default function TrackingScripts({ trackingCodes, consent }: TrackingScriptsProps) {
    useEffect(() => {
        if (consent === 'accepted') {
            const injectedScripts: HTMLScriptElement[] = [];

            trackingCodes.forEach((code) => {
                const script = document.createElement('script');
                script.type = 'text/javascript';
                script.innerHTML = code.script;
                script.dataset.trackingId = code.id.toString();

                document.head.appendChild(script);
                injectedScripts.push(script);
            });

            return () => {
                // Cleanup scripts on unmount or when consent changes to avoid duplicates
                injectedScripts.forEach(script => script.remove());
            };
        }
    }, [consent, trackingCodes]);

    return null;
}
