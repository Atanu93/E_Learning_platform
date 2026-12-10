export const ROUTES = {
  HOME: "/",
  COURSE_DETAIL: "/courses/:id",

  LOGIN: "/login",
  REGISTER: "/register",

  PROFILE: "/profile",
  MY_COURSES: "/my-courses",

  LEARN_COURSE: "/learn/:courseId",
} as const;

export const getCourseDetailRoute = (id: string): string =>
  `/courses/${encodeURIComponent(id)}`;

