const express = require("express");
const Course = require("../models/Course");

const router = express.Router();

const COURSE_PROJECTION = "-_id id courseName duration tuition description status";

function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Chức năng 3: Hiển thị danh sách khóa học
 * GET /api/courses
 * Hỗ trợ lọc theo trạng thái mở lớp:
 *   - ?status=true  (hoặc ?status=open hoặc ?open=true) -> chỉ các khóa học đang mở
 *   - ?status=false (hoặc ?status=closed hoặc ?open=false) -> các khóa học đã đóng
 */
router.get("/", async (req, res, next) => {
  try {
    const { status, open } = req.query;
    const filterParam = status !== undefined ? status : open;
    const query = {};
    let filterLabel = "all";

    if (filterParam !== undefined && filterParam !== "") {
      const normalized = String(filterParam).trim().toLowerCase();

      if (normalized === "true" || normalized === "open" || normalized === "1") {
        query.status = true;
        filterLabel = "open";
      } else if (
        normalized === "false" ||
        normalized === "closed" ||
        normalized === "0"
      ) {
        query.status = false;
        filterLabel = "closed";
      } else {
        return res.status(400).json({
          success: false,
          message:
            "Tham số lọc không hợp lệ. Vui lòng dùng status=true (đang mở) hoặc status=false (đã đóng).",
        });
      }
    }

    const courses = await Course.find(query)
      .select(COURSE_PROJECTION)
      .sort({ id: 1 })
      .lean();

    return res.status(200).json({
      success: true,
      filter: filterLabel,
      total: courses.length,
      data: courses,
    });
  } catch (error) {
    return next(error);
  }
});

/**
 * Chức năng 5: Tìm kiếm khóa học theo tên (không phân biệt hoa thường)
 * GET /api/courses/search?name=React
 * Lưu ý: Đặt route /search TRƯỚC /:id để tránh xung đột với tham số động :id
 */
router.get("/search", async (req, res, next) => {
  try {
    const { name } = req.query;

    if (!name || !String(name).trim()) {
      return res.status(400).json({
        success: false,
        message: "Vui lòng cung cấp từ khóa tìm kiếm qua tham số ?name=...",
        data: [],
      });
    }

    const keyword = String(name).trim();
    const matchedCourses = await Course.find({
      courseName: { $regex: escapeRegex(keyword), $options: "i" },
    })
      .select(COURSE_PROJECTION)
      .sort({ id: 1 })
      .lean();

    if (matchedCourses.length === 0) {
      return res.status(404).json({
        success: false,
        keyword,
        total: 0,
        message: `Không tìm thấy khóa học nào phù hợp với từ khóa "${keyword}".`,
        data: [],
      });
    }

    return res.status(200).json({
      success: true,
      keyword,
      total: matchedCourses.length,
      data: matchedCourses,
    });
  } catch (error) {
    return next(error);
  }
});

/**
 * Chức năng 4: Xem chi tiết khóa học theo mã id
 * GET /api/courses/:id
 */
router.get("/:id", async (req, res, next) => {
  try {
    const courseId = Number(req.params.id);

    if (!Number.isInteger(courseId) || courseId <= 0) {
      return res.status(400).json({
        success: false,
        message: `Mã khóa học "${req.params.id}" không hợp lệ. Vui lòng nhập số nguyên dương.`,
      });
    }

    const course = await Course.findOne({ id: courseId })
      .select(COURSE_PROJECTION)
      .lean();

    if (!course) {
      return res.status(404).json({
        success: false,
        message: `Không tìm thấy khóa học với mã id = ${courseId}.`,
      });
    }

    return res.status(200).json({
      success: true,
      data: course,
    });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
