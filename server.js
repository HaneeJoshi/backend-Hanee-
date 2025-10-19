import express from 'express';
import colors from 'colors';
import dotenv from 'dotenv';
import morgan from 'morgan';
import cors from "cors";
import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import dashboardroutes from "./routes/dashboardroutes.js";
import profileRoutes from "./routes/profileRoutes.js";
// --- 1. ADD THIS IMPORT ---
import transportRoutes from "./routes/transport_routes.js";

dotenv.config();
//database connection
connectDB();
const app = express();

app.use(cors());
app.use(express.json());
app.use(morgan("dev"));

// -------------------------------------------------------------
// CORRECT ROUTE MOUNTING
// -------------------------------------------------------------

// AUTH: /api/v1/auth
app.use("/api/v1/auth", authRoutes);

// DASHBOARD: Mounted correctly under /api/v1/dashboard
app.use("/api/v1/dashboard", dashboardroutes);

// PROFILE: /api/v1/profile
app.use("/api/v1/profile", profileRoutes);

// --- 2. ADD THIS NEW ROUTE ---
// TRANSPORT: /api/v1/transport
app.use("/api/v1/transport", transportRoutes);


app.get("/", (req, res) => {
    res.send("<h1> Welcome To Your Testing Platform </h1>");
});

const PORT = 3000;

//run listen
app.listen(PORT, () => {
    console.log(`Server is running on Development mode on port 3000`.bgCyan.white);
});