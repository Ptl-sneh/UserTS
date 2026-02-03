import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import { connectDb } from "./config/db.ts";
import authRoute from "./routes/authRoute.ts";
import userRoute from "./routes/userRoute.ts";
import roleRoute from './routes/roleRoute.ts';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

connectDb();

// Routes
app.use("/api/auth", authRoute);
app.use("/api/users", userRoute);
app.use("/api/roles",roleRoute);

app.get("/", (req, res) => {
  res.send("Server is running");
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server is running on port http://localhost:${PORT}`);
});
