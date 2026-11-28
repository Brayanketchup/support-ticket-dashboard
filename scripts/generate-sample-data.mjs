// Generates a fictional ticket dataset for the demo: public/data/tickets.sample.json
// Every name, email and ticket below is invented. Run: npm run generate-data
import { writeFileSync } from 'node:fs';

const COUNT = 320;
const START = Date.UTC(2025, 0, 6);
const END = Date.UTC(2026, 9, 31);

// Small seeded PRNG so the file is the same on every run.
let seed = 42;
const rand = () => {
  seed |= 0;
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const pick = (list) => list[Math.floor(rand() * list.length)];
const weighted = (pairs) => {
  let roll = rand() * pairs.reduce((sum, [, w]) => sum + w, 0);
  for (const [value, w] of pairs) if ((roll -= w) < 0) return value;
  return pairs[0][0];
};
const HOUR = 3_600_000;

const developers = ['Alex Rivera', 'Jordan Lee', 'Sam Patel', 'Taylor Brooks', 'Casey Nguyen'];
const requesters = ['Morgan Diaz', 'Riley Chen', 'Jamie Foster', 'Avery Kim', 'Quinn Harper', 'Drew Santos'];
const departments = ['IT', 'Support', 'Finance', 'Marketing', 'Facilities'];
const categories = [
  ['Bug', 40],
  ['Feature', 20],
  ['Improvement', 25],
  ['Task', 15],
];
const titles = {
  Bug: [
    'Calendar shows events in the wrong time zone',
    'Profile photo upload fails on large files',
    'Dark mode resets after signing out',
    'Search returns duplicate articles',
    'Notification badge never clears',
    'Mobile menu does not close after a tap',
    'Contact form rejects long names',
    'Chart export cuts off the last row',
  ],
  Feature: [
    'Add CSV export to the activity page',
    'Create a monthly usage summary',
    'Add keyboard shortcuts',
    'Build a feedback form',
    'Add saved filters',
  ],
  Improvement: [
    'Speed up the dashboard query',
    'Improve error messages on the settings form',
    'Add pagination to the article list',
    'Cache metrics for faster loading',
    'Clean up unused CSS',
  ],
  Task: [
    'Set up a laptop for a new team member',
    'Update the holiday banner on the home page',
    'Archive last year\'s articles',
    'Change the default sort order of the article list',
  ],
};
const email = (name) => `${name.toLowerCase().replace(' ', '.')}@example.com`;

const tickets = [];
for (let i = 0; i < COUNT; i++) {
  const created = START + Math.floor(rand() * (END - START));
  const category = weighted(categories);
  const status = weighted([
    ['Resolved', 70],
    ['In progress', 12],
    ['Open', 6],
    ['Merged', 6],
    ['Not resolved', 6],
  ]);
  const requester = pick(requesters);
  const assignee = rand() > 0.12 ? pick(developers) : '';
  const lastEditor = assignee && rand() > 0.15 ? assignee : pick(developers);
  const assigned = assignee ? created + Math.floor(rand() * 48 * HOUR) : null;
  const updated = (assigned ?? created) + Math.floor((2 + rand() * 240) * HOUR);
  const iso = (ms) => (ms === null ? null : new Date(ms).toISOString());

  tickets.push({
    id: 1001 + i,
    key: `DEMO-${1001 + i}`,
    title: pick(titles[category]),
    status,
    department: pick(departments),
    priority: 1 + Math.floor(rand() * 3),
    category,
    assignee,
    assignedAt: iso(assigned),
    requester,
    requesterEmail: email(requester),
    createdAt: iso(created),
    lastEditor,
    updatedAt: iso(updated),
    replies: 1 + Math.floor(rand() * 9),
    notes: 'Fictional sample ticket.',
  });
}

tickets.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
const out = new URL('../public/data/tickets.sample.json', import.meta.url);
writeFileSync(out, JSON.stringify(tickets, null, 2) + '\n');
console.log(`Wrote ${tickets.length} fictional tickets to public/data/tickets.sample.json`);
