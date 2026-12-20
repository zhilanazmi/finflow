// Deprecated shim: the assistant no longer calls an AI provider directly
// from the browser. It goes through the Supabase Edge Function proxy in
// src/lib/assistant.ts so no API key is shipped to the frontend.
// This file remains only so older imports keep working; new code should
// import from "./assistant".
export { getChatResponse } from "./assistant";
