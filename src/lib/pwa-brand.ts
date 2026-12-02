import { accentForeground } from "./appearance";

export function personalizedManifest(origin: string, color: string, icons: { size: number; src: string }[]) {
  return { id: `${origin}/`, name: "IAgenda", short_name: "IAgenda", description: "Compromissos, hidratação, sono e alimentação num só lugar.", lang: "pt-BR", start_url: `${origin}/`, scope: `${origin}/`, display: "standalone", orientation: "portrait", theme_color: color, background_color: color,
    icons: icons.map((icon) => ({ src: icon.src, sizes: `${icon.size}x${icon.size}`, type: "image/png", purpose: "any maskable" })) };
}

function iconPng(color: string, size: number) {
  const canvas = document.createElement("canvas"); canvas.width = size; canvas.height = size;
  const ctx = canvas.getContext("2d"); if (!ctx) return null;
  ctx.scale(size / 512, size / 512);
  ctx.fillStyle = color; ctx.fillRect(0, 0, 512, 512);
  ctx.strokeStyle = accentForeground(color); ctx.fillStyle = accentForeground(color); ctx.lineWidth = 18; ctx.lineCap = "round"; ctx.lineJoin = "round";
  ctx.beginPath(); ctx.roundRect(132, 148, 248, 238, 30); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(132, 214); ctx.lineTo(380, 214); ctx.moveTo(193, 127); ctx.lineTo(193, 172); ctx.moveTo(319, 127); ctx.lineTo(319, 172); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(256, 343); ctx.bezierCurveTo(167, 286, 210, 241, 256, 281); ctx.bezierCurveTo(302, 241, 345, 286, 256, 343); ctx.fill();
  return canvas.toDataURL("image/png");
}

/** Per-document resources only; never store a user's account color on a shared server. */
export function applyPwaBrand(color: string) {
  const icons = [192, 512].flatMap((size) => { const src = iconPng(color, size); return src ? [{ size, src }] : []; });
  const largest = icons.at(-1); if (!largest) return () => {};
  const originals: { link: HTMLLinkElement; href: string }[] = [];
  for (const rel of ["icon", "apple-touch-icon"]) {
    const link = document.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`);
    if (link) { originals.push({ link, href: link.href }); link.href = largest.src; link.type = "image/png"; }
  }
  const manifest = document.querySelector<HTMLLinkElement>('link[rel="manifest"]');
  const originalManifest = manifest?.href;
  const url = URL.createObjectURL(new Blob([JSON.stringify(personalizedManifest(window.location.origin, color, icons))], { type: "application/manifest+json" }));
  if (manifest) manifest.href = url;
  return () => {
    for (const original of originals) if (original.link.href === largest.src) original.link.href = original.href;
    if (manifest?.href === url && originalManifest) manifest.href = originalManifest;
    URL.revokeObjectURL(url);
  };
}