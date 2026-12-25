/**
 * The id an imported entry is kept under: the same one every time the same
 * person brings in the same entry, so importing a file twice names rows that
 * already exist rather than making new ones. A version 8 UUID, whose bits are
 * the maker's to choose.
 */

const UUID_BYTES = 16;
const VERSION_AT = 6;
const VARIANT_AT = 8;
const VERSION_8 = 0x80;
const VARIANT = 0x80;
const LOW_NIBBLE = 0x0f;
const LOW_SIX = 0x3f;
const HEX = 16;
const HEX_CHARS = 2;
const GROUPS = /^(.{8})(.{4})(.{4})(.{4})(.{12})$/u;

export async function importedId(subject: string, source: string): Promise<string> {
  const named = new TextEncoder().encode(JSON.stringify(["stoic", subject, source]));
  const bytes = new Uint8Array(await crypto.subtle.digest("SHA-256", named)).slice(0, UUID_BYTES);
  bytes[VERSION_AT] = (bytes[VERSION_AT] & LOW_NIBBLE) | VERSION_8;
  bytes[VARIANT_AT] = (bytes[VARIANT_AT] & LOW_SIX) | VARIANT;

  return Array.from(bytes, (byte) => byte.toString(HEX).padStart(HEX_CHARS, "0"))
    .join("")
    .replace(GROUPS, "$1-$2-$3-$4-$5");
}
