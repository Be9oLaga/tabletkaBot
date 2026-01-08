export {}

declare global {
    interface Window {
        Telegram?: {
            WebApp?: {
                ready(): void;
                expand(): void;
                close(): void;
                colorScheme?: 'light' | 'dark';
                themeParams?: {
                    bg_color?: string;
                    text_color?: string;
                    hint_color?: string;
                    link_color?: string;
                    button_color?: string;
                    button_text_color?: string;
                    secondary_bg_color?: string;
                };
                initData?: string;
                initDataUnsafe?: {
                    user?: {
                        id?: number;
                        first_name?: string;
                        last_name?: string;
                        username?: string;
                        language_code?: string;
                        is_premium?: boolean;
                    };
                    auth_date?: number;
                    hash?: string;
                };
                version?: string;
                platform?: string;
                requestLocation(): void;
                location?: {
                    latitude: number;
                    longitude: number;
                };
                onEvent(eventType: string, eventHandler: () => void): void;
                offEvent(eventType: string, eventHandler: () => void): void;
                sendData(data: string): void;
                LocationManager?: {
                    isInited: boolean;
                    isLocationAvailable: boolean;
                    isAccessRequested: boolean;
                    isAccessGranted: boolean;
                    init(callback?: () => void): LocationManager;
                    getLocation(callback: (location: { latitude: number; longitude: number } | null) => void): LocationManager;
                    openSettings(): LocationManager;
                };
            }
        }
    }
}

interface LocationManager {
    isInited: boolean;
    isLocationAvailable: boolean;
    isAccessRequested: boolean;
    isAccessGranted: boolean;
    init(callback?: () => void): LocationManager;
    getLocation(callback: (location: { latitude: number; longitude: number } | null) => void): LocationManager;
    openSettings(): LocationManager;
}