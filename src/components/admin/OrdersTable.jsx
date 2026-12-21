import { useNavigate } from 'react-router-dom';
import ActionMenu from './ActionMenu';

const formatCurrency = (value) => `${Number(value || 0).toLocaleString('vi-VN')}₫`;

const formatDate = (value) => {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('vi-VN');
};

const getStatusBadgeClass = (status) => {
  const normalized = String(status || '').toUpperCase();
  if (normalized === 'COMPLETED' || normalized === 'HOÀN THÀNH') {
    return 'bg-emerald-100 text-emerald-800';
  }
  if (normalized === 'PENDING_PAYMENT' || normalized === 'PENDING' || normalized === 'CHỜ THANH TOÁN') {
    return 'bg-amber-100 text-amber-800';
  }
  if (normalized === 'PROCESSING' || normalized === 'CONFIRMED' || normalized === 'ĐANG XỬ LÝ' || normalized === 'ĐÃ XÁC NHẬN') {
    return 'bg-blue-100 text-blue-800';
  }
  if (normalized === 'SHIPPING' || normalized === 'ĐANG GIAO') {
    return 'bg-cyan-100 text-cyan-800';
  }
  if (normalized === 'CANCELLED' || normalized === 'ĐÃ HỦY') {
    return 'bg-red-100 text-red-800';
  }
  if (normalized === 'RETURNED' || normalized === 'TRẢ HÀNG') {
    return 'bg-purple-100 text-purple-800';
  }
  if (normalized === 'PAID' || normalized === 'ĐÃ THANH TOÁN') {
    return 'bg-green-100 text-green-800';
  }
  return 'bg-gray-100 text-gray-800';
};

const getNameFromCustomer = (customer) => {
  if (!customer) return null;
  if (typeof customer === 'string') return customer;
  if (typeof customer === 'object') {
    return customer.full_name ?? customer.name ?? customer.email ?? customer.username ?? customer.phone ?? 'Khách hàng';
  }
  return String(customer);
};

const getStatusLabel = (status) => {
  const normalized = String(status || '').toUpperCase();
  if (normalized === 'PENDING_PAYMENT') return 'Chờ thanh toán';
  if (normalized === 'CONFIRMED') return 'Đã xác nhận';
  if (normalized === 'COMPLETED') return 'Hoàn thành';
  if (normalized === 'CANCELLED') return 'Đã hủy';
  if (normalized === 'SHIPPING') return 'Đang giao';
  if (normalized === 'RETURNED') return 'Trả hàng';
  return status || 'Không rõ';
};

const OrdersTable = ({ orders = [], isLoading = false, onViewAll }) => {
  const navigate = useNavigate();

  const handleViewAll = () => {
    navigate('/admin/orders');
    if (onViewAll) onViewAll();
  };

  const handleViewDetail = (orderId) => {
    navigate(`/admin/orders/${orderId}`);
  };

  return (
    <section className="rounded-xl border border-outline-variant bg-surface-container-lowest">
      <div className="flex items-center justify-between border-b border-outline-variant px-4 py-3.5">
        <h3 className="text-base font-semibold text-on-surface">Đơn hàng gần đây</h3>
        <button
          type="button"
          onClick={handleViewAll}
          className="text-xs font-medium text-primary hover:underline"
        >
          Xem tất cả
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[820px] text-left text-sm">
          <thead className="border-b border-outline-variant bg-surface-container-low text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
            <tr>
              <th className="px-4 py-3 whitespace-nowrap">Mã đơn hàng</th>
              <th className="px-4 py-3 whitespace-nowrap">Khách hàng</th>
              <th className="px-4 py-3 whitespace-nowrap">Ngày đặt</th>
              <th className="px-4 py-3 text-right whitespace-nowrap">Tổng cộng</th>
              <th className="px-4 py-3 whitespace-nowrap">Trạng thái</th>
              <th className="px-4 py-3 text-right whitespace-nowrap">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-outline-variant">
            {isLoading ? (
              <tr>
                <td colSpan="6" className="px-md py-6 text-center text-on-surface-variant">Đang tải dữ liệu...</td>
              </tr>
            ) : orders.length === 0 ? (
              <tr>
                <td colSpan="6" className="px-md py-6 text-center text-on-surface-variant">Chưa có đơn hàng nào trong khoảng thời gian này.</td>
              </tr>
            ) : (
              orders
                .sort((a, b) => Number(b.id || 0) - Number(a.id || 0))
                .slice(0, 5)
                .map((order) => (
                <tr key={order.id} className="transition-colors hover:bg-surface-container-low/70">
                  <td className="whitespace-nowrap px-4 py-3 font-semibold text-primary">#ORD-{order.id}</td>
                  <td className="px-4 py-3 text-on-surface">{order.full_name || getNameFromCustomer(order.customer) || 'Khách hàng'}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-on-surface-variant">{formatDate(order.created_at || order.createdAt)}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-right font-semibold tabular-nums text-on-surface">{formatCurrency(order.final_price || order.total_price || 0)}</td>
                  <td className="whitespace-nowrap px-4 py-3">
                    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${getStatusBadgeClass(order.status)}`}>
                      {getStatusLabel(order.status)}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-right">
                    <ActionMenu
                      items={[
                        {
                          key: 'detail',
                          label: 'Xem chi tiết',
                          icon: 'visibility',
                          onClick: () => handleViewDetail(order.id),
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
    </section>
  );
};

export default OrdersTable;
