<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/logo-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="public/logo.svg" />
    <img src="public/logo.svg" alt="Clothes Shop" width="76" />
  </picture>
</p>

<h3 align="center">Clothes Shop</h3>

<p align="center">
  Giao diện mua sắm và trang quản trị cho hệ thống Clothes Shop.
  <br />
  <a href="https://github.com/NHTK412/Clothes_Shop_Web">Backend API Repository &raquo;</a>
</p>

<p align="center">
  <a href="#cai-dat-nhanh">Cài đặt</a> &middot;
  <a href="#cong-nghe">Công nghệ</a> &middot;
  <a href="#cau-truc-ma-nguon">Cấu trúc</a> &middot;
  <a href="#giao-dien">Giao diện</a> &middot;
  <a href="#trien-khai">Triển khai</a> &middot;
  <a href="README.md">English</a>
</p>

<p align="center">
  <a href="https://github.com/NHTK412/Clothes_Shop_Web_FE/actions/workflows/ci.yml">
    <img src="https://img.shields.io/github/actions/workflow/status/NHTK412/Clothes_Shop_Web_FE/ci.yml?branch=master&label=CI&style=flat-square" alt="CI" />
  </a>
  <img src="https://img.shields.io/badge/React-19-0F172A?style=flat-square" alt="React 19" />
  <a href="LICENSE">
    <img src="https://img.shields.io/badge/license-MIT-0F172A?style=flat-square" alt="MIT License" />
  </a>
</p>

## Giới thiệu

Ứng dụng web SPA cho khách hàng và quản trị viên, kết nối trực tiếp với [Clothes Shop Laravel API](https://github.com/NHTK412/Clothes_Shop_Web). Hỗ trợ tìm kiếm & lọc sản phẩm theo biến thể/thuộc tính, giỏ hàng, áp mã giảm giá, thanh toán COD/VNPAY, theo dõi vận đơn GHN, đăng nhập Google OAuth2 và khu vực quản trị phân quyền tại `/admin`.

## Công nghệ

- [React 19](https://react.dev) – thư viện giao diện
- [Vite 8](https://vite.dev) – dev server và đóng gói production
- [React Router 7](https://reactrouter.com) – điều hướng và phân quyền route
- [Tailwind CSS 4](https://tailwindcss.com) – design tokens và responsive layout
- [Ant Design 6](https://ant.design) – bảng dữ liệu, modal và form quản trị
- [Axios](https://axios-http.com) – gọi API kèm JWT Bearer interceptor
- [Firebase Auth](https://firebase.google.com/docs/auth) – đăng nhập Google popup (`id_token` được xác thực phía backend)

## Cài đặt nhanh

### Yêu cầu môi trường

- Node.js `20.19+` hoặc `22.12+`
- Backend [Clothes Shop API](https://github.com/NHTK412/Clothes_Shop_Web) đang chạy

### Chạy trực tiếp trên máy

```bash
npm install
cp .env.example .env
npm run dev
```

Mở trình duyệt tại `http://localhost:5173`.

Cấu hình file `.env` với địa chỉ API (các biến Firebase chỉ cần điền khi dùng đăng nhập Google):

```env
VITE_BACKEND_URL=http://127.0.0.1:8000/api
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_APP_ID=
```

### Chạy bằng Docker

```bash
docker compose up --build
```

Build bản production bằng Node 22 rồi phục vụ `dist/` qua Nginx tại `http://localhost:5173`, có sẵn SPA fallback, nén gzip và các security headers (`X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`).

## Các lệnh chính

| Lệnh | Mục đích |
| --- | --- |
| `npm run dev` | Chạy Vite dev server có HMR |
| `npm run build` | Đóng gói bản production vào `dist/` |
| `npm run preview` | Xem thử bản build production ở local |
| `npm run lint` | Kiểm tra mã nguồn bằng ESLint |

## Cấu trúc mã nguồn

| Đường dẫn | Nội dung |
| --- | --- |
| `public/` | `logo.svg` (monogram CS không khung) và `favicon.svg` |
| `src/components/client` | Header, footer và modal chọn địa chỉ |
| `src/components/admin` | Sidebar, thống kê, biểu đồ, bảng sản phẩm/đơn hàng và modal |
| `src/configs` | Cấu hình Axios JWT và khởi tạo Firebase |
| `src/layouts` | `ClientLayout` và `AdminLayout` responsive |
| `src/pages/customer` | Trang chủ, sản phẩm, chi tiết, giỏ hàng, thanh toán, đơn hàng, yêu thích, hồ sơ |
| `src/pages/admin` | Dashboard, sản phẩm, danh mục, thuộc tính, đơn hàng, khách hàng, khuyến mãi, voucher |
| `src/pages/auth` | Đăng nhập, đăng ký, quên/đặt lại mật khẩu |
| `src/router` | Route guard `PublicRouter`, `CustomerRouter`, `AdminRouter` |
| `src/services` | Các module gọi REST API tương ứng backend |

## Giao diện

| Trang chủ | Danh sách sản phẩm & Bộ lọc |
| :---: | :---: |
| <img src="docs/screenshots/home.png" alt="Trang chủ Clothes Shop" width="100%" /> | <img src="docs/screenshots/products.png" alt="Danh sách sản phẩm" width="100%" /> |
| **Chi tiết sản phẩm & Biến thể** | **Quản trị sản phẩm (Admin)** |
| <img src="docs/screenshots/product-detail.png" alt="Chi tiết sản phẩm" width="100%" /> | <img src="docs/screenshots/admin.png" alt="Quản trị sản phẩm" width="100%" /> |

## Triển khai

```bash
npm run build
```

Deploy thư mục `dist/` lên Vercel, Netlify hoặc Nginx với các lưu ý:

1. Khai báo `VITE_BACKEND_URL` trước khi build (Vite nhúng tĩnh biến `VITE_*` vào bundle).
2. Cấu hình fallback mọi route SPA về `index.html`.
3. Mở CORS ở backend cho domain frontend, và thêm domain vào Authorized Domains của Firebase nếu bật đăng nhập Google.

## Giấy phép

[MIT](LICENSE)
