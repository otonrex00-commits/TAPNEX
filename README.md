# TAPNEX

**One Tap. Money Moves.**

TAPNEX is a Nigeria-first contactless payment experience for person-to-person transfers and merchant payments, designed to expand internationally.

## Product principles
- QR fallback for broad device compatibility.
- NFC is a secure handoff/identifier channel, never proof that money moved.
- Payment authorization and settlement must be handled by a licensed payment partner.
- Verify payments server-side using signed webhooks, idempotency and reconciliation.
- Require explicit user approval of recipient and amount before every payment.
- Never store bank-card secrets or payment credentials on NFC tags.

## Initial app foundation
This repository contains the mobile app shell. The first milestone is a navigable prototype with no live-money movement.

## Planned architecture
- Mobile: Expo + React Native + TypeScript
- Backend/data: Supabase (Postgres, Auth, Edge Functions)
- Payments: licensed Nigerian payment partner, subject to onboarding and compliance approval
- NFC: platform-specific implementation after device and platform capability checks
- QR: initial cross-platform payment handoff

## Safety boundary
Demo balances and payment actions are illustrative only. Do not use this app to collect, hold, transmit, or settle real funds until payment-partner, regulatory, security and operational requirements are satisfied.

## Development
Install dependencies with npm install, then run npx expo start.
