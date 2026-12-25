# Manual orders

Manual intake defaults off. Configure the product and enable orders separately as Owner. Episode 0 denotes all currently paid episodes in that story. Greyhaven includes 2–5. Price is an integer in minor units. The API reads the product and freezes the covered episodes, UID and amount. It hashes the authenticated UID and request key for a stable order reference. The player sees pending verification and can inspect recent status in Profile.

An independent operator checks external proof before approval. Record the order ID, unique payment reference and reason. A single Firestore transaction closes the pending order, records the review, reserves the payment reference, writes all covered grants and appends an audit event. Duplicate approval cannot regrant revoked access. A different decision on a closed order conflicts. Rejection issues no grants. Revocation changes access independently of historical gross revenue. No payment processor, refund action or real transfer is involved.

An entitlement represents effective access for a story and episode. A subsequent grant replaces its source marker. Review order and audit history before revoking overlapping purchases. Verified completion remains separate from payment and required for protected continuation.
