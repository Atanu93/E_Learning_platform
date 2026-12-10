import type { Course } from "../types";

const coversById: Record<string, string> = {
  course_001: "/images/courses/javascript-fundamentals.jpg",
  course_002: "/images/courses/react-modern-web.jpg",
  course_003: "/images/courses/python-data-science.jpg",
  course_004: "/images/courses/node-express-backend.jpg",
  course_005: "/images/courses/mongodb-database.jpg",
  course_006: "/images/courses/typescript-patterns.jpg",
  course_007: "/images/courses/machine-learning.jpg",
  course_008: "/images/courses/tailwind-web-design.jpg",
  course_009: "/images/courses/mern-stack.jpg",
  course_010: "/images/courses/git-github.jpg",
};

export function getCourseCoverImage(course: Pick<Course, "_id" | "title" | "image">): string {
  const savedCover = coversById[course._id];
  if (savedCover) return savedCover;

  const title = course.title.toLowerCase();
  if (title.includes("javascript")) return coversById.course_001;
  if (title.includes("react")) return coversById.course_002;
  if (title.includes("python")) return coversById.course_003;
  if (title.includes("node") || title.includes("express")) return coversById.course_004;
  if (title.includes("mongo")) return coversById.course_005;
  if (title.includes("typescript")) return coversById.course_006;
  if (title.includes("machine learning") || title.includes("data science")) return coversById.course_007;
  if (title.includes("tailwind") || title.includes("web design")) return coversById.course_008;
  if (title.includes("mern") || title.includes("full stack")) return coversById.course_009;
  if (title.includes("git") || title.includes("github")) return coversById.course_010;

  if (course.image && !course.image.includes("placeholder.com")) return course.image;
  return coversById.course_009;
}
