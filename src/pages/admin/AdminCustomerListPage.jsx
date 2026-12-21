import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import PageHeader from '../../components/admin/PageHeader';
import ActionMenu from '../../components/admin/ActionMenu';
import CustomerService from '../../services/CustomerService';

const normalizeCustomerName = (customer) => {
  if (!customer) return 'Khách hàng';
  return customer.full_name ?? customer.name ?? customer.username ?? customer.email ?? 'Khách hàng';
};

const normalizeCustomerEmail = (customer) => {
  if (!customer) return '-';
  return customer.email ?? customer.email_address ?? customer.username ?? '-';
};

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

const AdminCustomerListPage = () => {
  const navigate = useNavigate();
  const [customers, setCustomers] = useState([]);
  const [sortConfig, setSortConfig] = useState({ key: 'name', direction: 'asc' });
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [statusFilter, setStatusFilter] = useState('all');
  const [tierFilter, setTierFilter] = useState('all');

  const fetchCustomers = async (fetchPage = 1, fetchPerPage = 10) => {
    setLoading(true);
    setError(null);
    try {
      const response = await CustomerService.getCustomers({ per_page: fetchPerPage, page: fetchPage });
      const list = Array.isArray(response)
        ? response
        : Array.isArray(response?.items)
          ? response.items
          : Array.isArray(response?.data)
            ? response.data
            : [];

      const paginationData = response?.pagination ?? response?.data?.pagination ?? response?.items?.pagination ?? null;
      setCustomers(Array.isArray(list) ? list : []);
      setPagination(paginationData);
      setPage(fetchPage);
      setPerPage(fetchPerPage);
    } catch (err) {
      console.error('Failed to load customers:', err);
      setError('Không thể tải danh sách khách hàng. Vui lòng thử lại.');
      setCustomers([]);
      setPagination(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Initial API synchronization; later pagination is driven by user actions.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchCustomers(1, 10);
  }, []);

  const totalCustomers = pagination?.total ?? customers.length;
  const customersThisMonth = customers.filter((customer) => {
    const date = new Date(customer?.created_at ?? customer?.createdAt ?? customer?.created ?? customer?.updated_at ?? customer?.updatedAt);
    const now = new Date();
    return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
  }).length;
  const averageSpend = customers.reduce((sum, customer) => {
    const value = Number(customer?.total_spent ?? customer?.total_spent_vnd ?? customer?.total_spent_value ?? customer?.total_spent_amount ?? 0);
    return sum + (Number.isFinite(value) ? value : 0);
  }, 0) / Math.max(customers.length, 1);
  const lastActiveLabel = (customer) => {
    const date = new Date(customer?.last_active_at ?? customer?.updated_at ?? customer?.updatedAt ?? customer?.created_at ?? customer?.createdAt ?? customer?.created ?? null);
    if (!date || Number.isNaN(date.getTime())) return '-';
    return date.toLocaleDateString('vi-VN');
  };

  const sortedCustomers = useMemo(() => {
    const sorted = [...customers];
    if (!sortConfig?.key) return sorted;

    sorted.sort((a, b) => {
      const getValue = (item) => {
        switch (sortConfig.key) {
          case 'name':
            return normalizeCustomerName(item).toLowerCase();
          case 'status':
            return String(item.status ?? '').toLowerCase();
          case 'orders':
            return Number(item.total_orders ?? item.order_count ?? item.orders_count ?? 0);
          case 'total_spent':
            return Number(item.total_spent ?? item.total_spent_vnd ?? item.total_spent_value ?? item.total_spent_amount ?? 0);
          case 'last_active': {
            const date = new Date(item?.last_active_at ?? item?.updated_at ?? item?.updatedAt ?? item?.created_at ?? item?.createdAt ?? item?.created ?? null);
            return date.getTime() || 0;
          }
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
  }, [customers, sortConfig]);

  const canPrev = page > 1;
  const canNext = pagination ? page < pagination.last_page : false;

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
    fetchCustomers(newPage, perPage);
  };

  return (
    <main className="min-h-screen bg-surface pt-14">
      <div className="mx-auto w-full space-y-5">
        <PageHeader
          title="Quản lý khách hàng"
          subtitle={`Tổng cộng ${totalCustomers.toLocaleString('vi-VN')} khách hàng trong hệ thống.`}
          actions={
            <button
              type="button"
              className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-primary px-3.5 text-xs font-medium text-on-primary transition-colors hover:bg-primary-container"
            >
              <span className="material-symbols-outlined text-[18px]">download</span>
              Xuất báo cáo
            </button>
          }
        />

        {error && (
          <div className="rounded-lg border border-error/30 bg-error-container/30 px-4 py-3 text-xs text-error">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="rounded-xl border border-outline-variant bg-surface-container-lowest p-4">
            <div className="flex items-start justify-between">
              <div className="rounded-lg bg-secondary-container p-2">
                <span className="material-symbols-outlined text-[20px] text-primary">person_add</span>
              </div>
              <span className="text-xs font-semibold text-emerald-600">+12%</span>
            </div>
            <div className="mt-3">
              <p className="text-xs font-medium text-on-surface-variant">Khách hàng mới (Tháng này)</p>
              <h3 className="mt-1 text-2xl font-semibold tabular-nums text-on-surface">{customersThisMonth}</h3>
            </div>
          </div>
          <div className="rounded-xl border border-outline-variant bg-surface-container-lowest p-4">
            <div className="flex items-start justify-between">
              <div className="rounded-lg bg-secondary-container p-2">
                <span className="material-symbols-outlined text-[20px] text-primary">sync</span>
              </div>
              <span className="text-xs font-semibold text-emerald-600">+2.4%</span>
            </div>
            <div className="mt-3">
              <p className="text-xs font-medium text-on-surface-variant">Tỷ lệ duy trì</p>
              <h3 className="mt-1 text-2xl font-semibold tabular-nums text-on-surface">84.2%</h3>
            </div>
          </div>
          <div className="rounded-xl border border-outline-variant bg-surface-container-lowest p-4">
            <div className="flex items-start justify-between">
              <div className="rounded-lg bg-secondary-container p-2">
                <span className="material-symbols-outlined text-[20px] text-primary">payments</span>
              </div>
              <span className="text-xs font-semibold text-emerald-600">+5.1%</span>
            </div>
            <div className="mt-3">
              <p className="text-xs font-medium text-on-surface-variant">Chi tiêu trung bình</p>
              <h3 className="mt-1 text-2xl font-semibold tabular-nums text-on-surface">{formatMoney(averageSpend)}</h3>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-outline-variant bg-surface-container-lowest">
          <div className="flex flex-wrap items-center gap-2.5 border-b border-outline-variant px-4 py-3">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-9 rounded-lg border border-outline-variant bg-surface-container-low px-3 text-xs font-medium text-on-surface outline-none focus:border-primary"
            >
              <option value="all">Tất cả trạng thái</option>
              <option value="active">Đang hoạt động</option>
              <option value="inactive">Không hoạt động</option>
              <option value="suspended">Đã khóa</option>
            </select>
            <select
              value={tierFilter}
              onChange={(e) => setTierFilter(e.target.value)}
              className="h-9 rounded-lg border border-outline-variant bg-surface-container-low px-3 text-xs font-medium text-on-surface outline-none focus:border-primary"
            >
              <option value="all">Cấp bậc thành viên</option>
              <option value="diamond">Kim cương</option>
              <option value="gold">Vàng</option>
              <option value="silver">Bạc</option>
              <option value="bronze">Đồng</option>
            </select>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[960px] text-left text-sm">
              <thead className="border-b border-outline-variant bg-surface-container-low text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
                <tr>
                  <th className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => handleSort('name')}
                      className="inline-flex items-center gap-1 uppercase hover:text-primary"
                    >
                      Khách hàng
                      <span className="material-symbols-outlined text-[14px]">
                        {sortConfig.key === 'name' ? (sortConfig.direction === 'asc' ? 'arrow_upward' : 'arrow_downward') : 'unfold_more'}
                      </span>
                    </button>
                  </th>
                  <th className="px-4 py-3">Email</th>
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
                  <th className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => handleSort('orders')}
                      className="inline-flex items-center gap-1 uppercase hover:text-primary"
                    >
                      Số đơn
                      <span className="material-symbols-outlined text-[14px]">
                        {sortConfig.key === 'orders' ? (sortConfig.direction === 'asc' ? 'arrow_upward' : 'arrow_downward') : 'unfold_more'}
                      </span>
                    </button>
                  </th>
                  <th className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => handleSort('total_spent')}
                      className="inline-flex items-center gap-1 uppercase hover:text-primary"
                    >
                      Tổng chi tiêu
                      <span className="material-symbols-outlined text-[14px]">
                        {sortConfig.key === 'total_spent' ? (sortConfig.direction === 'asc' ? 'arrow_upward' : 'arrow_downward') : 'unfold_more'}
                      </span>
                    </button>
                  </th>
                  <th className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => handleSort('last_active')}
                      className="inline-flex items-center gap-1 uppercase hover:text-primary"
                    >
                      Hoạt động cuối
                      <span className="material-symbols-outlined text-[14px]">
                        {sortConfig.key === 'last_active' ? (sortConfig.direction === 'asc' ? 'arrow_upward' : 'arrow_downward') : 'unfold_more'}
                      </span>
                    </button>
                  </th>
                  <th className="px-4 py-3 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {loading ? (
                  <tr>
                    <td colSpan="7" className="px-4 py-8 text-center text-on-surface-variant">Đang tải khách hàng...</td>
                  </tr>
                ) : customers.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="px-4 py-8 text-center text-on-surface-variant">Chưa có khách hàng nào.</td>
                  </tr>
                ) : (
                  sortedCustomers.map((customer) => {
                    const customerId = customer.id ?? customer._id ?? customer.user_id;
                    return (
                      <tr key={customerId ?? customer.email} className="transition-colors hover:bg-surface-container-low/70">
                        <td className="whitespace-nowrap px-4 py-3">
                          <div className="flex items-center gap-3">
                            <div className="h-9 w-9 shrink-0 overflow-hidden rounded-full bg-surface-container">
                              {customer.avatar ? (
                                <img src={customer.avatar} alt={normalizeCustomerName(customer)} className="h-full w-full object-cover" />
                              ) : (
                                <div className="flex h-full w-full items-center justify-center text-xs font-semibold text-on-surface-variant">
                                  {normalizeCustomerName(customer).charAt(0)}
                                </div>
                              )}
                            </div>
                            <span className="font-medium text-on-surface">{normalizeCustomerName(customer)}</span>
                          </div>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-xs text-on-surface-variant">{normalizeCustomerEmail(customer)}</td>
                        <td className="whitespace-nowrap px-4 py-3">
                          <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${customer.status === 'INACTIVE' ? 'bg-error-container/60 text-error' : customer.status === 'ACTIVE' ? 'bg-emerald-500/15 text-emerald-600' : 'bg-surface-container text-on-surface-variant'}`}>
                            {customer.status === 'ACTIVE' ? 'Đang hoạt động' : customer.status === 'INACTIVE' ? 'Không hoạt động' : customer.status ?? '—'}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-right tabular-nums text-on-surface">
                          {customer.total_orders ?? customer.order_count ?? customer.orders_count ?? 0}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-right font-semibold tabular-nums text-primary">
                          {formatMoney(customer.total_spent ?? customer.total_spent_vnd ?? customer.total_spent_value ?? customer.total_spent_amount)}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-xs text-on-surface-variant">{lastActiveLabel(customer)}</td>
                        <td className="whitespace-nowrap px-4 py-3 text-right">
                          <ActionMenu
                            items={[
                              {
                                key: 'detail',
                                label: 'Xem chi tiết',
                                icon: 'visibility',
                                onClick: () => navigate(`/admin/customers/${customerId}`),
                              },
                            ]}
                          />
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          <div className="p-md bg-surface-bright flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <p className="text-label-sm text-secondary">
              Hiển thị {customers.length > 0 ? `${(page - 1) * perPage + 1} - ${Math.min(page * perPage, totalCustomers)}` : '0'} trên {totalCustomers.toLocaleString('vi-VN')} khách hàng
            </p>
            <div className="flex gap-1 flex-wrap">
              <button
                className="w-8 h-8 flex items-center justify-center rounded border border-outline-variant hover:bg-surface-container transition-colors disabled:opacity-50"
                disabled={!canPrev}
                onClick={() => handlePageChange(page - 1)}
              >
                <span className="material-symbols-outlined text-body-md">chevron_left</span>
              </button>
              <button className="w-8 h-8 flex items-center justify-center rounded bg-primary text-on-primary text-label-sm font-bold">{page}</button>
              {pagination && pagination.last_page >= 2 && (
                <>
                  <button
                    className="w-8 h-8 flex items-center justify-center rounded border border-outline-variant hover:bg-surface-container transition-colors text-label-sm"
                    onClick={() => handlePageChange(Math.min(page + 1, pagination.last_page))}
                  >
                    {Math.min(page + 1, pagination.last_page)}
                  </button>
                  {pagination.last_page > page + 1 && (
                    <>
                      <span className="px-2 self-center text-secondary">...</span>
                      <button
                        className="w-8 h-8 flex items-center justify-center rounded border border-outline-variant hover:bg-surface-container transition-colors text-label-sm"
                        onClick={() => handlePageChange(pagination.last_page)}
                      >
                        {pagination.last_page}
                      </button>
                    </>
                  )}
                </>
              )}
              <button
                className="w-8 h-8 flex items-center justify-center rounded border border-outline-variant hover:bg-surface-container transition-colors disabled:opacity-50"
                disabled={!canNext}
                onClick={() => handlePageChange(page + 1)}
              >
                <span className="material-symbols-outlined text-body-md">chevron_right</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
};

export default AdminCustomerListPage;
