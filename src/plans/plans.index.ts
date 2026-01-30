import { Router } from "express";
import { prisma } from "../db";

const planRouter = Router();

planRouter.get("/", async (_req, res) => {
  try {
    const plans = await prisma.plan.findMany();
    if (!plans) {
      return res.status(400).json({
        message: "No plans found",
      });
    }
    return res.json({ data: plans });
  } catch {
    return res.status(500).json({ message: "Can not find plans" });
  }
});

planRouter.post("/", async (req, res) => {
  try {
    const { name, monthlyQuota, extraChargePerUnit } = req.body;
    if (!(name && monthlyQuota && extraChargePerUnit)) {
      return res.status(422).json({ message: "Invalid request body" });
    }
    const newPlan = await prisma.plan.create({
      data: {
        name,
        monthlyQuota: Number(monthlyQuota),
        extraChargePerUnit: Number(extraChargePerUnit),
      },
    });
    return res.status(201).json({
      message: "New plan added successfully",
      data: newPlan,
    });
  } catch (error) {
    console.error("Error while adding plan", error);
    return res
      .status(500)
      .json({ message: "Something went wrong while adding plan" });
  }
});

export default planRouter;
