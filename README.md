# Hệ thống API Trung tâm Đào tạo Tin học

Dự án được chia thành 2 thư mục `backend` (Node.js + Express + MongoDB Atlas) và `frontend` (React + Vite).

## Cấu trúc thư mục

```text
BT_WEB/
├── backend/                     # Ứng dụng Backend (Node.js + Express + Mongoose)
│   ├── src/
│   │   ├── config/
│   │   │   ├── db.js            # Kết nối MongoDB Cloud (Atlas)
│   │   │   └── seedData.js      # Tự động nạp dữ liệu mẫu khi DB trống
│   │   ├── data/mockData.js     # Dữ liệu mẫu khởi tạo ban đầu
│   │   ├── models/
│   │   │   ├── Center.js        # Mongoose Schema thông tin trung tâm
│   │   │   └── Course.js        # Mongoose Schema khóa học
│   │   ├── routes/courseRoutes.js
│   │   ├── scripts/seed.js      # Script reset & nạp lại dữ liệu mẫu
│   │   ├── app.js               # Cấu hình Express, CORS và các route
│   │   └── server.js            # Kết nối DB & khởi chạy HTTP server
│   ├── postman_collection.json
│   └── package.json
├── frontend/                 # Giao diện React (Vite) gọi các API backend
│   ├── src/
│   │   ├── api/courseApi.js
│   │   ├── App.js
│   │   ├── main.js
│   │   └── styles.css
│   └── package.json
└── render.yaml               # Cấu hình triển khai nhanh Backend lên Render
```

## Danh sách API Backend

| Chức năng | Phương thức | Endpoint | Mô tả |
| --- | --- | --- | --- |
| Kiểm tra trạng thái Server | `GET` | `/health` | Trả về trạng thái hoạt động của server |
| Lấy thông tin trung tâm | `GET` | `/api/center` | Trả về tên, địa chỉ, SĐT, email trung tâm |
| Danh sách khóa học | `GET` | `/api/courses` | Trả về toàn bộ khóa học |
| Lọc khóa học đang mở | `GET` | `/api/courses?status=true` | Chỉ trả về các khóa học có `status: true` |
| Xem chi tiết khóa học | `GET` | `/api/courses/:id` | Trả về chi tiết khóa học theo `id` (404 nếu không tồn tại) |
| Tìm kiếm khóa học | `GET` | `/api/courses/search?name=React` | Tìm theo tên khóa học, không phân biệt hoa thường |

## Hướng dẫn chạy Local

### 1. Chạy Backend
Cấu hình biến môi trường `MONGO_URI` trong `backend/.env` (xem mẫu ở `backend/.env.example`), sau đó chạy:
```bash
cd backend
npm install
npm start
```
Backend tự động kết nối MongoDB Atlas, tự tạo dữ liệu mẫu nếu collection đang trống, và chạy tại `http://localhost:3000`. Nếu muốn reset lại dữ liệu mẫu:
```bash
npm run seed
```

### 2. Chạy Frontend
```bash
cd frontend
npm install
npm run dev
```
Frontend mặc định chạy tại: `http://localhost:5173` (kết nối mặc định tới `http://localhost:3000`, có thể đổi qua biến môi trường `VITE_API_BASE_URL`).

## Kiểm thử bằng Postman

Import file `backend/postman_collection.json` vào Postman, sau đó đổi biến `baseUrl` thành `http://localhost:3000` (khi test local) hoặc URL trên Render sau khi deploy.

## Hướng dẫn triển khai Backend lên Render

1. Đẩy toàn bộ mã nguồn lên một repository GitHub.
2. Đăng nhập [Render](https://render.com) → chọn **New +** → **Web Service** (hoặc dùng **Blueprint** với file `render.yaml` có sẵn).
3. Chọn repository GitHub vừa tạo và cấu hình:
   - **Root Directory**: `backend`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Environment Variables**: thêm `MONGO_URI` (chuỗi kết nối MongoDB Atlas của bạn).
4. Nhấn **Create Web Service** và kiểm tra các endpoint qua địa chỉ `https://<ten-service>.onrender.com/health`, `/api/center`, `/api/courses`, `/api/courses/1`, `/api/courses/search?name=React`.
