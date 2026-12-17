require("dotenv").config();
const app = require("./app");
const connectDB = require("./config/db");
const seedDatabaseIfEmpty = require("./config/seedData");

const PORT = process.env.PORT || 3000;

async function startServer() {
  try {
    await connectDB();
    await seedDatabaseIfEmpty();

    app.listen(PORT, () => {
      console.log(`Server đang chạy tại http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Không thể khởi động server:", error.message);
    process.exit(1);
  }
}

startServer();
