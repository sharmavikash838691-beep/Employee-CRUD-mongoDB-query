import express from "express";
import path from "path";
const app = express();
const PORT = 3000;
import "./connection/db.js";
import employeeRoutes from "./routes/employeeRouter.js";
import companyRouter from "./routes/companyRouter.js";
import schoolRoutes from "./routes/schoolRouter.js";
import { fileURLToPath } from "url";
import swaggerUi from "swagger-ui-express";
import swaggerDocument from './swagger-output.json' with { type: "json" };
// Parse URL-encoded bodies
app.use(express.urlencoded({ extended: true }));

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Middleware to serve static files (uploaded files)
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Parse JSON bodies
app.use(express.json());

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument))

app.use("/employee", employeeRoutes);
app.use("/company", companyRouter);
app.use("/school", schoolRoutes);
app.listen(PORT, () => {
  console.log(`Server running on Port ${PORT}`);
});
