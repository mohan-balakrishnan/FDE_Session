// Where the API lives. Production builds call the same address the page was opened from (nginx forwards /api and
// /health to the backend), so nothing is tied to one IP. Local dev falls back to http://localhost:4000.
export const API_ORIGIN: string =
  import.meta.env.VITE_API_BASE_URL || (import.meta.env.PROD ? '' : 'http://localhost:4000');
