import ActionMenu from './ActionMenu';

const ProductTable = ({ products = [], onEdit, onDelete, onView, sortConfig, onSort }) => {
  const getStockValue = (product) => {
    const directStock = product.stock ?? product.available_stock ?? product.in_stock;
    if (typeof directStock === 'number' && !Number.isNaN(directStock)) {
      return directStock;
    }

    if (typeof directStock === 'boolean') {
      return directStock ? 1 : 0;
    }

    const variantStock = Array.isArray(product.variants)
      ? product.variants.reduce((sum, variant) => sum + Number(variant?.stock || 0), 0)
      : 0;

    const numericStock = Number(directStock);
    return !Number.isNaN(numericStock) ? numericStock : variantStock;
  };

  const formatCurrency = (value) => {
    const amount = Number(value || 0);
    return `${amount.toLocaleString('vi-VN')}₫`;
  };

  const getCurrentPrice = (price, discount) => {
    const basePrice = Number(price || 0);
    const discountAmount = Number(discount || 0);
    return Math.max(basePrice - discountAmount, 0);
  };

  const getDiscountAmount = (price, discount) => {
    const basePrice = Number(price || 0);
    const discountAmount = Number(discount || 0);
    return discountAmount > 0 && discountAmount <= basePrice ? discountAmount : 0;
  };

  const formatPrice = (product) => {
    const basePrice = product.price ?? product.original_price ?? product.list_price ?? null;
    const discountAmount = product.discount_price ?? product.sale_price ?? null;
    const currentPrice = getCurrentPrice(basePrice, discountAmount);
    const visibleDiscount = getDiscountAmount(basePrice, discountAmount);
    return {
      basePrice: basePrice != null && !isNaN(Number(basePrice)) ? formatCurrency(basePrice) : '—',
      discountAmount: visibleDiscount ? `-${formatCurrency(visibleDiscount)}` : '—',
      currentPrice: isNaN(currentPrice) ? '—' : formatCurrency(currentPrice),
      hasDiscount: visibleDiscount > 0,
    };
  };

  const renderSortHeader = (key, label) => {
    const active = sortConfig?.key === key;
    const icon = active
      ? sortConfig.direction === 'asc'
        ? 'arrow_upward'
        : 'arrow_downward'
      : 'unfold_more';

    return (
      <button
        type="button"
        onClick={() => onSort?.(key)}
        className="inline-flex items-center gap-1 text-left font-semibold uppercase tracking-wider text-on-surface-variant transition-colors hover:text-primary"
      >
        <span>{label}</span>
        <span className="material-symbols-outlined text-[14px]">{icon}</span>
      </button>
    );
  };

  return (
    <div className="rounded-xl border border-outline-variant bg-surface-container-lowest">
      <div className="overflow-x-auto custom-scrollbar">
        <table className="w-full min-w-[980px] border-collapse text-left">
          <thead>
            <tr className="border-b border-outline-variant bg-surface-container-low text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
              <th className="w-[34%] min-w-[260px] px-4 py-3">
                {renderSortHeader('name', 'Sản phẩm')}
              </th>
              <th className="w-[15%] px-4 py-3">
                {renderSortHeader('category', 'Danh mục')}
              </th>
              <th className="w-[12%] px-4 py-3 text-right">
                {renderSortHeader('price', 'Giá gốc')}
              </th>
              <th className="w-[11%] px-4 py-3 text-right">Giảm giá</th>
              <th className="w-[12%] px-4 py-3 text-right">Giá bán</th>
              <th className="w-[10%] px-4 py-3 text-center">
                {renderSortHeader('stock', 'Tồn kho')}
              </th>
              <th className="w-[6%] px-4 py-3 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-outline-variant text-sm">
            {products.map((product) => {
              const price = formatPrice(product);
              const stockValue = getStockValue(product);

              return (
                <tr
                  key={product.id}
                  className="transition-colors duration-150 hover:bg-surface-container-low/70"
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="h-11 w-11 shrink-0 overflow-hidden rounded-lg border border-outline-variant bg-surface-container">
                        <img
                          alt={product.name}
                          className="h-full w-full object-cover"
                          src={product.image}
                        />
                      </div>
                      <p className="min-w-0 font-medium leading-snug text-on-surface line-clamp-2">
                        {product.name}
                      </p>
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-on-surface-variant">
                    {product.category}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-right tabular-nums text-on-surface-variant">
                    {price.basePrice}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-right tabular-nums">
                    <span className={price.hasDiscount ? 'font-medium text-error' : 'text-on-surface-variant'}>
                      {price.discountAmount}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-right font-semibold tabular-nums text-on-surface">
                    {price.currentPrice}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-center">
                    {stockValue === 0 ? (
                      <span className="inline-flex items-center rounded-full bg-error-container/70 px-2.5 py-0.5 text-xs font-medium text-error">
                        Hết hàng
                      </span>
                    ) : (
                      <span className="inline-flex items-center rounded-full bg-surface-container px-2.5 py-0.5 text-xs font-medium text-on-surface">
                        {stockValue} SP
                      </span>
                    )}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-right">
                    <ActionMenu
                      items={[
                        {
                          key: 'view',
                          label: 'Xem chi tiết',
                          icon: 'visibility',
                          onClick: () => onView?.(product.id),
                        },
                        {
                          key: 'edit',
                          label: 'Chỉnh sửa',
                          icon: 'edit',
                          onClick: () => onEdit?.(product.id),
                        },
                        {
                          key: 'delete',
                          label: 'Xóa sản phẩm',
                          icon: 'delete',
                          danger: true,
                          onClick: () => onDelete?.(product.id),
                        },
                      ]}
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ProductTable;
