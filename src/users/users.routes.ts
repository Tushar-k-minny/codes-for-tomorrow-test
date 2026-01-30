import { Router } from "express";
import {
  getBillingSummary,
  getUsageById,
  getUserById,
  register as RegisterController,
} from "./users.controllers";

const userRouter: Router = Router();

userRouter.post("/register", RegisterController);

userRouter.get("/users/:id", getUserById);

userRouter.get("/users/:id/current-usage", getUsageById);

userRouter.get("/users/:id/billing-summary", getBillingSummary);

export default userRouter;
