/** Deal photos across three cards without duplicates; group sizes differ by at most one. */
export function recognitionPhotos<T>(photos: T[], slot: number): T[] {
  return photos.filter((_, index) => index % 3 === slot);
}
