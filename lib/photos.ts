import type { PhotoKey } from './types';

/**
 * Demo post photos, shipped in the app (assets/demo-*.jpg).
 *
 * Exact files, one per subject:
 * - assets/demo-city-sunset.jpg
 * - assets/demo-coffee.jpg
 * - assets/demo-hike.jpg
 * - assets/demo-dog.jpg
 * - assets/demo-desk.jpg
 * - assets/demo-beach.jpg
 *
 * At build time only city-sunset, coffee, hike and dog were present in
 * assets/; desk and beach landed while the build was running and were
 * wired in immediately after (see the require() map below) — all six
 * posts now show real photos. The gradient tile fallback remains for
 * any photo whose file is ever absent again (never a broken image,
 * never a failed build).
 */
const DEMO_PHOTOS: Partial<Record<PhotoKey, number>> = {
  'demo-city-sunset': require('../assets/demo-city-sunset.jpg'),
  'demo-coffee': require('../assets/demo-coffee.jpg'),
  'demo-hike': require('../assets/demo-hike.jpg'),
  'demo-dog': require('../assets/demo-dog.jpg'),
  'demo-desk': require('../assets/demo-desk.jpg'),
  'demo-beach': require('../assets/demo-beach.jpg'),
};

/** Gradient tile colours per photo, used when the photo file is absent. */
export const PHOTO_GRADIENTS: Record<PhotoKey, [string, string]> = {
  'demo-city-sunset': ['#F97316', '#7C3AED'],
  'demo-coffee': ['#92400E', '#312E81'],
  'demo-hike': ['#059669', '#1E1B4B'],
  'demo-dog': ['#E11D74', '#7C3AED'],
  'demo-desk': ['#06B6D4', '#312E81'],
  'demo-beach': ['#0EA5E9', '#F59E0B'],
};

/** Short label shown on a gradient fallback tile. */
export const PHOTO_LABELS: Record<PhotoKey, string> = {
  'demo-city-sunset': 'City sunset',
  'demo-coffee': 'Coffee time',
  'demo-hike': 'Trail day',
  'demo-dog': 'Good boy',
  'demo-desk': 'Desk setup',
  'demo-beach': 'Beach day',
};

/** Bundled image source for a demo photo key, or null when the file is absent. */
export function demoPhotoSource(photoKey: PhotoKey): number | null {
  return DEMO_PHOTOS[photoKey] ?? null;
}
