# Ory Dev Stack

This folder contains a minimal Ory stack (Kratos, Hydra, Keto, Oathkeeper) for local development.

Quick commands

Start the stack:

```bash
cd ory
docker compose up -d
```

Create a Kratos identity (example):

```bash
curl -X POST "http://localhost:4434/admin/identities" \
  -H "Content-Type: application/json" \
  -d '{
    "schema_id": "default",
    "traits": { "email": "dev-user@example.com" },
    "credentials": { "password": { "config": { "secret": "password123" } } }
  }'
```

Notes

- Kratos public: http://localhost:4433
- Kratos admin: http://localhost:4434
- Hydra public: http://localhost:4444
- Hydra admin: http://localhost:4445
- Keto read API: http://localhost:4466
- Oathkeeper proxy: http://localhost:4455

Test the demo identity endpoint in Nest:

1. Start your Nest app (with `OryModule` imported).
2. Create an identity using the curl above or call `POST /ory-demo/create-identity` on your Nest app with JSON `{ "email": "x", "password": "y" }`.

The repo also contains a simple Oathkeeper rule for local dev that uses the `anonymous` authenticator and mutates a `X-User` header so your app can read a user header for early testing.
