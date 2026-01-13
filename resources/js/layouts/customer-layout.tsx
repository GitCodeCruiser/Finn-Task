import CookieBanner from '@/components/cookie-banner';
import TrackingScripts from '@/components/tracking-scripts';
import { getValidConsent, saveConsent } from '@/lib/utils';
import { PageProps } from '@/types';
import { usePage } from '@inertiajs/react';
import { PropsWithChildren, useEffect, useState } from 'react';

export default function CustomerLayout({ children }: PropsWithChildren) {
    const { tracking_codes } = usePage<PageProps>().props;
    const [consent, setConsent] = useState<'accepted' | 'rejected' | null>(null);

    useEffect(() => {
        const validConsent = getValidConsent();
        if (validConsent) {
            setConsent(validConsent);
        }
    }, []);

    const handleAccept = () => {
        saveConsent('accepted');
        setConsent('accepted');
    };

    const handleReject = () => {
        saveConsent('rejected');
        setConsent('rejected');
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <main>{children}</main>

            <CookieBanner
                onAccept={handleAccept}
                onReject={handleReject}
            />

            <TrackingScripts
                trackingCodes={tracking_codes || []}
                consent={consent}
            />
        </div>
    );
}
