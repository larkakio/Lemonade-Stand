export function getBaseAppIdMetaContent(): string {
  return (
    process.env.NEXT_PUBLIC_BASE_APP_ID?.trim() || 'configure-your-base-app-id'
  );
}
