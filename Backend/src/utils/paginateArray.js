export function paginateArray(items, page, limit) {
  const currentPage =
    Number.isFinite(page) && page >= 1 ? Math.floor(page) : 1;
  const pageSize =
    Number.isFinite(limit) && limit >= 1 ? Math.floor(limit) : 20;
  const offset = (currentPage - 1) * pageSize;
  const pageItems = items.slice(offset, offset + pageSize);

  return {
    items: pageItems,
    pagination: {
      total: items.length,
      page: currentPage,
      limit: pageSize,
      totalPages: Math.ceil(items.length / pageSize),
      hasMore: offset + pageItems.length < items.length,
    },
  };
}
