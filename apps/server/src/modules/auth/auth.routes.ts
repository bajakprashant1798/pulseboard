import { Router } from "express";
import { AuthController } from "./auth.controller.js";
import { protect } from "@/common/middleware/auth.middleware.js";

import {
  loginSchema,
  registerSchema,
} from "./auth.validation.js";

import { validate } from "@/common/middleware/validate.middleware.js";

const router = Router();

router.get(
  "/me",
  protect,
  AuthController.me
);

router.post(
  "/register",

  validate(registerSchema),

  AuthController.register
);

router.post(
  "/login",

  validate(loginSchema),

  AuthController.login
);

router.post(
  "/refresh",

  AuthController.refresh
);

router.post(
  "/logout",
  protect,
  AuthController.logout
);

export default router;