# TANSHU ONLINE — Google Customer Contact Sign-In Setup

This feature is separate from CSP memberships and the administrator login.

## Preview D1 database
Apply `migrations/0019_website_contact_google_login.sql` to the Cloudflare Pages Preview D1 database bound as `DB`. Do not apply it to Production until the preview has been approved.

## Google OAuth client
1. In Google Cloud Console, create an OAuth Client ID of type **Web application**.
2. Add the exact Cloudflare Pages preview origin (for example, `https://<preview-deployment>.tanshu-online.pages.dev`) under Authorized JavaScript origins.
3. Add the production origin `https://tanshu-online.pages.dev` only when preparing the production rollout.
4. Add the OAuth Client ID as a Cloudflare Pages environment variable named `GOOGLE_CLIENT_ID` for Preview first. The ID is public; never put a client secret in frontend code.
5. The backend verifies Google's signed ID token with Google's token verification endpoint, checks the exact audience, expiry, issuer, and verified Gmail address, then issues its own HttpOnly session cookie.

The server uses `CONTACT_SESSION_SECRET` when present, otherwise the existing server-only `CSP_SESSION_SECRET`. Keep either value private and configured as a Cloudflare secret. Never commit secrets to Git.

## Scope
The contact gate covers WhatsApp, Instagram, Facebook, and the footer email link. YouTube is not gated because it is a public channel/follow link rather than a direct contact route. Browsing, public tools, government information, memberships, videos, and the existing CSP login remain unchanged.
