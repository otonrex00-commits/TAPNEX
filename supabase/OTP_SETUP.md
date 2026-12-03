# TAPNEX OTP delivery setup

The `tapnex-otp` Supabase Edge Function generates and verifies TAPNEX-owned six-digit codes. It stores only an HMAC-SHA256 hash, expires codes after five minutes, enforces a 60-second resend delay, a five-request-per-hour destination limit, and a 20-request-per-hour network limit, and allows at most five verification attempts. Codes are single-use.

## Required Edge Function secrets

Set these under Supabase Dashboard → Edge Functions → Secrets. Never put secret values in the app or GitHub.

- `OTP_HMAC_SECRET`: a randomly generated secret of at least 32 characters.
- `RESEND_API_KEY`: Resend API key.
- `OTP_EMAIL_FROM`: verified sender, e.g. `TAPNEX <verify@your-verified-domain>`.
- `TWILIO_ACCOUNT_SID`
- `TWILIO_AUTH_TOKEN`
- `TWILIO_MESSAGING_SERVICE_SID`: the Messaging Service must have an eligible sender in its Sender Pool, or set `TWILIO_FROM_NUMBER`.
- `TWILIO_WHATSAPP_FROM`: approved WhatsApp sender in `whatsapp:+E164` format.
- `TWILIO_WHATSAPP_CONTENT_SID`: approved WhatsApp authentication template Content SID with code as variable `{{1}}`.

Email delivery uses Resend. SMS and WhatsApp use Twilio. A provider accepting a message is not proof of handset delivery; verify each channel with a real destination.

## Current blockers to resolve before live tests

1. Resend domain and sender must be verified.
2. Twilio SMS needs a valid sender in the Messaging Service Sender Pool (previous Twilio error 21704).
3. WhatsApp needs an approved sender and approved authentication template.
4. The Edge Function secrets above must be configured. The function intentionally fails closed if the HMAC secret or delivery provider settings are missing.

After setting secrets, test email signup, SMS phone verification, and WhatsApp phone verification independently. Do not paste provider credentials into chat or commit them to the repository.
