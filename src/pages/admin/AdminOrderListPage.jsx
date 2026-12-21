import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import PageHeader from '../../components/admin/PageHeader';
import ActionMenu from '../../components/admin/ActionMenu';
import OrderService from '../../services/OrderService';
import {
  normalizeOrderStatus,
  ORDER_STATUS_META,
  ORDER_STATUS_OPTIONS,
} from '../../constants/orderStatus';

const formatMoney = (value) => {
  if (value == null || value === '') return '-';
  const amount = Number(value);
  if (Number.isNaN(amount)) return '-';
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    maximumFractionDigits: 0,
  }).format(amount);
};

const formatDate = (value) => {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '-';
  return new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(date);
};

const getOrderStatusLabel = (status) => {
  const normalized = normalizeOrderStatus(status);
  return ORDER_STATUS_META[normalized]?.label ?? status ?? '-';
};

const getOrderStatusClasses = (status) => {
  const normalized = normalizeOrderStatus(status);
  return ORDER_STATUS_META[normalized]?.className
    ?? 'bg-surface-variant text-on-surface-variant';
};

const AdminOrderListPage = () => {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(15);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortConfig, setSortConfig] = useState({ key: 'created_at', direction: 'desc' });

  const fetchOrders = async (targetPage = 1, targetPerPage = 15, targetStatus = 'ALL', targetSearch = '') => {
    setLoading(true);
    setError(null);
    try {
      const params = {
        page: targetPage,
        per_page: targetPerPage,
        status: targetStatus,
      };

      if (targetSearch.trim()) {
        params.search = targetSearch.trim();
      }

      const response = await OrderService.getAdminOrders(params);
      const list = Array.isArray(response?.items)
        ? response.items
        : Array.isArray(response?.data)
          ? response.data
          : Array.isArray(response?.data?.data)
            ? response.data.data
            : [];
      const paginationData = response?.pagination ?? response?.data?.pagination ?? response?.data?.data?.pagination ?? null;

      setOrders(Array.isArray(list) ? list : []);
      setPagination(paginationData);
      setPage(targetPage);
      setPerPage(targetPerPage);
    } catch (err) {
      console.error('Failed to load orders:', err);
      setError('Không thể tải danh sách đơn hàng. Vui lòng thử lại.');
      setOrders([]);
      setPagination(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders(1, perPage, statusFilter, searchQuery);
  }, []);

  const customerDisplayName = (order) => order?.customer?.name ?? order?.full_name ?? order?.user?.name ?? 'Khách hàng';
  const customerEmail = (order) => order?.customer?.email ?? order?.user?.email ?? '-';
  const orderCode = (order) => order?.order_code ?? `#ORD-${order.id}`;

  const filteredOrders = useMemo(() => {
    if (statusFilter === 'ALL') return orders;
    return orders.filter((order) => normalizeOrderStatus(order.status) === statusFilter);
  }, [orders, statusFilter]);

  const sortedOrders = useMemo(() => {
    const sorted = [...filteredOrders];
    if (!sortConfig?.key) return sorted;

    sorted.sort((a, b) => {
      const getValue = (item) => {
        switch (sortConfig.key) {
          case 'order_code':
            return String(orderCode(item)).toLowerCase();
          case 'customer':
            return String(customerDisplayName(item)).toLowerCase();
          case 'created_at':
            return new Date(item.created_at ?? item.createdAt ?? item.created ?? 0).getTime();
          case 'total':
            return Number(item.final_price ?? item.total_price ?? item.price ?? 0);
          case 'status':
            return String(getOrderStatusLabel(item.status)).toLowerCase();
          default:
            return '';
        }
      };

      const aValue = getValue(a);
      const bValue = getValue(b);
      if (typeof aValue === 'number' && typeof bValue === 'number') {
        return sortConfig.direction === 'asc' ? aValue - bValue : bValue - aValue;
      }
      return sortConfig.direction === 'asc'
        ? String(aValue).localeCompare(String(bValue))
        : String(bValue).localeCompare(String(aValue));
    });

    return sorted;
  }, [filteredOrders, sortConfig]);

  const [globalRevenue, setGlobalRevenue] = useState(0);

  const fetchGlobalRevenue = async () => {
    try {
      // Use backend summary endpoint to get aggregated revenue (recommended)
      // Request completed orders summary specifically.
      const resp = await OrderService.getAdminOrdersSummary({ status: 'COMPLETED' });
      const total = resp?.data?.total_revenue ?? resp?.total_revenue ?? resp?.total ?? 0;
      setGlobalRevenue(Number(total) || 0);
    } catch (err) {
      console.error('Failed to fetch global revenue:', err);
      setGlobalRevenue(0);
    }
  };

  const counts = useMemo(() => {
    return orders.reduce(
      (acc, order) => {
        const normalized = normalizeOrderStatus(order.status);
        if (normalized === 'PENDING_PAYMENT') acc.pendingPayment += 1;
        if (normalized === 'CONFIRMED') acc.confirmed += 1;
        if (normalized === 'SHIPPING') acc.shipping += 1;
        if (normalized === 'COMPLETED') acc.completed += 1;
        if (normalized === 'CANCELLED') acc.cancelled += 1;
        if (normalized === 'RETURNED') acc.returned += 1;
        return acc;
      },
      { pendingPayment: 0, confirmed: 0, shipping: 0, completed: 0, cancelled: 0, returned: 0 }
    );
  }, [orders]);

  useEffect(() => {
    // Fetch aggregated revenue from backend summary API on mount.
    fetchGlobalRevenue();
  }, []);

  const handleStatusChange = (nextStatus) => {
    setStatusFilter(nextStatus);
    fetchOrders(1, perPage, nextStatus, searchQuery);
  };

  const handleSearchSubmit = (event) => {
    event.preventDefault();
    fetchOrders(1, perPage, statusFilter, searchQuery);
  };

  const handleSort = (key) => {
    setSortConfig((prev) => {
      if (prev.key === key) {
        return {
          key,
          direction: prev.direction === 'asc' ? 'desc' : 'asc',
        };
      }
      return { key, direction: 'asc' };
    });
  };

  const handlePageChange = (newPage) => {
    if (newPage < 1 || (pagination && newPage > pagination.last_page)) return;
    fetchOrders(newPage, perPage, statusFilter, searchQuery);
  };

  return (
    <main className="min-h-screen bg-surface pt-14">
      <div className="mx-auto w-full space-y-5">
        <PageHeader
          title="Quản lý đơn hàng"
          subtitle="Theo dõi đơn hàng, trạng thái thanh toán và doanh thu từ khách hàng."
          actions={
            <button
              onClick={() => fetchOrders(1, perPage, statusFilter, searchQuery)}
              className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-primary px-3.5 text-xs font-medium text-on-primary transition-colors hover:bg-primary-container"
            >
              <span className="material-symbols-outlined text-[18px]">refresh</span>
              Làm mới
            </button>
          }
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
          <div className="rounded-xl border border-outline-variant bg-surface-container-lowest p-4">
            <p className="text-xs font-medium text-on-surface-variant">Tổng đơn hàng</p>
            <h3 className="mt-1 text-2xl font-semibold tabular-nums text-on-surface">{pagination?.total ?? orders.length}</h3>
          </div>
          <div className="rounded-xl border border-outline-variant bg-surface-container-lowest p-4">
            <p className="text-xs font-medium text-on-surface-variant">Chờ thanh toán</p>
            <h3 className="mt-1 text-2xl font-semibold tabular-nums text-on-surface">{counts.pendingPayment}</h3>
          </div>
          <div className="rounded-xl border border-outline-variant bg-surface-container-lowest p-4">
            <p className="text-xs font-medium text-on-surface-variant">Đã xác nhận</p>
            <h3 className="mt-1 text-2xl font-semibold tabular-nums text-on-surface">{counts.confirmed}</h3>
          </div>
          <div className="rounded-xl border border-outline-variant bg-surface-container-lowest p-4">
            <p className="text-xs font-medium text-on-surface-variant">Đang giao</p>
            <h3 className="mt-1 text-2xl font-semibold tabular-nums text-on-surface">{counts.shipping}</h3>
          </div>
          <div className="rounded-xl border border-outline-variant bg-surface-container-lowest p-4">
            <p className="text-xs font-medium text-on-surface-variant">Doanh thu</p>
            <h3 className="mt-1 text-2xl font-semibold tabular-nums text-on-surface">{formatMoney(globalRevenue)}</h3>
          </div>
        </div>

        <div className="rounded-xl border border-outline-variant bg-surface-container-lowest">
          <div className="flex flex-wrap items-center gap-2 border-b border-outline-variant px-4 py-3">
            {ORDER_STATUS_OPTIONS.map((item) => (
              <button
                key={item.value}
                onClick={() => handleStatusChange(item.value)}
                className={`h-8 rounded-lg px-3 text-xs font-medium transition-colors ${
                  statusFilter === item.value
                    ? 'bg-primary text-on-primary'
                    : 'border border-outline-variant bg-surface-container-low text-on-surface-variant hover:border-primary/40 hover:text-on-surface'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[980px] text-left text-sm">
              <thead className="border-b border-outline-variant bg-surface-container-low text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
                <tr>
                  <th className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => handleSort('order_code')}
                      className="inline-flex items-center gap-1 uppercase hover:text-primary"
                    >
                      Mã đơn
                      <span className="material-symbols-outlined text-[14px]">
                        {sortConfig.key === 'order_code' ? (sortConfig.direction === 'asc' ? 'arrow_upward' : 'arrow_downward') : 'unfold_more'}
                      </span>
                    </button>
                  </th>
                  <th className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => handleSort('customer')}
                      className="inline-flex items-center gap-1 uppercase hover:text-primary"
                    >
                      Khách hàng
                      <span className="material-symbols-outlined text-[14px]">
                        {sortConfig.key === 'customer' ? (sortConfig.direction === 'asc' ? 'arrow_upward' : 'arrow_downward') : 'unfold_more'}
                      </span>
                    </button>
                  </th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => handleSort('created_at')}
                      className="inline-flex items-center gap-1 uppercase hover:text-primary"
                    >
                      Ngày đặt
                      <span className="material-symbols-outlined text-[14px]">
                        {sortConfig.key === 'created_at' ? (sortConfig.direction === 'asc' ? 'arrow_upward' : 'arrow_downward') : 'unfold_more'}
                      </span>
                    </button>
                  </th>
                  <th className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => handleSort('total')}
                      className="inline-flex items-center gap-1 uppercase hover:text-primary"
                    >
                      Tổng tiền
                      <span className="material-symbols-outlined text-[14px]">
                        {sortConfig.key === 'total' ? (sortConfig.direction === 'asc' ? 'arrow_upward' : 'arrow_downward') : 'unfold_more'}
                      </span>
                    </button>
                  </th>
                  <th className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => handleSort('status')}
                      className="inline-flex items-center gap-1 uppercase hover:text-primary"
                    >
                      Trạng thái
                      <span className="material-symbols-outlined text-[14px]">
                        {sortConfig.key === 'status' ? (sortConfig.direction === 'asc' ? 'arrow_upward' : 'arrow_downward') : 'unfold_more'}
                      </span>
                    </button>
                  </th>
                  <th className="px-4 py-3 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {loading ? (
                  <tr>
                    <td colSpan="7" className="px-4 py-8 text-center text-on-surface-variant">Đang tải đơn hàng...</td>
                  </tr>
                ) : error ? (
                  <tr>
                    <td colSpan="7" className="px-4 py-8 text-center text-error">{error}</td>
                  </tr>
                ) : filteredOrders.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="px-4 py-8 text-center text-on-surface-variant">Không có đơn hàng nào phù hợp.</td>
                  </tr>
                ) : (
                  sortedOrders.map((order) => (
                    <tr key={order.id} className="transition-colors hover:bg-surface-container-low/70">
                      <td className="whitespace-nowrap px-4 py-3 font-semibold text-primary">{orderCode(order)}</td>
                      <td className="whitespace-nowrap px-4 py-3 font-medium text-on-surface">{customerDisplayName(order)}</td>
                      <td className="whitespace-nowrap px-4 py-3 text-xs text-on-surface-variant">{customerEmail(order) || '—'}</td>
                      <td className="whitespace-nowrap px-4 py-3 text-xs tabular-nums text-on-surface-variant">{formatDate(order.created_at ?? order.createdAt ?? order.created)}</td>
                      <td className="whitespace-nowrap px-4 py-3 text-right font-semibold tabular-nums text-on-surface">{formatMoney(order.final_price ?? order.total_price ?? 0)}</td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${getOrderStatusClasses(order.status)}`}>
                          {getOrderStatusLabel(order.status)}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right">
                        <ActionMenu
                          items={[
                            {
                              key: 'detail',
                              label: 'Xem đơn hàng',
                              icon: 'visibility',
                              onClick: () => navigate(`/admin/orders/${order.id}`),
                            },
                            {
                              key: 'customer',
                              label: 'Xem khách hàng',
                              icon: 'person',
                              onClick: () => navigate(order.user_id ? `/admin/customers/${order.user_id}` : '/admin/customers'),
                            },
                          ]}
                        />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="p-md border-t border-outline-variant flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <p className="text-body-sm text-secondary">
              Hiển thị {filteredOrders.length} đơn hàng{pagination ? ` trên tổng ${pagination.total ?? 0}` : ''}
            </p>
            <div className="flex items-center gap-2">
              <button
                onClick={() => handlePageChange(page - 1)}
                disabled={!pagination || page <= 1}
                className="px-3 py-2 border border-outline-variant rounded-lg disabled:opacity-40"
              >
                Trước
              </button>
              <span className="px-3 py-2 text-label-sm">Trang {pagination?.current_page ?? page}</span>
              <button
                onClick={() => handlePageChange(page + 1)}
                disabled={!pagination || page >= pagination.last_page}
                className="px-3 py-2 border border-outline-variant rounded-lg disabled:opacity-40"
              >
                Sau
              </button>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
};

export default AdminOrderListPage;
