# Paste your url and anonKey, then Ctrl+O, Enter, Ctrl+X

git add -A
git commit -m "Deploy v10: black-screen fix, room faculty logins, back guard & Supabase live sync"
git push/* Paste your Supabase Project URL and anon public key below.
   Leave empty to run in offline / localStorage-only mode. */
window.DVI_SUPABASE_CONFIG = {
  url: 'https://blsggmunagbjrwedwypl.supabase.co/rest/v1/',      // e.g. 'https://xxxxxxxxxxxx.supabase.co'
  anonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJsc2dnbXVuYWdianJ3ZWR3eXBsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc1NTA5MDEsImV4cCI6MjExMzEyNjkwMX0.BjbgRzWgjV6J9I4PDExkNuJUX7uPgE7DNISsxBMqFaE'   // e.g. 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
};
