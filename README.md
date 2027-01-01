# VaultKit — Strong Passwords, Calm Accounts

Make a fresh passphrase for every account, check password strength on your own device, and track two-factor protection — in plain language, with no sign-up.

**Live:** https://abhiramunni.github.io/vaultkit/

## What it does
- **Passphrase maker** — 4–8 random words from a 64-word list (6 bits per word), made with your browser's secure random generator. 6 words + a digit ≈ 39 bits. Separator, number and capitalisation options, copy button.
- **Strength checker** — length, character mix, common passwords, sequences, repeats and years, scored out of 100 with plain tips. Runs only on your device; the password is never saved or sent.
- **My accounts** — track unique password / 2FA / backup codes per account. Only names are stored, never passwords.
- **10-minute security audit** — 8 ordered jobs, email first.
- **Recovery kit** — 6 checks so a lost phone is not a lockout.
- **Vault score** ring, 6 guides, copy-summary, remove-samples, two-tap erase, 3-step coach, cinematic vault-dial intro (tap-to-skip, quick on return).

## Design
Warm editorial palette (ivory paper, espresso ink, bronze/amber/terracotta), Fraunces + Inter, dark vault rail with score ring, Ken Burns AI-generated photography.

## Tech
Single `index.html`, no backend, no sign-up. Data in `localStorage` (`vaultkit_v1`) only. Photos: `vaultkit-hero.webp`, `vaultkit-flatlay.webp` with graceful fallbacks.

## QA
`qa-test.js` — 58 headless jsdom assertions, `node --check` clean, zero uncaught JS errors, no pictographic emoji.
Hand-checked: 64 words = 6 bits/word; 6 words + digit = 39 bits; seed vault score 6/26 = 23%; `password123` scores weak; a typed password never reaches storage.

## Important
VaultKit is a helper, not a password manager. Store passphrases in a proper password manager. Never share a password, PIN or one-time code with anyone who asks.
