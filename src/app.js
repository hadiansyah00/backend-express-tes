require("dotenv").config();

const express = require("express");
const cors = require("cors");
const morgan = require("morgan");

const app = express();

// 📦 Import Sequelize
const { sequelize } = require("../models");

// 📚 Swagger
const swaggerUi = require("swagger-ui-express");
const YAML = require("yamljs");
const swaggerDocument = YAML.load("./src/docs/swagger.yaml");

// 🔗 Routes
const userRoutes = require("./routes/userRoutes");
const authRoutes = require("./routes/authRoutes");

// ======================
// 🔧 GLOBAL MIDDLEWARE
// ======================
app.use(cors());
app.use(express.json());
app.use(morgan("dev"));

// ======================
// 📚 API DOCS (FastAPI vibes)
// ======================
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerDocument));

// ======================
// 🔗 ROUTES
// ======================
app.get("/", (req, res) => {
  res.json({
    message: "API Running 🚀",
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);

// ======================
// ❌ 404 HANDLER
// ======================
app.use((req, res) => {
  res.status(404).json({
    message: "Route not found",
  });
});

// ======================
// 💥 GLOBAL ERROR HANDLER
// ======================
app.use((err, req, res, next) => {
  console.error(err);

  res.status(err.status || 500).json({
    message: err.message || "Internal Server Error",
  });
});

// ======================
// 🚀 START SERVER + DB CHECK
// ======================
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await sequelize.authenticate();
    console.log("✅ Database connected");

    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
      console.log(`📚 Docs: http://localhost:${PORT}/api-docs`);
    });
  } catch (error) {
    console.error("❌ DB connection failed:", error.message);
    process.exit(1);
  }
};

startServer();
