// The public build needs this address. It is visible to everyone.
const email = 'info@exabit.me';

/** Local development and `npm run build:draft`: shows drafts and placeholders. */
export const isDraftMode = import.meta.env.DEV || import.meta.env.MODE === 'draft';

if (!email && !isDraftMode) {
  throw new Error('Set the contact email in src/site.ts, or run "npm run build:draft" for a private preview.');
}

export const site = {
  name: 'exabit',
  description: 'exabit designs and builds websites, mobile apps and the dashboards that run them.',
  email,
  emailLabel: email || '[YOUR EMAIL ADDRESS]',
  coffee: 'https://buymeacoffee.com/exabit',
  location: 'Cyprus',
};
