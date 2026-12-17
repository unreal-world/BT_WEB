const centerInfo = {
  name: "Trung tâm Đào tạo Tin học SPKT Tech",
  address: "01 Võ Văn Ngân, Phường Linh Chiểu, TP. Thủ Đức, TP. Hồ Chí Minh",
  phone: "028 3896 8641",
  email: "lienhe@spkttech.edu.vn",
};

const courses = [
  {
    id: 1,
    courseName: "Lập trình ReactJS từ cơ bản đến nâng cao",
    duration: 48,
    tuition: 4500000,
    description:
      "Xây dựng giao diện web hiện đại với React Hooks, React Router, quản lý state và tích hợp RESTful API.",
    status: true,
  },
  {
    id: 2,
    courseName: "Lập trình Backend với Node.js và Express",
    duration: 45,
    tuition: 4200000,
    description:
      "Thiết kế và triển khai RESTful API, xử lý middleware, xác thực người dùng và deploy ứng dụng lên Render.",
    status: true,
  },
  {
    id: 3,
    courseName: "React Native - Lập trình ứng dụng di động đa nền tảng",
    duration: 54,
    tuition: 5200000,
    description:
      "Phát triển ứng dụng iOS và Android từ một mã nguồn duy nhất bằng React Native và Expo.",
    status: true,
  },
  {
    id: 4,
    courseName: "Lập trình Python cho Phân tích Dữ liệu",
    duration: 40,
    tuition: 3800000,
    description:
      "Làm chủ Python, Pandas, NumPy và Matplotlib để xử lý, phân tích và trực quan hóa dữ liệu thực tế.",
    status: false,
  },
  {
    id: 5,
    courseName: "Cơ sở dữ liệu SQL và Thiết kế Hệ thống",
    duration: 36,
    tuition: 3200000,
    description:
      "Chuẩn hóa cơ sở dữ liệu, viết truy vấn SQL tối ưu với PostgreSQL và thiết kế lược đồ cho ứng dụng web.",
    status: true,
  },
  {
    id: 6,
    courseName: "Thiết kế giao diện UI/UX với Figma",
    duration: 30,
    tuition: 2900000,
    description:
      "Quy trình nghiên cứu người dùng, wireframe, design system và prototype tương tác bằng Figma.",
    status: false,
  },
];

module.exports = {
  centerInfo,
  courses,
};
