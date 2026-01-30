import type { Request, Response } from "express";
import { prisma } from "../db";

export async function register(req: Request, res: Response) {
  try {
    const { name } = req.body;
    if (!name) {
      throw new Error("Invalid Request body");
    }
    const nameExists = await prisma.user.findFirst({
      where: {
        name,
      },
    });

    if (nameExists) {
      throw new Error("User already Exists");
    }

    const newUser = await prisma.user.create({
      data: {
        name,
      },
    });
    return res
      .status(201)
      .json({ message: "New user registered", data: newUser });
  } catch (err) {
    console.error("error while registering", err);
    res.status(500).json({
      message: "Failed to create new User",
    });
  }
}

export async function getUserById(req: Request, res: Response) {
  try {
    const { id } = req.params;
    if (!id) {
      throw new Error("Invalid query data");
    }

    const user = await prisma.user.findFirst({
      where: { id: id as string },
      include: {
        subscriptions: true,
        usageRecords: true,
      },
    });

    if (!user) {
      throw new Error("User does not exists");
    }
    return res.status(200).json({ data: user });
  } catch (error) {
    console.error("Error while getting user", error);
    return res.status(500).json({ message: "Error while getting User" });
  }
}

export async function getUsageById(req: Request, res: Response) {
  try {
    const { id } = req.params;

    if (!id) {
      throw new Error("Invalid query data");
    }

    const lastMonthDate = new Date();
    lastMonthDate.setDate(lastMonthDate.getMonth() - 1);
    console.log(lastMonthDate, "last");

    const usage = await prisma.user.findFirst({
      where: {
        id: id as string,
      },
      include: {
        usageRecords: {
          where: {
            createdAt: {
              gte: lastMonthDate,
            },
          },
        },
        subscriptions: {
          where: {
            startDate: {
              gte: lastMonthDate,
            },
          },
          include: {
            plan: true,
          },
        },
      },
    });

    if (!usage) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    const totalUsedUnits = usage.usageRecords.reduce((acc, curr) => {
      return acc + curr.usedUnits;
    }, 0);

    const activePlan = usage.subscriptions[0]?.plan;

    if (!activePlan) {
      return res.status(400).json({ message: "No active Subscriptions" });
    }

    res.json({
      data: {
        units: totalUsedUnits,
        remaining: activePlan?.monthlyQuota - totalUsedUnits,
        activePlan,
      },
    });
  } catch (error) {
    console.error("Error occurred", error);
  }
}

export async function getBillingSummary(req: Request, res: Response) {
  try {
    const { id } = req.params;
    if (!id) {
      return res.status(404).json({ message: "User Not found" });
    }

    const thisMonth = new Date();
    thisMonth.setDate(1);
    thisMonth.setHours(0, 0, 0, 0);

    const summary = await prisma.user.findFirst({
      where: {
        id: id as string,
      },
      include: {
        usageRecords: {
          where: {
            createdAt: {
              gte: thisMonth,
            },
          },
        },
        subscriptions: {
          where: {
            startDate: {
              gte: thisMonth,
            },
          },
          include: {
            plan: true,
          },
        },
      },
    });

    if (!summary?.subscriptions?.length) {
      return res.status(400).json({ message: "No active Subscriptions" });
    }
    const currentPlan = summary.subscriptions[0]?.plan;

    if (!currentPlan) {
      return res.status(400).json({ message: "No plans found" });
    }

    const totalUsage = summary.usageRecords.reduce((acc, curr) => {
      return acc + curr.usedUnits;
    }, 0);

    let extraUnits = totalUsage - currentPlan?.monthlyQuota;
    if (extraUnits < 0) {
      extraUnits = 0;
    }
    const extraCharge: number =
      extraUnits * Number(currentPlan.extraChargePerUnit);

    return res.json({
      totalUsage,
      extraUnits,
      extraCharge,
      activePlanQuota: currentPlan.monthlyQuota,
      activePlan: currentPlan,
    });
  } catch (error) {
    console.error("Error while getting billing summary", error);
    return res
      .status(500)
      .json({ message: "Something went wrong while getting billing summary" });
  }
}
