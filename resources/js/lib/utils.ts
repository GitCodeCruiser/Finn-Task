import { InertiaLinkProps } from '@inertiajs/react';
import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

export function toUrl(url: NonNullable<InertiaLinkProps['href']>): string {
    return typeof url === 'string' ? url : url.url;
}

export const CONSENT_KEY = 'cookie_consent_data';
const EXPIRY_DAYS = 30;

export function getValidConsent(): 'accepted' | 'rejected' | null {
    const raw = localStorage.getItem(CONSENT_KEY);
    if (!raw) return null;

    try {
        const data = JSON.parse(raw);
        if (!data.value || !data.timestamp) return null;

        const now = Date.now();
        const expiryMs = EXPIRY_DAYS * 24 * 60 * 60 * 1000;

        // Check if expired
        if (now - data.timestamp > expiryMs) {
            localStorage.removeItem(CONSENT_KEY);
            return null;
        }

        return data.value;
    } catch {
        // If JSON parse fails or data is malformed
        localStorage.removeItem(CONSENT_KEY);
        return null;
    }
}

export function saveConsent(value: 'accepted' | 'rejected') {
    const data = {
        value,
        timestamp: Date.now()
    };
    localStorage.setItem(CONSENT_KEY, JSON.stringify(data));
}
