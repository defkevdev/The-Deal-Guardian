# Security Specification — The Deal Guardian Analytics & Firestore

## 1. Data Invariants
1. **Append-Only Telemetry (`analytics_events`)**: Public visitors may only `create` strictly validated, PII-free `AnalyticsEvent` documents (`eventType`, `page`, `sessionId`, `dateKey`, `createdAt`, optional `detail`). Public visitors can NEVER `read`, `list`, `update`, or `delete` any event document.
2. **Founder-Only Dashboard Access (`isAdmin()`)**: Only authenticated users with a verified email (`request.auth.token.email_verified == true`) matching the founder email (`paekevinlee@gmail.com`) or listed in `/admins/{uid}` may `get`, `list`, or `delete` `analytics_events` and `donations`.
3. **Config Integrity (`settings/analytics`)**: Public clients may `get` only the single document `/settings/analytics` (to read the non-secret GA4 `gaMeasurementId`), never `list` `/settings`. Only `isAdmin()` may `create` or `update` `/settings/analytics` with strict regex validation (`^G-[A-Z0-9]{6,20}$` or empty).
4. **No Self-Assigned Roles (`admins`)**: Only `isAdmin()` can read or write `/admins/{userId}`.
5. **Append-Only Public Donation Submissions (`donations`)**: Public visitors may only `create` strictly validated `Donation` records with `status == 'pending'`, bounded `donorName` (1–80 chars), positive `amount` (`> 0` and `<= 10,000,000`), valid compressed base64 image `slipDataUrl` (`^data:image/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$`, `<= 350,000` chars), and `createdAt == request.time`. Public visitors and non-admin users can NEVER `get`, `list`, `update`, or `delete` any donation document. Only `isAdmin()` can read, update `status`/`updatedAt` (keeping all original fields immutable), or delete donation documents.

## 2. Dirty Dozen Attack Payloads (Must Return PERMISSION_DENIED)
1. Unauthenticated `list` on `/analytics_events` or `/donations` -> DENIED
2. Authenticated non-admin (`other@gmail.com`) `list` or `get` on `/analytics_events` or `/donations` -> DENIED
3. Spoofed admin (`paekevinlee@gmail.com` with `email_verified: false`) `list` on `/analytics_events` or `/donations` -> DENIED
4. Unauthenticated `update` or `delete` on `/analytics_events/{id}` or `/donations/{id}` -> DENIED
5. Oversized `eventId` / `donationId` (> 128 chars) or invalid characters (`../hack`) on `create` -> DENIED
6. Shadow/ghost field injection (`isAdmin: true`, `email: "leak@test.com"`) in `/analytics_events` or `/donations` -> DENIED
7. Invalid `eventType` (`"arbitrary_hack"`) in `/analytics_events` or invalid `status: "verified"` on `donations` `create` -> DENIED
8. Forged past/future `createdAt` timestamp (`createdAt != request.time`) -> DENIED
9. Oversized `detail` string (> 120 chars) in `/analytics_events` or oversized/non-image `slipDataUrl` (`javascript:...`, SVG/HTML payload, or > 350KB) in `/donations` -> DENIED
10. Unauthenticated `create` or `update` on `/settings/analytics` -> DENIED
11. Non-admin authenticated `update` on `/donations/{id}` or mutation of immutable `amount`/`donorName` -> DENIED
12. Non-admin self-promotion `create` on `/admins/{uid}` -> DENIED
