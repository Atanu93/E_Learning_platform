import { Router } from "express";

import {
  registerUser,
  loginUser,
  refreshAccessToken,
  logoutUser,
  getUserProfile,
  updateUserProfile,
  enrollInCourse,
  getEnrolledCourses,
  getUserQuizScores,
  getCourseProgress,
  completeCourseLesson,
  updateLastAccessedLesson,
} from "../controllers/userController.js";

import { authenticate } from "../middleware/auth.js";

const router = Router();

router.post(
  "/register",
  registerUser
);

router.post(
  "/login",
  loginUser
);

router.post(
  "/refresh",
  refreshAccessToken
);

router.post(
  "/logout",
  logoutUser
);

router.get(
  "/:userId/scores",
  authenticate,
  getUserQuizScores
);

router.get(
  "/:id/enrolled",
  authenticate,
  getEnrolledCourses
);

router.get(
  "/:id",
  authenticate,
  getUserProfile
);

router.put(
  "/:id",
  authenticate,
  updateUserProfile
);

router.post(
  "/:id/enroll/:courseId",
  authenticate,
  enrollInCourse
);

router.get(
  "/:userId/progress/:courseId",
  authenticate,
  getCourseProgress
);

router.put(
  "/:userId/progress/:courseId/lesson/:lessonId",
  authenticate,
  completeCourseLesson
);

router.put(
  "/:userId/progress/:courseId/last-accessed",
  authenticate,
  updateLastAccessedLesson
);

export default router;