export type CourseLevel = "beginner" | "intermediate" | "advanced";

export interface CourseLesson {
    id: string;
    title: string;
    content: string;
    duration: number;
}

export interface CourseModule {
    id: string;
    title: string;
    description: string;
    lessons: CourseLesson[];
}

export interface Course {
    _id: string;
    title: string;
    description: string;
    category: string;
    instructor: string;
    duration: number;
    level: CourseLevel;
    price: number;
    students: number;
    rating: number;
    image: string;
    modules: CourseModule[];
    tags: string[];
    createdAt?: string;
    updatedAt?: string;
}


export type CourseSortBy = "createdAt" | "price" | "rating";

export type CourseSortOrder = "asc" | "desc";

export interface CourseFilters {
    q?: string;
    category?: string;
    level?: CourseLevel;
    minPrice?: number;
    maxPrice?: number;
    minRating?: number;
    sortBy?: CourseSortBy;
    sortOrder?: CourseSortOrder;
    page?: number;
    limit?: number;
}


export interface ApiResponse<T> {
    success: boolean;
    data: T;
    message?: string;
}


export interface CoursePagination {
    page: number;
    limit: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
}

export interface CoursesListResponse {
    success: boolean;
    count: number;
    totalCourses: number;
    pagination: CoursePagination;
    courses: Course[];
}


// Authentication types

export type UserRole = "student" | "admin";

export interface AuthUser {
    id: string;
    name: string;
    email: string;
    role: UserRole;
}

export interface RegisterPayload {
    name: string;
    email: string;
    password: string;
}

export interface LoginPayload {
    email: string;
    password: string;
}

export interface AuthResponse {
    success: boolean;
    message: string;
    accessToken: string;
    user: AuthUser;
}

export interface RegisterResponse {
    success: boolean;
    message: string;
    user: AuthUser;
}

export interface BasicResponse {
    success: boolean;
    message: string;
}


/**
 * Supported quiz question types.
 */
export type QuizQuestionType =
    | "multiple-choice"
    | "true-false"
    | "short-answer";

/**
 * A quiz question returned by the backend.
 * Correct answers and explanations are intentionally excluded.
 */
export interface QuizQuestion {
    id: string;
    questionText: string;
    questionType: QuizQuestionType;
    options: string[];
    points: number;
}

/**
 * Quiz information returned by the GET endpoints.
 */
export interface Quiz {
    _id: string;
    courseId: string;
    title: string;
    description: string;
    questions: QuizQuestion[];
    passingScore: number;
    totalPoints: number;
    createdAt: string;
}

/**
 * A student's answer to one question.
 */
export interface QuizAnswer {
    questionId: string;
    answer: string;
}

/**
 * Payload sent when submitting a quiz.
 */
export interface QuizSubmissionPayload {
    answers: QuizAnswer[];
}

/**
 * Result for an individual question after submission.
 */
export interface QuizQuestionResult {
    questionId: string;
    answer: string;
    correctAnswer: string;
    isCorrect: boolean;
    pointsEarned: number;
    pointsPossible: number;
    explanation: string;
}

/**
 * Overall quiz score returned by the backend.
 */
export interface QuizScoreResult {
    score: number;
    totalPoints: number;
    percentage: number;
    passed: boolean;
    passingScore: number;
    results: QuizQuestionResult[];
    attempts: number;
}

/**
 * GET quiz API response.
 */
export interface QuizResponse {
    success: boolean;
    quiz: Quiz;
}

/**
 * POST quiz submission API response.
 */
export interface QuizSubmissionResponse {
    success: boolean;
    message: string;
    quizId: string;
    result: QuizScoreResult;
}

/**
 * A single historical attempt for a quiz.
 */
export interface QuizAttempt {
    quizId: string;
    courseId: string;
    attemptNumber: number;
    score: number;
    totalPoints: number;
    percentage: number;
    passed: boolean;
    passingScore: number;
    completedAt: string;
}

/**
 * GET quiz history API response.
 */
export interface QuizHistoryResponse {
    success: boolean;
    quizId: string;
    totalAttempts: number;
    attempts: QuizAttempt[];
}



/**
 * A course returned by the RAG retrieval service.
 */
export interface SourceCourse {
    id: string;
    title: string;
    category: string;
    relevanceScore?: number;
}

/**
 * Payload sent when asking the chatbot a question.
 */
export interface ChatRequest {
    message: string;
}

/**
 * Data returned after sending a chatbot message.
 */
export interface ChatMessageData {
    chatId: string;
    message: string;
    response: string;
    sourceCourses: SourceCourse[];
    timestamp: string;
}

/**
 * API response for sending a chatbot message.
 */
export interface ChatResponse {
    success: boolean;
    data: ChatMessageData;
}

/**
 * A single conversation entry returned from chat history.
 */
export interface ChatHistoryItem {
    _id: string;
    messageText: string;
    response: string;
    relatedCourseIds: string[];
    timestamp: string;
}

/**
 * API response for retrieving chat history.
 */
export interface ChatHistoryResponse {
    success: boolean;
    data: ChatHistoryItem[];
}

/**
 * API response for clearing chat history.
 */
export interface ClearChatHistoryResponse {
    success: boolean;
    message: string;
    deletedCount: number;
}

