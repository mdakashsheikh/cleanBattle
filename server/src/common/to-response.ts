/**
 * Shapes a database row the way the client expects it:
 * `id` becomes `_id`, and `isActive` becomes `is_active` as "1" or "0".
 */
export function toResponse<T extends { id: string; isActive: boolean }>(
  row: T,
) {
  const { id, isActive, ...rest } = row;
  return { _id: id, ...rest, is_active: isActive ? '1' : '0' };
}
