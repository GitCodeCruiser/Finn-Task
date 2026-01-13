import { Button } from '@/components/ui/button';
import { getValidConsent } from '@/lib/utils';
import { T } from '@tolgee/react';
import { useEffect, useState } from 'react';

interface CookieBannerProps {
    onAccept: () => void;
    onReject: () => void;
}

export default function CookieBanner({ onAccept, onReject }: CookieBannerProps) {
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        const consent = getValidConsent();
        if (!consent) {
            setIsVisible(true);
        }
    }, []);

    if (!isVisible) return null;

    return (
        <div className="fixed bottom-0 left-0 right-0 bg-background border-t p-4 shadow-lg z-50">
            <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="text-sm text-muted-foreground text-center sm:text-left">
                    <p className="font-medium text-foreground">
                        <T keyName="cookie_banner.title" defaultValue="We use cookies" />
                    </p>
                    <p>
                        <T
                            keyName="cookie_banner.description"
                            defaultValue="We use cookies to enhance your browsing experience and analyze our traffic. Please choose whether you accept our use of tracking cookies."
                        />
                    </p>
                </div>
                <div className="flex gap-2 shrink-0">
                    <Button
                        variant="outline"
                        onClick={() => {
                            onReject();
                            setIsVisible(false);
                        }}
                    >
                        <T keyName="cookie_banner.reject_all" defaultValue="Reject all" />
                    </Button>
                    <Button
                        className="bg-[hsl(232,99%,59%)] hover:bg-[hsl(232,99%,49%)] text-white"
                        onClick={() => {
                            onAccept();
                            setIsVisible(false);
                        }}
                    >
                        <T keyName="cookie_banner.accept_all" defaultValue="Accept all" />
                    </Button>
                </div>
            </div>
        </div>
    );
}
