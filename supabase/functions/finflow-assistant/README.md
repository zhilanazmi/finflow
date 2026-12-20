# FinFlow Assistant Edge Function

Secure proxy for the FinFlow Assistant chat. The browser calls this function
with the signed-in user's Supabase JWT; the function validates the user and
calls the OpenAI-compatible AI provider with a server-side secret. The API
key never reaches the browser or this repository.

- Provider base URL: `https://api.bariska.cloud/v1` (default)
- Model: `deepseek-v4.1-flash` (default)
- Auth: a valid Supabase user JWT is required (`Authorization: Bearer ...`)
- Guardrails: message/history/finance-summary size limits and a best-effort
  per-user rate limit (20 requests / 10 minutes per isolate)

## Setup (project owner)

1. Rotate the provider API key first if it was ever shared in chat, email, or
   a commit. Use only the rotated value below.
2. Link the Supabase CLI to your project, then set the secret:

   ```bash
   supabase link --project-ref <your-project-ref>
   supabase secrets set BARISKA_API_KEY=<rotated-key>
   ```

   Optional overrides:

   ```bash
   supabase secrets set BARISKA_BASE_URL=https://api.bariska.cloud/v1
   supabase secrets set BARISKA_MODEL=deepseek-v4.1-flash
   ```

3. Deploy the function:

   ```bash
   supabase functions deploy finflow-assistant
   ```

4. Sign in to FinFlow and ask the assistant a question. If the secret is
   missing, the function returns `503 assistant_not_configured` and the app
   falls back to its local finance answers.

Never put the provider key in a `VITE_*` variable, `.env` file committed to
git, or frontend code — anything shipped to the browser is public.
