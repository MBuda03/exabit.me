import { getCollection } from 'astro:content';
import { isDraftMode } from '../site';

const time = (post: { data: { date?: Date } }) => post.data.date?.getTime() ?? Number.MAX_SAFE_INTEGER;

/** Newest first. Drafts come before dated posts and only show in draft mode. */
export async function getPosts() {
  const posts = await getCollection('blog', ({ data }) => isDraftMode || !data.draft);
  return posts.sort(
    (a, b) =>
      time(b) - time(a) || a.data.order - b.data.order,
  );
}

const format = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

export const dateLabel = (date?: Date) => (date ? format.format(date) : 'Draft');

/** Stable number from the file name, so a cover never changes between builds. */
export const coverSeed = (id: string) => [...id].reduce((sum, letter) => (sum * 31 + letter.charCodeAt(0)) % 628, 7) / 100;
