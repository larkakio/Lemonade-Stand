/** Matches Base dashboard → meta base:app_id (override with NEXT_PUBLIC_BASE_APP_ID). */
const DEFAULT_BASE_APP_ID = '69fc3ea9bced645c370bd8b6';

export function getBaseAppIdMetaContent(): string {
  return process.env.NEXT_PUBLIC_BASE_APP_ID?.trim() || DEFAULT_BASE_APP_ID;
}
