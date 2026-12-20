# SlopeBuddy website

Public marketing, support, terms, privacy and moderated feature requests. Netlify builds using `npm ci && npm run build` and serves `dist`. The current app invitation domain is intentionally independent of this site.

Feedback uses Netlify Identity with email confirmation and Netlify Blobs. Enable Identity, open registration and require email verification. Set SLOPEBUDDY_REVIEWER_EMAIL in production Functions environment; sign in with the verified reviewer account and visit /?review=1. Pending requests are private. Netlify Forms handles support submissions and sends notification emails through the site configuration.

Run `npm test` for board and static-site checks. Before App Store release, verify the privacy policy against production behavior and App Store privacy answers, confirm in-app account deletion and accessible privacy policy link, then replace the pre-release CTA with the confirmed App Store listing URL. No Apple submission is performed by this repository.

Invitation URLs: `/join#<token>~<name>` requests confirmation, `/join/qr#<token>` opens Camera invites directly, `/app` redirects to the App Store. The Apple association file registers both join paths; legacy workers.dev links and the existing buddy service remain independent and unchanged. Tokens stay in the fragment.
