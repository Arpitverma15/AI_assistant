import express from "express";
import { createRoom, joinRoom } from "../controllers/quizRoomsController.js";

const router = express.Router();

router.post("/", createRoom);
router.post("/join", joinRoom);

export default router;
