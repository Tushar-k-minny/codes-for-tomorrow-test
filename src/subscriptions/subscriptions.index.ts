import { Router } from "express";
import { prisma } from "../db";

const subscriptionRouter = Router();

subscriptionRouter.post("/", async (req, res) => {
  try {
    const { userId, planId } = req.body;

    if (!(userId && planId)) {
      return res.status(422).json({ message: "Invalid request body" });
    }
    const newSub = await prisma.subscription.create({
      data: {
        userId,
        planId,
        startDate: new Date(),
      },
    });
    return res
      .status(201)
      .json({ message: "subscription added succesfully", data: newSub });
  } catch (error) {
    console.error("error while creating subscriptions", error);
    return res
      .status(500)
      .json({ message: "Error while creating Subscription" });
  }
});

export default subscriptionRouter;
