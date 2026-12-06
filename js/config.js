// Accounts and cloud sync (Supabase). Leave both empty to run without accounts:
// everything then stays in the browser, as before.
//
// Find these in Supabase: Project Settings → API (or "Connect" → App frameworks).
// The anon / publishable key is meant to be public; the database's row-level
// security rules (supabase/setup.sql) are what keep each learner's data private.
// Never put the service_role / secret key here.

export const SUPABASE_URL = 'https://ylktgtychkgmrvlpozbp.supabase.co';
export const SUPABASE_ANON_KEY = 'sb_publishable_pvcFrAbBG81f1ymr5XanKg_OeKJ1tSf';

// Donation link (e.g. 'https://ko-fi.com/yourname'). The ♥ Support buttons stay hidden while this is empty.
export const DONATE_URL = 'https://ko-fi.com/hablemos';

// Public contact address shown on the privacy page (privacy questions, account deletion).
export const CONTACT_EMAIL = 'mervslawliet@gmail.com';

// GCash QR picture for "Donate via GCash" (a path inside the site, e.g. 'images/gcash-qr.jpeg'). Empty hides it.
export const GCASH_QR = 'images/gcash-qr.jpeg';

// Phone notifications: the public half of the VAPID key pair (the private half is a secret
// of the send-push Edge Function in Supabase, never in this repo). Empty hides notifications.
export const PUSH_PUBLIC_KEY = 'BDLeZ7c9lCaZICqZcjUXO1BwiDpKJPCUHOAwgjVPfIqvTYRwXtyC-rzJ_QJf10I2vdzTnQajNcBdBKXIHSFFG9s';

// Paid access (supabase/payments.sql): a free trial, then a GCash payment for a number of days.
// Set PRICE_PHP to 0 to make the whole site free again. TRIAL_DAYS must match payments.sql.
export const PRICE_PHP = 99;
export const PAID_DAYS = 30;
export const TRIAL_DAYS = 7;
