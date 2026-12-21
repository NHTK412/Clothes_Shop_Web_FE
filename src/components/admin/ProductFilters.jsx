const ProductFilters = ({ filters, setFilters, categories = [] }) => {
  return (
    <div className="mb-4 flex flex-col gap-2.5 rounded-xl border border-outline-variant bg-surface-container-lowest px-3.5 py-2.5 sm:flex-row sm:flex-wrap sm:items-center">
      <div className="relative min-w-[220px] flex-1 sm:max-w-xs">
        <span className="material-symbols-outlined pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[18px] text-on-surface-variant">
          search
        </span>
        <input
          type="text"
          value={filters.search ?? ""}
          onChange={(e) => setFilters({ ...filters, search: e.target.value })}
          placeholder="Tìm theo tên sản phẩm..."
          className="h-9 w-full rounded-lg border border-outline-variant bg-surface-container-low pl-9 pr-3 text-xs text-on-surface outline-none transition-colors focus:border-primary"
        />
      </div>

      <select
        value={filters.category}
        onChange={(e) => setFilters({ ...filters, category: e.target.value })}
        className="h-9 cursor-pointer rounded-lg border border-outline-variant bg-surface-container-low px-3 text-xs font-medium text-on-surface outline-none transition-colors focus:border-primary"
      >
        <option value="">Tất cả danh mục</option>
        {categories.map((category) => {
          const categoryValue =
            category.name ??
            category.title ??
            category.slug ??
            category.id ??
            category._id ??
            category.categoryId ??
            "";
          const categoryLabel =
            category.name ?? category.title ?? category.slug ?? `#${categoryValue}`;
          return (
            <option
              key={
                categoryValue ||
                String(
                  category.id ??
                    category._id ??
                    category.categoryId ??
                    category.slug ??
                    category.name ??
                    category.title
                )
              }
              value={String(categoryValue)}
            >
              {categoryLabel}
            </option>
          );
        })}
      </select>

      <div className="hidden flex-1 sm:block" />

      <button
        type="button"
        className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-outline-variant bg-surface-container-low px-3 text-xs font-medium text-on-surface-variant transition-colors hover:border-primary/40 hover:text-primary"
      >
        <span className="material-symbols-outlined text-[16px]">file_download</span>
        <span>Xuất dữ liệu</span>
      </button>
    </div>
  );
};

export default ProductFilters;
