# TAPNEX

**One Tap. Money Moves.**

TAPNEX is a Nigeria-first, two-sided payment ecosystem prototype with connected Personal and Business experiences.

## Product experiences

### TAPNEX Personal
- Wallet overview (prototype balance only)
- Send/receive, request money and split-bill product entry points
- QR and NFC payment initiation concepts
- TAPNEX ID, payment links, cards and wearable roadmap
- Activity, receipts, rewards, security and account settings entry points

### TAPNEX Business
- Merchant workspace and onboarding status
- QR and NFC payment-point concepts
- Sales and transaction overview (demo/empty data only)
- Settlement, refunds, staff, business profile and reports entry points

The current Expo prototype exposes both experiences through a Personal-to-Business switch so they can be reviewed together. Production packaging can separate them into two store apps while keeping a shared backend.

## Technology
- Expo / React Native / TypeScript
- Expo Router
- Supabase Auth and Postgres foundation
- Supabase Row Level Security for user-owned profile data

## Current status
- Personal dashboard prototype: implemented
- Business dashboard prototype: implemented
- Feature centre and scope roadmap: implemented
- Initial profiles, merchant profiles and preferences schema: created with RLS
- Live authentication, payment processing, NFC, QR scanning, merchant settlement and rewards: not yet implemented

See [Product Scope](docs/PRODUCT_SCOPE.md) and [initial database schema](supabase/schema.sql).

## Financial safety
This repository is not a live wallet or payment processor. It does not hold funds or execute transfers. NFC tags and QR codes may identify a payment recipient or merchant, but are never proof that money has moved. Real payment status must be confirmed server-side with a licensed provider using verified callbacks/webhooks, idempotency and reconciliation.

Never commit Supabase service-role secrets or payment-provider secret keys. Keep privileged credentials in server-side secret storage only.
