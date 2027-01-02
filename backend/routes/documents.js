import express from "express";
import upload from "../middleware/upload.js";
import { aiLimiter } from "../middleware/rateLimit.js";
import {
  uploadDocument,
  listDocuments,
  getDocument,
  renameDocument,
  deleteDocument,
  listFolders,
  createFolder,
  deleteFolder,
} from "../controllers/documentsController.js";
import { askQuestion } from "../controllers/chatController.js";
import { getSummary } from "../controllers/summaryController.js";
import { generateFlashcards, getFlashcards } from "../controllers/flashcardsController.js";
import {
  generateQuiz,
  getQuiz,
  submitQuizAttempt,
  generateQuizFromFolders,
  analyzeQuizAttempt,
} from "../controllers/quizController.js";

const router = express.Router();

// Folders (MUST be before /:id routes)
router.get("/folders", listFolders);
router.post("/folders", createFolder);
router.delete("/folders", deleteFolder);

// Documents CRUD
router.post("/", upload.single("pdf"), uploadDocument);
router.get("/", listDocuments);
router.get("/:id", getDocument);
router.patch("/:id", renameDocument);
router.delete("/:id", deleteDocument);

// Chat
router.post("/:id/chat", aiLimiter, askQuestion);

// Summary
router.get("/:id/summary", aiLimiter, getSummary);

// Flashcards
router.get("/:id/flashcards", getFlashcards);
router.post("/:id/flashcards", aiLimiter, generateFlashcards);

// Quiz
router.get("/:id/quiz", getQuiz);
router.post("/:id/quiz/generate", aiLimiter, generateQuiz);
router.post("/:id/quiz/attempt", submitQuizAttempt);
// Generate a quiz from multiple folders (body: { folders: ["/path1","/path2"], difficulty, sourceMode, total })
router.post("/quiz/generate-from-folders", aiLimiter, generateQuizFromFolders);
// Analyze a quiz attempt and generate an AI report (body: { questions: [...], answers: [...] })
router.post("/quiz/analyze", aiLimiter, analyzeQuizAttempt);

export default router;
