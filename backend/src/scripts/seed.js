require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("../config/db");
const Center = require("../models/Center");
const Course = require("../models/Course");
const { centerInfo, courses } = require("../data/mockData");

async function runSeed() {
  try {
    await connectDB();

    await Center.deleteMany({});
    await Center.create(centerInfo);

    await Course.deleteMany({});
    await Course.insertMany(courses);

    console.log("Đã reset và nạp lại dữ liệu mẫu thành công lên MongoDB Atlas.");
  } catch (error) {
    console.error("Lỗi khi nạp dữ liệu mẫu:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
}

runSeed();
