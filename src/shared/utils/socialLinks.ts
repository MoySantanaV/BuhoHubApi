export type SocialNetwork = 'facebook' | 'instagram' | 'linkedin';

export const SOCIAL_NETWORKS: SocialNetwork[] = ['facebook', 'instagram', 'linkedin'];

// Dominios de cada red (y sus acortadores oficiales); los subdominios (m., www., mx.) cuentan
const NETWORK_DOMAINS: Record<SocialNetwork, string[]> = {
    facebook: ['facebook.com', 'fb.com', 'fb.me'],
    instagram: ['instagram.com', 'instagr.am'],
    linkedin: ['linkedin.com', 'lnkd.in'],
};

// Otras redes y mensajería: tampoco pueden ir en el campo "sitio web"
const OTHER_SOCIAL_DOMAINS = [
    'twitter.com',
    'x.com',
    'tiktok.com',
    'youtube.com',
    'youtu.be',
    'threads.net',
    'threads.com',
    'pinterest.com',
    'snapchat.com',
    'reddit.com',
    'wa.me',
    'whatsapp.com',
    't.me',
    'telegram.me',
    'telegram.org',
];

export const SOCIAL_LABEL: Record<SocialNetwork, string> = {
    facebook: 'Facebook',
    instagram: 'Instagram',
    linkedin: 'LinkedIn',
};

const MAX_URL_LENGTH = 200;

const matchesDomain = (hostname: string, domains: string[]): boolean =>
    domains.some((domain) => hostname === domain || hostname.endsWith(`.${domain}`));

const parseUrl = (raw: string, allowBare: boolean): URL | null => {
    const value = raw.trim();
    if (!value || value.length > MAX_URL_LENGTH || /\s/.test(value)) return null;
    // Sin "https://" (lo más común al copiar de la app): se completa antes de validar
    const withProtocol = allowBare && !/^[a-z][a-z0-9+.-]*:/i.test(value) ? `https://${value}` : value;
    try {
        const url = new URL(withProtocol);
        if (url.protocol !== 'https:' && url.protocol !== 'http:') return null;
        // Un enlace con usuario y contraseña escondidos suele ser para engañar
        if (url.username || url.password) return null;
        return url;
    } catch {
        return null;
    }
};

/** ¿El enlace es de alguna red social o de mensajería? */
export const isSocialUrl = (raw: string): boolean => {
    const url = parseUrl(raw, true);
    if (!url) return false;
    const hostname = url.hostname.toLowerCase();
    return (
        matchesDomain(hostname, OTHER_SOCIAL_DOMAINS) ||
        SOCIAL_NETWORKS.some((network) => matchesDomain(hostname, NETWORK_DOMAINS[network]))
    );
};

/**
 * Valida el enlace de una red: tiene que ser de esa red y llevar un perfil o página (no solo el
 * dominio). Devuelve el enlace limpio con https, o null si no sirve.
 */
export const parseSocialUrl = (network: SocialNetwork, raw: string): string | null => {
    const url = parseUrl(raw, true);
    if (!url || !matchesDomain(url.hostname.toLowerCase(), NETWORK_DOMAINS[network])) return null;
    if (url.pathname.replace(/\//g, '') === '' && !url.search) return null;
    url.protocol = 'https:';
    url.hash = '';
    return url.href;
};
