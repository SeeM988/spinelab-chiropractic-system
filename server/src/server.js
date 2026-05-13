import dotenv from "dotenv";
import app from "./app.js";

dotenv.config();

const port = Number(process.env.PORT || 5000);

if (!process.env.JWT_SECRET) {
  console.warn("JWT_SECRET is not set. Add it to server/.env before running in production.");
}

app.listen(port, () => {
  console.log(`SpineLab API running on http://localhost:${port}`);
});
