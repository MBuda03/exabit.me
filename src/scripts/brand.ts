import { accents, brands } from '../data/brands';

const root = document.querySelector<HTMLElement>('[data-brand]')!;
const site = root.querySelector<HTMLElement>('[data-site]')!;
const kinds = [...root.querySelectorAll<HTMLButtonElement>('[data-kind]')];
const swatches = [...root.querySelectorAll<HTMLButtonElement>('[data-accent]')];
const corners = root.querySelector<HTMLInputElement>('[data-corners]')!;

function setAccent(index: number) {
  site.style.setProperty('--accent', accents[index].value);
  swatches.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
}

function setBrand(index: number) {
  const brand = brands[index];
  const values = {
    '--bg': brand.bg, '--tint': brand.tint, '--site-ink': brand.ink,
    '--font': brand.font, '--weight': brand.weight, '--spacing': brand.spacing,
  };
  for (const [name, value] of Object.entries(values)) site.style.setProperty(name, value);
  const text: Record<string, string> = {
    name: brand.name, nav1: brand.nav[0], nav2: brand.nav[1], title: brand.title, text: brand.text, cta: brand.cta,
  };
  for (const [key, value] of Object.entries(text)) site.querySelector(`[data-text=${key}]`)!.textContent = value;
  site.querySelector('[data-shape]')!.setAttribute('d', brand.shape);
  site.querySelector('[data-detail]')!.setAttribute('d', brand.detail);
  kinds.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
  setAccent(brand.accent);
}

kinds.forEach((button, i) => button.addEventListener('click', () => setBrand(i)));
swatches.forEach((button, i) => button.addEventListener('click', () => setAccent(i)));
corners.addEventListener('input', () => site.style.setProperty('--radius', `${corners.value}px`));
corners.dispatchEvent(new Event('input'));
