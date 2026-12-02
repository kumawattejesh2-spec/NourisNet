export function parsePagination(page?: unknown, limit?: unknown) {
  const currentPage = Math.max(1, Number(page) || 1);
  const pageSize = Math.min(100, Math.max(1, Number(limit) || 20));
  return { page: currentPage, limit: pageSize, offset: (currentPage - 1) * pageSize };
}
