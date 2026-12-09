import { recognitionPhotos } from '../data/recognition-photos';
import { testimonialVideoSlide } from '../data/testimonial-video';
type Photo = { id: string; name: string; src: string };
const aliases: Record<string, string[]> = {
  'Joey Lai': ['joey', '1sCMa2NM4-kYg-Oh4JGozgp0t3ZXZbeOf'],
  'Shee Wuen': ['shee', '1xfmOsCwZuefVzwAo68pbMm4yAxG40q8w'],
  'Jason Chia': ['jason'], 'Dexmond Wong': ['dexmond'],
  'Macso Chow': ['macso'], 'Bionn Yu': ['bionn'],
  'Leaders of JSW': ['dsc07460', '1da-dehzu28JAzM7D-mFIKCwqbsLlumLW'],
};
const match = (photos: Photo[], name: string) => photos.find(photo =>
  (aliases[name] || [name.toLowerCase()]).some(alias => photo.id === alias || photo.name.toLowerCase().includes(alias)));
// GitHub Pages cannot execute the Drive Worker. Reuse our existing public service.
const mediaOrigin = ['jswadvisory.co', 'www.jswadvisory.co'].includes(location.hostname)
  ? 'https://jsw-advisory-client-preview.pages.dev' : location.origin;
async function refresh() {
  if (document.hidden) return;
  await Promise.allSettled(['events', 'testimonials', 'founders', 'leaders', 'recognition'].map(async section => {
    const response = await fetch(`${mediaOrigin}/api/drive/${section}`);
    if (!response.ok) return; // Retain bundled photos during outages or before activation.
    const photos: Photo[] = await response.json();
    photos.forEach(photo => { photo.src = new URL(photo.src, mediaOrigin).href; });
    if (!photos.length) return;
    document.querySelectorAll<HTMLButtonElement>(`[data-live-section="${section}"]`).forEach(trigger => {
      let selected = photos;
      if (trigger.dataset.livePerson) {
        const photo = match(photos, trigger.dataset.livePerson);
        selected = photo ? [photo] : [];
      }
      if (trigger.dataset.liveSlot) {
        selected = recognitionPhotos(photos, Number(trigger.dataset.liveSlot) - 1);
      }
      if (!selected.length) return;
      const slides: {src: string; alt: string; href?: string}[] = selected.map(photo => ({src: photo.src, alt: photo.name.replace(/\.[^.]+$/, '')}));
      if (section === 'testimonials') slides.unshift(testimonialVideoSlide);
      const signature = JSON.stringify(slides);
      if (trigger.dataset.liveSignature === signature) return;
      trigger.dataset.liveSignature = signature;
      trigger.dispatchEvent(new CustomEvent('gallery:update', {detail: slides}));
    });
    if (section === 'leaders') {
      document.querySelectorAll<HTMLButtonElement>('.mobile-leaders-choices button').forEach(button => {
        const selected = match(photos, button.dataset.name!);
        if (!selected || button.dataset.image === selected.src) return;
        button.dataset.image = selected.src;
        button.querySelector('img')!.src = selected.src;
        if (button.getAttribute('aria-pressed') === 'true') document.querySelector<HTMLImageElement>('.mobile-leaders-photo')!.src = selected.src;
      });
    }
  }));
}
refresh();
setInterval(refresh, 60_000);
document.addEventListener('visibilitychange', refresh);
