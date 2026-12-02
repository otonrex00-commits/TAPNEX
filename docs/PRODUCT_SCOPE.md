# TAPNEX product scope and delivery status

## Product structure
TAPNEX is a two-sided payment ecosystem:
- **TAPNEX Personal** — consumer wallet experience, P2P identity, send/request money, QR/NFC initiation, receipts, preferences and security.
- **TAPNEX Business** — merchant profile, QR/NFC payment points, sales analytics, settlement visibility, refunds workflow, staff roles and reports.
Both experiences are intended to use one shared, secured backend. This repository currently prototypes both experiences in one Expo app with a mode switch. Separate store listings/binaries can be split after the shared flows are proven.

## Feature scope
- Phone sign-up, OTP, profile and TAPNEX ID
- Wallet balance, add money, withdraw, bank transfer, receipts and history
- Send, receive, request money, split bills and scheduled payments
- QR scanning, NFC tag/card/ring identity and compatible tap-to-pay flows
- Merchant onboarding, business profile, payment QR and NFC points
- Merchant sales, settlement tracking, refunds, staff permissions and reports
- Payment links, loyalty/rewards, family controls and multi-currency readiness
- PIN, biometrics, device trust, limits, alerts, fraud monitoring, support and disputes

## Current implementation status
- [x] Expo / React Native / TypeScript project foundation
- [x] Personal dashboard prototype
- [x] Business dashboard prototype
- [x] Personal-to-business navigation link
- [x] Feature catalogue and product safety notices
- [x] Initial Supabase profile, merchant profile and preferences tables with RLS
- [ ] Phone OTP and account onboarding
- [ ] Live Supabase client integration and profile lifecycle
- [ ] Provider sandbox integration, verified webhooks and reconciliation
- [ ] Real QR/NFC hardware/device flows
- [ ] Security review, compliance, pilot and production release

## Financial safety boundaries
The prototype does not store customer funds, create a spendable balance, or initiate real payments. NFC and QR are payment initiation/identity channels only. Payment success must be confirmed server-side from a licensed provider's signed event/API. Never trust a client-side success screen, NFC tag contents, QR screenshot or user-editable metadata as proof of payment. Do not place Supabase service-role secrets in the mobile app or repository.
