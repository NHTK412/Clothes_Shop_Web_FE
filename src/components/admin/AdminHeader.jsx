import { useLocation } from "react-router-dom";
import { useTheme } from "../../context/ThemeContext";

const PAGE_TITLES = {
  dashboard: "Thống kê",
  products: "Sản phẩm",
  promotions: "Khuyến mãi",
  vouchers: "Voucher",
  orders: "Đơn hàng",
  customers: "Khách hàng",
  categories: "Danh mục",
  attributes: "Thuộc tính",
  settings: "Cài đặt",
};

const AdminHeader = ({ onMenuClick }) => {
  const { pathname } = useLocation();
  const { isDark, toggleTheme } = useTheme();
  const section = pathname.split("/")[2] || "dashboard";

  return (
    <header className="fixed left-0 right-0 top-0 z-30 flex h-14 items-center gap-3 border-b border-outline-variant bg-surface-container-lowest/90 px-4 backdrop-blur-md md:left-20 md:px-5 lg:left-64 lg:px-7">
      <button
        type="button"
        onClick={onMenuClick}
        aria-label="Mở menu quản trị"
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-on-surface-variant hover:bg-surface-container md:hidden"
      >
        <span className="material-symbols-outlined text-[20px]">menu</span>
      </button>

      <p className="min-w-0 flex-1 truncate text-sm font-semibold text-on-surface sm:text-base">
        {PAGE_TITLES[section] ?? "Quản trị"}
      </p>

      <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-2">
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={isDark ? "Chuyển sang chế độ sáng" : "Chuyển sang chế độ tối"}
          title={isDark ? "Chế độ sáng" : "Chế độ tối"}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-outline-variant bg-surface-container-low px-2.5 text-xs font-medium text-on-surface-variant transition-colors hover:border-primary/40 hover:text-primary"
        >
          <span className="material-symbols-outlined text-[18px]">
            {isDark ? "light_mode" : "dark_mode"}
          </span>
          <span className="hidden sm:inline">{isDark ? "Sáng" : "Tối"}</span>
        </button>

        <button
          type="button"
          aria-label="Thông báo"
          className="relative flex h-9 w-9 items-center justify-center rounded-lg text-on-surface-variant transition-colors hover:bg-surface-container hover:text-on-surface"
        >
          <span className="material-symbols-outlined text-[20px]">notifications</span>
          <span className="absolute right-2 top-2 h-2 w-2 rounded-full border-2 border-surface-container-lowest bg-error"></span>
        </button>

        <div className="mx-1 hidden h-6 w-px bg-outline-variant lg:block"></div>
        <div className="hidden items-center gap-2 lg:flex">
          <span className="text-xs font-semibold uppercase tracking-[0.12em] text-on-surface">
            Clothes Shop
          </span>
        </div>
      </div>
    </header>
  );
};

export default AdminHeader;
