const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const Center = require("./models/Center");
const courseRoutes = require("./routes/courseRoutes");

const app = express();

// Middleware
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || "*",
  })
);
app.use(express.json());

// Route mặc định giới thiệu API
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Chào mừng đến với API Trung tâm Đào tạo Tin học",
    endpoints: {
      health: "GET /health",
      center: "GET /api/center",
      courses: "GET /api/courses",
      openCourses: "GET /api/courses?status=true",
      courseDetail: "GET /api/courses/:id",
      searchCourses: "GET /api/courses/search?name=React",
    },
  });
});

/**
 * Chức năng 1: Kiểm tra trạng thái Server
 * GET /health
 */
app.get("/health", (req, res) => {
  const isDbConnected = mongoose.connection.readyState === 1;

  res.status(200).json({
    success: true,
    status: "OK",
    database: isDbConnected ? "connected" : "disconnected",
    message: "Server đang hoạt động bình thường",
    timestamp: new Date().toISOString(),
  });
});

/**
 * Chức năng 2: Lấy thông tin trung tâm
 * GET /api/center
 */
app.get("/api/center", async (req, res, next) => {
  try {
    const center = await Center.findOne()
      .select("-_id name address phone email")
      .lean();

    if (!center) {
      return res.status(404).json({
        success: false,
        message: "Chưa có thông tin trung tâm trong cơ sở dữ liệu.",
      });
    }

    return res.status(200).json({
      success: true,
      data: center,
    });
  } catch (error) {
    return next(error);
  }
});

// Chức năng 3, 4, 5: Quản lý danh sách, chi tiết và tìm kiếm khóa học
app.use("/api/courses", courseRoutes);

// Xử lý route không tồn tại
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Không tìm thấy endpoint: ${req.method} ${req.originalUrl}`,
  });
});

// Xử lý lỗi chung
app.use((err, req, res, next) => {
  console.error("Server error:", err.message);
  res.status(500).json({
    success: false,
    message: "Đã xảy ra lỗi hệ thống trên máy chủ.",
  });
});

module.exports = app;
