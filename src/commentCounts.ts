import type { ViafouraCommentCountsOptions } from './Viafoura.types';

export type NativeGetCommentCounts = (
  containerIds: string[],
  sectionUUID: string | null
) => Promise<Record<string, number>>;

export async function getCommentCounts(
  nativeGetCommentCounts: NativeGetCommentCounts,
  containerIds: string[],
  options?: ViafouraCommentCountsOptions
): Promise<Record<string, number>> {
  const ids = [...new Set(containerIds)];
  if (ids.some((id) => id.trim() === '')) {
    throw new Error('Invalid Viafoura container id');
  }
  if (ids.length === 0) return {};
  const found = await nativeGetCommentCounts(ids, options?.sectionUUID ?? null);
  // The bridge returns a plain object, so an id like `toString` would otherwise
  // read an inherited property instead of falling back to zero.
  return Object.fromEntries(
    ids.map((id) => [id, Object.prototype.hasOwnProperty.call(found, id) ? found[id] ?? 0 : 0])
  );
}
