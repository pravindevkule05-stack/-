# Security Specification & Invariants

## 1. Data Invariants
1. Customers and unauthenticated visitors have **read-only** access to published blouses (`/blouses/{blouseId}` where `published == true`) and official store branding (`/storeConfig/branding`).
2. Customers and non-admin authenticated users can **never** create, update, or delete blouse photos, store branding, or admin records.
3. Only a verified admin (`email_verified == true` and either `email == 'pravindevkule05@gmail.com'` or an existing `/admins/{uid}` record) can write to `/blouses/{blouseId}` or `/storeConfig/branding`.
4. All document IDs must match `^[a-zA-Z0-9_\-]+$` and be at most 128 characters.
5. `createdAt` and `ownerUid` are immutable after creation, and timestamps must equal `request.time`.

## 2. Adversarial ("Dirty Dozen") Test Payloads Blocked by Rules
1. Unauthenticated `create` on `/blouses/item1` -> Denied (`isAdmin()` false).
2. Non-admin signed-in customer `create` on `/blouses/item1` -> Denied (`isAdmin()` false).
3. Unverified email admin spoof (`email_verified: false`, `email: 'pravindevkule05@gmail.com'`) -> Denied.
4. Customer `create` on `/admins/<self_uid>` to escalate privileges -> Denied (`isBootstrappedAdmin()` false).
5. Non-admin `update` or `delete` on `/storeConfig/branding` -> Denied.
6. Admin `create` on `/blouses/item1` with shadow field `isVerified: true` -> Denied (`keys().hasOnly(...)`).
7. Admin `create` with spoofed `ownerUid` != `request.auth.uid` -> Denied.
8. Admin `create` with client-forged `createdAt` != `request.time` -> Denied.
9. Oversized document ID (>128 chars) or invalid characters (`../`) -> Denied (`isValidId()`).
10. Oversized image payload (>260,000 chars) or negative price -> Denied.
11. Public `list` query on `/blouses` without `where('published', '==', true)` -> Denied for non-admins (`resource.data.published == true || isAdmin()`).
12. Non-admin `get` or `list` on `/admins` -> Denied (`uid == request.auth.uid || isBootstrappedAdmin()`).
