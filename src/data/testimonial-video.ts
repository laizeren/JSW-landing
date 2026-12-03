export const testimonialVideo = {
  name: 'Watch testimonial on Instagram',
  path: 'images/gallery-video-placeholder.jpg',
  href: 'https://www.instagram.com/reels/DblJxs2zwct/',
};
export const testimonialVideoSlide = {
  src: import.meta.env.BASE_URL.replace(/\/$/, '') + '/' + testimonialVideo.path,
  alt: testimonialVideo.name,
  href: testimonialVideo.href,
};
