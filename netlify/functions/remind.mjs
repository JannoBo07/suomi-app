/* Stündlicher Versand der Erinnerungen (Zeit in UTC, die Ortszeit rechnet core.mjs aus). */
import { runReminders } from '../lib/core.mjs';

export default async () => {
  const out = await runReminders();
  console.log('Erinnerungen', JSON.stringify(out));
  return new Response('ok');
};

export const config = { schedule: '0 * * * *' };
