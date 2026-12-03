export const INSTAGRAM_URL = 'https://www.instagram.com/bridge.ofhope.foundation/';
export const INSTAGRAM_HANDLE = '@bridge.ofhope.foundation';

export interface InstagramPost {
  /** The code in the post's address: instagram.com/p/<code>/ or instagram.com/reel/<code>/. */
  code: string;
  type: 'p' | 'reel';
  /** What the post says or shows, for screen readers and image search. */
  alt: string;
  width: number;
  height: number;
}

/**
 * Posts shown on the Gallery page. The pictures are copies in public/assets/instagram/<code>.jpg
 * (Instagram's own image links expire), so new posts don't appear by themselves: save the picture
 * there and add a line here. These are designed posters, so don't present them as photos of our
 * work, and leave out pictures of events that did not happen.
 */
export const INSTAGRAM_POSTS: InstagramPost[] = [
  { code: 'DgH5y7GBAgy', type: 'reel', alt: 'Reel: people with visual impairments have dreams, just like everyone else', width: 360, height: 640 },
  { code: 'Df1VI_WT0v9', type: 'p', alt: 'Poster: every student deserves a fair start', width: 640, height: 640 },
  { code: 'Df6RGKozf5x', type: 'p', alt: "Poster for International Men's Day: behind every strong man is a heart that needs care too", width: 512, height: 640 },
  { code: 'DftYJj4TbWW', type: 'p', alt: "Children's Day poster: every child deserves a good childhood", width: 640, height: 640 },
  { code: 'DfEdqDGiM6k', type: 'p', alt: 'Poster: every child deserves a chance to learn', width: 512, height: 640 },
  { code: 'DfmkDTUz-fI', type: 'p', alt: 'Poster: care has no age limit', width: 640, height: 640 },
];
