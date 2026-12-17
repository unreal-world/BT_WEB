const mongoose = require("mongoose");

async function connectDB() {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri) {
    throw new Error("Thiếu biến môi trường MONGO_URI trong file .env");
  }

  const conn = await mongoose.connect(mongoUri);
  console.log(`Đã kết nối MongoDB Atlas: ${conn.connection.host}/${conn.connection.name}`);
  return conn;
}

module.exports = connectDB;
