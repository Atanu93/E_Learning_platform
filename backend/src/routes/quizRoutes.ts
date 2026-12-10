import { Router } from "express";

import {
    getQuizByCourseId,
    getQuizById,
    getQuizHistory,
    submitQuiz,
} from "../controllers/quizController.js";

import { authenticate } from "../middleware/auth.js";

const router = Router();

router.get(
    "/course/:courseId",
    getQuizByCourseId
);

router.post(
    "/:quizId/submit",
    authenticate,
    submitQuiz
);

router.get(
    "/:quizId/history",
    authenticate,
    getQuizHistory
);

router.get(
    "/:quizId",
    getQuizById
);

export default router;
