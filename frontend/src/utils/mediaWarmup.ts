/**
 * Warms up DNS / TLS connection to YouTube, Instagram and media origins
 * so video embeds start playing with near-zero latency.
 */
let warmed = false;

export function warmupMediaOrigins() {
  if (warmed || typeof document === 'undefined') return;
  warmed = true;

  const origins = [
    'https://www.youtube-nocookie.com',
    'https://www.youtube.com',
    'https://i.ytimg.com',
    'https://www.instagram.com',
    'https://res.cloudinary.com',
  ];

  origins.forEach((href) => {
    try {
      const dns = document.createElement('link');
      dns.rel = 'dns-prefetch';
      dns.href = href;
      document.head.appendChild(dns);

      const pre = document.createElement('link');
      pre.rel = 'preconnect';
      pre.href = href;
      pre.crossOrigin = 'anonymous';
      document.head.appendChild(pre);
    } catch {}
  });
}

export function prefetchUrl(url: string) {
  if (typeof document === 'undefined' || !url) return;
  try {
    const existing = document.querySelector(`link[rel="prefetch"][href="${url}"]`);
    if (existing) return;
    const link = document.createElement('link');
    link.rel = 'prefetch';
    link.href = url;
    document.head.appendChild(link);
  } catch {}
}
