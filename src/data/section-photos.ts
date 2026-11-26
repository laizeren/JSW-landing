import sections from './drive-sections.json';

type Photo = { name: string; path: string };
const photos: Record<keyof typeof sections, Photo[]> = sections;
export const urlFor = (photo: Photo) => import.meta.env.BASE_URL.replace(/\/$/, '') + '/' + photo.path;
export const photoName = (photo: Photo) => photo.name.replace(/\.[^.]+$/, '').replace(/^\d+[-_ ]+/, '').replace(/[-_]+/g, ' ').trim();
export const partners = photos.partners;

export function layerPhotos(board: string, layer: string, label: string): Photo[] {
  if (board === '8' && layer === 'event') return photos.events;
  if (board === '8' && layer === 'testimonial') return photos.testimonials;
  if (board === '4' && layer.startsWith('card-')) {
    const slot = Number(layer.slice(5)) + 1;
    return photos.recognition.filter(photo => Number(photo.name.match(/^\d+/)?.[0]) === slot).slice(0, 1);
  }
  if ((board === '6' || board === '7') && layer.startsWith('person-')) {
    const person = label.split(' — ')[0].replace(/\s+/g, '').toLowerCase();
    const names = board === '6' && person === 'sheewuen' ? ['sheewuen', 'chow', 'chowsheewuen'] : [person];
    return photos[board === '6' ? 'founders' : 'leaders'].filter(photo => names.includes(photoName(photo).replace(/\s+/g, '').toLowerCase())).slice(0, 1);
  }
  return [];
}
