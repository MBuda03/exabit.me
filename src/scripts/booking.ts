const root = document.querySelector<HTMLElement>('[data-booking]')!;
const find = <T extends Element>(selector: string) => root.querySelector<T>(selector)!;
const days = [...root.querySelectorAll<HTMLButtonElement>('[data-day]')];
const hours = [...root.querySelectorAll<HTMLButtonElement>('[data-hour]')];
const bars = [...root.querySelectorAll<HTMLElement>('[data-bar]')];
const book = find<HTMLButtonElement>('[data-book]');
const list = find<HTMLElement>('[data-rows]');
const template = find<HTMLTemplateElement>('template');

const VISIBLE_ROWS = 3;
const counts = bars.map((bar) => Number(bar.dataset.bar));
const booked = new Set<string>();
let day = days.findIndex((button) => button.ariaPressed === 'true');
let hour = hours.findIndex((button) => button.ariaPressed === 'true');

const slot = () => `${days[day].dataset.day} ${hours[hour].dataset.hour}`;

function render() {
  days.forEach((button, i) => button.setAttribute('aria-pressed', String(i === day)));
  hours.forEach((button, i) => button.setAttribute('aria-pressed', String(i === hour)));
  book.textContent = booked.has(slot()) ? `${slot()} is booked` : `Book ${slot()}`;
  const highest = Math.max(...counts);
  bars.forEach((bar, i) => {
    bar.style.setProperty('--size', String(counts[i] / highest));
    bar.classList.toggle('current', i === day);
    bar.querySelector('[data-count]')!.textContent = String(counts[i]);
  });
  find('[data-total]').textContent = `${counts.reduce((a, b) => a + b, 0)} bookings`;
  [...list.children].forEach((row, i) => ((row as HTMLElement).hidden = i >= VISIBLE_ROWS));
}

days.forEach((button, i) => button.addEventListener('click', () => { day = i; render(); }));
hours.forEach((button, i) => button.addEventListener('click', () => { hour = i; render(); }));

book.addEventListener('click', () => {
  if (booked.has(slot())) return;
  booked.add(slot());
  counts[day] += 1;
  const row = template.content.cloneNode(true) as DocumentFragment;
  row.querySelector('[data-when]')!.textContent = slot();
  row.querySelector('[data-confirm]')!.setAttribute('aria-label', `Confirm You, ${slot()}`);
  list.prepend(row);
  render();
});

list.addEventListener('click', (event) => {
  const button = (event.target as Element).closest<HTMLButtonElement>('[data-confirm]');
  if (!button) return;
  const confirmed = button.getAttribute('aria-pressed') !== 'true';
  button.setAttribute('aria-pressed', String(confirmed));
  button.textContent = confirmed ? 'Confirmed' : 'Confirm';
});
