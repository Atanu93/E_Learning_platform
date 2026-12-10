import { Router } from "express";

import {
    getCourses,
    getCourseById,
    searchCourses,
    createCourse,
    updateCourse,
    deleteCourse,
    getCourseModules,
} from "../controllers/courseController.js";

import { authenticate } from "../middleware/auth.js";
import { authorize } from "../middleware/authorize.js";

const router = Router();

router.get("/", getCourses);

router.get("/search", searchCourses);

router.post(
    "/",
    authenticate,
    authorize("admin"),
    createCourse
);

router.put(
    "/:id",
    authenticate,
    authorize("admin"),
    updateCourse
);

router.delete(
    "/:id",
    authenticate,
    authorize("admin"),
    deleteCourse
);

router.get("/:id/modules", getCourseModules);

router.get("/:id", getCourseById);

export default router;