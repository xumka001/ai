# Shopora AI production setup

1. Create a Supabase project. Enable email confirmation and configure allowed redirect URLs for https://xumka001.github.io/ai/.
2. Apply the SQL migration in supabase/migrations and test row-level security with two distinct users.
3. Set OPENAI_API_KEY and OPENAI_MODEL as server-side function secrets. Deploy chat only after adding rate limits, conversation history, catalog retrieval, CORS allowlist and usage accounting. Current endpoint is owner-only and is not a public customer widget.
4. Connect frontend authentication using the project URL and publishable key only. Never publish service-role keys or passwords.
5. Implement catalog import using authorized merchant feeds or platform APIs. For arbitrary URL fetching require SSRF protections, redirect validation, private network blocking, time and size limits, and merchant authorization.
6. Configure Stripe test products and prices. Implement authenticated Checkout creation and signature-verified webhooks, idempotency, and subscription entitlement checks before enabling paid features.
7. Admin access must use server-verified roles, not a hidden page or client-side password.

Current state: migration and owner-only AI endpoint prototype committed, not deployed or tested. Existing public website remains a demo. No live payments, real account login, or automatic import yet.
