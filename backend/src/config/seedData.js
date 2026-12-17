const Center = require("../models/Center");
const Course = require("../models/Course");
const { centerInfo, courses } = require("../data/mockData");

async function seedDatabaseIfEmpty() {
  const centerCount = await Center.countDocuments();
  if (centerCount === 0) {
    await Center.create(centerInfo);
    console.log("Đã khởi tạo dữ liệu mẫu cho collection centers.");
  }

  const courseCount = await Course.countDocuments();
  if (courseCount === 0) {
    await Course.insertMany(courses);
    console.log(`Đã khởi tạo ${courses.length} khóa học mẫu cho collection courses.`);
  }
}

module.exports = seedDatabaseIfEmpty;
