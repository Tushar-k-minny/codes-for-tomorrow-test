import cors from "cors";
import express from "express";
import morgan from "morgan";
import { prisma } from "./db";
import planRouter from "./plans/plans.index";
import subscriptionRouter from "./subscriptions/subscriptions.index";
import userRouter from "./users/users.routes";

const app = express();

app.use(morgan("dev"));

app.use(cors());

app.use(express.json());

app.get("/", (_req, res) => {
  return res.status(200).json({ message: "App is online" });
});

app.post("/usage", async (req, res) => {
  const { userId, usedUnits, action } = req.body;

  if (!(userId && usedUnits && action)) {
    res.json({ message: "Invalid request body" }).status(422);
  }

  const newUsage = await prisma.usageRecord.create({
    data: {
      action,
      usedUnits,
      userId,
    },
  });

  return res.send({ message: "Usage added successfully", data: newUsage });
});

app.use("/", userRouter);

app.use("/plan", planRouter);

app.use("/subscription", subscriptionRouter);

const port = Number(process.env.PORT) || 5000;

if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL is missing from env");
  process.exit(1);
}

app.listen(port, () => console.log("server is running fine"));
