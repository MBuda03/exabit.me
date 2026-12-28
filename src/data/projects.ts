import type { ImageMetadata } from 'astro';
import mendwrightCover from '../assets/mendwright/cover.webp';

export interface Project { id: string; name: string; kind: string; status: string; summary: string; cover: ImageMetadata; coverAlt: string }

/** Shown on /projects/ in this order. Each one has its own page in src/pages/projects/. */
export const projects: Project[] = [
  {
    id: 'mendwright',
    name: 'Mendwright',
    kind: 'Mobile game',
    status: 'In testing for Android and iPhone',
    summary: 'A repair shop in your pocket. Open up a hundred broken things, from a dead flashlight to the town clock, and make them work again.',
    cover: mendwrightCover,
    coverAlt: 'An open gold pocket watch with its gears showing, on a workbench mat',
  },
];
