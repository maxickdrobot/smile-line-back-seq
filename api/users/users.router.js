import express from "express";
import * as usersController from "./users.controller.js";
import * as usersMiddleware from "./users.middleware.js";
import * as authMiddleware from "../common/middleware/auth.middleware.js";

const router = express.Router();

router.get(
  "/verify-email/:token",
  [usersMiddleware.checkToken, usersMiddleware.checkNotVarificationUser],
  usersController.verifyEmail,
);

router.post(
  "/register",
  [
    usersMiddleware.checkNotAuth,
    usersMiddleware.validateRegisterUser,
    usersMiddleware.checkUserNotExist,
  ],
  usersController.register,
);

router.post(
  "/login",
  [
    usersMiddleware.checkNotAuth,
    usersMiddleware.validateLoginUser,
    usersMiddleware.checkVarificationUser,
    usersMiddleware.handleLoginErrors,
  ],
  usersController.login,
);

router.post("/logout", [authMiddleware.checkAuth], usersController.logout);
router.get("/me", [authMiddleware.checkAuth], usersController.getCurrentUser);

router.get("/search", [authMiddleware.checkAuth], usersController.findUsers);
export default router;
