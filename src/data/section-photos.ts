import { recognitionPhotos } from './recognition-photos';
import { testimonialVideo } from './testimonial-video';
import sections from './drive-sections.json';

type Photo = { name: string; path: string; href?: string };
const photos: Record<keyof typeof sections, Photo[]> = sections;
export const urlFor = (photo: Photo) => import.meta.env.BASE_URL.replace(/\/$/, '') + '/' + photo.path;
export const photoName = (photo: Photo) => photo.name.replace(/\.[^.]+$/, '').replace(/^\d+[-_ ]+/, '').replace(/[-_]+/g, ' ').trim();
export const partners = photos.partners;
export const leaderGroup = photos.leaders.find(photo => photo.name === 'leaders-group.jpg') || {name: 'DSC07460.jpg', path: 'images/drive-new/1da-dehzu28JAzM7D-mFIKCwqbsLlumLW.jpg'};

export function layerPhotos(board: string, layer: string, label: string): Photo[] {
  if (board === '8' && layer === 'event') return photos.events;
  if (board === '8' && layer === 'testimonial') return [testimonialVideo, ...photos.testimonials];
  if (board === '4' && layer.startsWith('card-')) {
    return recognitionPhotos(photos.recognition, Number(layer.slice(5)));
  }
  if ((board === '6' || board === '7') && layer.startsWith('person-')) {
    const person = label.split(' — ')[0].replace(/\s+/g, '').toLowerCase();
    const names = board === '6' && person === 'sheewuen' ? ['sheewuen', 'chow', 'chowsheewuen'] : [person];
    return photos[board === '6' ? 'founders' : 'leaders'].filter(photo => names.includes(photoName(photo).replace(/\s+/g, '').toLowerCase())).slice(0, 1);
  }
  return [];
}
