# Auth Providers, MFA and Custom Identity

Sources: [password](https://firebase.google.com/docs/auth/web/password-auth),
[email link](https://firebase.google.com/docs/auth/web/email-link-auth),
[Google](https://firebase.google.com/docs/auth/web/google-signin),
[phone](https://firebase.google.com/docs/auth/web/phone-auth),
[TOTP MFA](https://firebase.google.com/docs/auth/web/totp-mfa),
[custom auth](https://firebase.google.com/docs/auth/web/custom-auth),
[redirect practices](https://firebase.google.com/docs/auth/web/redirect-best-practices).

## Provider workflow

1. Enable the provider in the correct project; configure its client IDs/secrets,
   redirect URIs and authorized domains. Do not infer localhost is authorized.
2. Select popup, redirect or credential flow based on supported environment.
   Handle canceled/blocked popups and complete redirect results once.
3. Request only necessary provider scopes. Firebase ID tokens and Google/Facebook/
   GitHub access tokens have different audiences and purposes.
4. Handle existing-account collisions, linking and reauthentication explicitly.
5. Test development and production origins, including installed desktop callbacks.

## Specific choices

- **Password:** configure password policy; handle email verification and reset flows.
  Client checks improve UX but do not replace the service policy.
- **Email link:** use sendSignInLinkToEmail, recognize isSignInWithEmailLink and complete
  with signInWithEmailLink. Recover the email from a local hint or ask again on another
  device; do not trust an email injected in the callback URL. Review current action
  link/mobile guidance rather than copying retired Dynamic Links integrations.
- **Federated:** Google, Apple, Facebook, GitHub, Microsoft, Twitter and generic
  OAuth/OIDC/SAML have provider-specific prerequisites. Navigate from the Auth docs;
  verify Identity Platform requirements for enterprise providers and multi-tenancy.
- **Phone:** configure reCAPTCHA, authorized origins, SMS regions/quotas and abuse
  controls. Use fictional test numbers in tests. A successful browser flow is not
  proof that phone auth works inside a Tauri WebView.
- **MFA:** verify Identity Platform eligibility and factor/platform support. Model
  enrollment, challenge resolver, recovery and unenrollment; requiring a factor in
  UI alone is insufficient. TOTP enrollment secrets must not enter analytics/logs.
- **Custom tokens:** trusted server verifies external credentials and mints the
  custom token; client exchanges it with signInWithCustomToken. Custom tokens are
  not Firebase ID tokens and must not be passed to verifyIdToken.

Third-party storage restrictions can break redirect helpers. Use an official
same-site/proxy/hosting strategy appropriate to the deployment; merely changing
authDomain without configuring the helper endpoints is not a fix.
