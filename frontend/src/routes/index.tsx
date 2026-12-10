import { Route, Routes } from "react-router";

import { ROUTES } from "../constants/routes";
import LoginPage from "../pages/LoginPage";
import RegisterPage from "../pages/RegisterPage";

import CourseCatalog from "../components/CourseCatalog";
import CourseDetailPage from "../pages/CourseDetailPage";
import NotFoundPage from "../pages/NotFoundPage";

import ProfilePage from "../pages/ProfilePage";
import MyCoursesPage from "../pages/MyCoursesPage";
import LearnCoursePage from "../pages/LearnCoursePage";

import ProtectedRoute from "../components/auth/ProtectedRoute";


export default function AppRoutes() {
    return (
        <Routes>
            {/* Public routes */}
            <Route path={ROUTES.HOME} element={<CourseCatalog />} />

            <Route
                path={ROUTES.COURSE_DETAIL}
                element={<CourseDetailPage />}
            />

            <Route path={ROUTES.LOGIN} element={<LoginPage />} />
            <Route path={ROUTES.REGISTER} element={<RegisterPage />} />

            {/* Protected routes */}
            <Route element={<ProtectedRoute />}>
                <Route
                    path={ROUTES.PROFILE}
                    element={<ProfilePage />}
                />

                <Route
                    path={ROUTES.MY_COURSES}
                    element={<MyCoursesPage />}
                />
                <Route
                    path={ROUTES.LEARN_COURSE}
                    element={<LearnCoursePage />}
                />
            </Route>

            {/* Not found */}
            <Route path="*" element={<NotFoundPage />} />
        </Routes>
    );
}