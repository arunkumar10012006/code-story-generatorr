import express from "express";
import { loginUser, getUserHistory } from "../controllers/authController.js";

const router = express.Router();

router.post("/login", loginUser);
router.get("/history/:userId", getUserHistory);

export default router;
