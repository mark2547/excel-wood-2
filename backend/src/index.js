import "dotenv/config";
import express from "express";
import morgan from "morgan";
import cors from "cors";
import cookieParser from "cookie-parser";
import path from "path";
import { fileURLToPath } from "url";

import authRoutes from "./routes/auth.js";
import facilitiesRoutes from "./routes/facilities.js";
import facilityStaffRoutes from "./routes/facility-staff.js";
import facilityAdminsRoutes from "./routes/facility-admins.js";
import equipmentsRoutes from "./routes/equipments.js";
import equipmentStatusesRoutes from "./routes/equipment-statuses.js";
import materialInventoriesRoutes from "./routes/material-inventories.js";
import materialsRoutes from "./routes/materials.js";
import amphoesRoutes from "./routes/amphoes.js";
import tambonsRoutes from "./routes/tambons.js";
import villagesRoutes from "./routes/villages.js";
import equipmentTypesRoutes from "./routes/equipment-types.js";
import equipmentCategoriesRoutes from "./routes/equipment-categories.js";
import fiscalYearsRoutes from "./routes/fiscal-years.js";
import fiscalYearEquipmentAssignmentsRoutes from "./routes/fiscal-year-equipment-assignments.js";
import fiscalYearMaterialAssignmentsRoutes from "./routes/fiscal-year-material-assignments.js";
import assistanceRequestsRoutes from "./routes/assistance-requests.js";
import surveyRequestsRoutes from "./routes/survey-requests.js";
import purchaseOrdersRoutes from "./routes/purchase-orders.js";

// Survey System Routes
import patientTypesRoutes from "./routes/patient-types.js";
import disabilityTypesRoutes from "./routes/disability-types.js";
import sexesRoutes from "./routes/sexes.js";
import prefixesRoutes from "./routes/prefixes.js";
import positionsRoutes from "./routes/positions.js";
import membersRoutes from "./routes/members.js";
import householdsRoutes from "./routes/households.js";
import surveysRoutes from "./routes/surveys.js";
import serviceAreasRoutes from "./routes/service-areas.js";
import dashboardStatsRoutes from "./routes/dashboard-stats.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

app.use(
  cors({
    origin: [
      "http://localhost:5173",
    ],
    credentials: true,
  })
);

// app.use(
//   cors({
//     origin: 
//      "https://reg.snru.ac.th" 
//     ,
//     credentials: true,
//   })
// );

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(morgan("dev"));

// Global Debug Logger
app.use((req, res, next) => {
  console.log(`GLOBAL DEBUG: Received ${req.method} request for ${req.url}`);
  next();
});

// serve static files (uploads)
app.use("/uploads", express.static(path.join(__dirname, "../public/uploads")));

// Health Check
app.get("/api", (req, res) => {
  res.send("API is Running...");
});

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/facilities", facilitiesRoutes);
app.use("/api/facility-staff", facilityStaffRoutes);
app.use("/api/facility-admins", facilityAdminsRoutes);
app.use("/api/equipments", equipmentsRoutes);
app.use("/api/equipment-statuses", equipmentStatusesRoutes);
app.use("/api/material-inventories", materialInventoriesRoutes);
app.use("/api/materials", materialsRoutes);
app.use("/api/amphoes", amphoesRoutes);
app.use("/api/tambons", tambonsRoutes);
app.use("/api/villages", villagesRoutes);
app.use("/api/equipment-types", equipmentTypesRoutes);
app.use("/api/equipment-categories", equipmentCategoriesRoutes);
app.use("/api/prefixes", prefixesRoutes);
app.use("/api/positions", positionsRoutes);

// Survey System Routes
app.use("/api/patient-types", patientTypesRoutes);
app.use("/api/disability-types", disabilityTypesRoutes);
app.use("/api/sexes", sexesRoutes);
app.use("/api/prefixes", prefixesRoutes);
app.use("/api/members", membersRoutes);
app.use("/api/households", householdsRoutes);
app.use("/api/surveys", surveysRoutes);
app.use("/api/service-areas", serviceAreasRoutes);
app.use("/api/stats", dashboardStatsRoutes);

// Fiscal Year Management Routes
app.use("/api/fiscal-years", fiscalYearsRoutes);
app.use("/api/fiscal-year-equipment-assignments", fiscalYearEquipmentAssignmentsRoutes);
app.use("/api/fiscal-year-material-assignments", fiscalYearMaterialAssignmentsRoutes);

// Assistance Request Routes
app.use("/api/assistance-requests", assistanceRequestsRoutes);

// Survey Request Routes
app.use("/api/survey-requests", surveyRequestsRoutes);

// Purchase Order Routes
app.use("/api/purchase-orders", purchaseOrdersRoutes);

// Purchase Order Routes
app.use("/api/purchase-orders", purchaseOrdersRoutes);

// Global Error Handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    status: "error",
    message: err.message || "Internal Server Error",
  });
});

// Start Server
const PORT = process.env.PORT || 8181;

const server = app.listen(PORT, () => {
  console.log(`Backend Server Started on port ${PORT}`);
});

// Debugging server exit
process.on('exit', (code) => {
  console.log(`About to exit with code: ${code}`);
});

process.on('SIGINT', () => {
  console.log('Received SIGINT. Press Control-D to exit.');
  process.exit();
});

process.on('SIGTERM', () => {
  console.log('Received SIGTERM.');
  process.exit();
});


