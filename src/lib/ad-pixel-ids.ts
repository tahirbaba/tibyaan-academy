/**
 * Which advertising tools are switched on, from the environment.
 *
 * The ids end up in script addresses, so anything that does not look like an id
 * is ignored and logged rather than written into the page.
 */
function readId(name: string, shape: RegExp): string | undefined {
  const value = process.env[name]?.trim();
  if (!value) return undefined;
  if (shape.test(value)) return value;
  console.error(`[ad-pixels] ${name} does not look like a valid id — that pixel stays off.`);
  return undefined;
}

export function adPixelIds() {
  const metaPixelId = readId("NEXT_PUBLIC_META_PIXEL_ID", /^\d{8,20}$/);
  const tiktokPixelId = readId("NEXT_PUBLIC_TIKTOK_PIXEL_ID", /^[A-Z0-9]{10,30}$/);
  return {
    metaPixelId,
    tiktokPixelId,
    needed: Boolean(process.env.NEXT_PUBLIC_GA_ID || metaPixelId || tiktokPixelId),
  };
}
