import bcrypt from "bcryptjs";
import mongoose from "mongoose";

import { connectDatabase } from "../config/database.js";
import { env } from "../config/environment.js";

import { Course } from "../models/Course.js";
import { Quiz } from "../models/Quiz.js";
import { User } from "../models/User.js";
import { RefreshToken } from "../models/RefreshToken.js";
import { ChatMessage } from "../models/ChatMessage.js";

const shouldReset = process.argv.includes("--reset");
const confirmReset = process.argv.includes("--confirm-reset");

const courses = [
    {
        _id: "course_001",
        title: "JavaScript Fundamentals",
        description:
            "Learn JavaScript from scratch. Master variables, functions, loops, arrays, objects, and DOM manipulation. Perfect for beginners wanting to start web development.",
        category: "Web Development",
        instructor: "John Smith",
        duration: 40,
        level: "beginner",
        price: 49.99,
        students: 2543,
        rating: 4.8,
        image: "https://via.placeholder.com/300x200?text=JavaScript",
        tags: ["javascript", "web", "beginner", "programming"],
        modules: [
            {
                id: "mod_001",
                title: "Introduction & Setup",
                description: "Getting started with JavaScript",
                lessons: [
                    {
                        id: "les_001",
                        title: "What is JavaScript?",
                        content:
                            "JavaScript is a dynamic programming language used in web browsers to create interactive experiences...",
                        duration: 15,
                    },
                    {
                        id: "les_002",
                        title: "Setting up your first program",
                        content:
                            "Learn how to set up your development environment with VS Code and Node.js...",
                        duration: 20,
                    },
                ],
            },
        ],
    },
    {
        _id: "course_002",
        title: "React.js for Modern Web Development",
        description:
            "Master React with hooks, state management, and component architecture. Build scalable single-page applications. Includes real-world projects.",
        category: "Web Development",
        instructor: "Sarah Johnson",
        duration: 50,
        level: "intermediate",
        price: 79.99,
        students: 1876,
        rating: 4.9,
        image: "https://via.placeholder.com/300x200?text=React",
        tags: ["react", "javascript", "frontend", "intermediate"],
        modules: [],
    },
    {
        _id: "course_003",
        title: "Python for Data Science",
        description:
            "Comprehensive guide to Python programming and data science. Learn NumPy, Pandas, Matplotlib. Analyze real-world datasets. Includes machine learning basics.",
        category: "Data Science",
        instructor: "Dr. Michael Chen",
        duration: 60,
        level: "intermediate",
        price: 89.99,
        students: 3421,
        rating: 4.7,
        image: "https://via.placeholder.com/300x200?text=Python",
        tags: ["python", "data-science", "analytics", "intermediate"],
        modules: [],
    },
    {
        _id: "course_004",
        title: "Node.js & Express Backend Development",
        description:
            "Build scalable backend applications with Node.js and Express. RESTful APIs, authentication, database integration, deployment strategies.",
        category: "Backend Development",
        instructor: "Alex Rodriguez",
        duration: 45,
        level: "intermediate",
        price: 69.99,
        students: 1543,
        rating: 4.8,
        image: "https://via.placeholder.com/300x200?text=Node",
        tags: ["nodejs", "express", "backend", "api"],
        modules: [],
    },
    {
        _id: "course_005",
        title: "MongoDB NoSQL Database",
        description:
            "Master MongoDB from basics to advanced. Document-based database design, indexing, aggregation pipeline, replication, sharding for production.",
        category: "Database",
        instructor: "Emma Wilson",
        duration: 35,
        level: "beginner",
        price: 59.99,
        students: 987,
        rating: 4.6,
        image: "https://via.placeholder.com/300x200?text=MongoDB",
        tags: ["mongodb", "database", "nosql", "beginner"],
        modules: [],
    },
    {
        _id: "course_006",
        title: "TypeScript Advanced Patterns",
        description:
            "Deep dive into TypeScript. Generic types, decorators, conditional types, utility types. Build maintainable, type-safe applications.",
        category: "Programming",
        instructor: "James Taylor",
        duration: 38,
        level: "advanced",
        price: 99.99,
        students: 534,
        rating: 4.9,
        image: "https://via.placeholder.com/300x200?text=TypeScript",
        tags: ["typescript", "programming", "advanced", "types"],
        modules: [],
    },
    {
        _id: "course_007",
        title: "Machine Learning Fundamentals",
        description:
            "Introduction to ML algorithms. Supervised learning, unsupervised learning, neural networks. Using scikit-learn and TensorFlow. Real datasets included.",
        category: "Data Science",
        instructor: "Dr. Lisa Anderson",
        duration: 55,
        level: "advanced",
        price: 129.99,
        students: 2156,
        rating: 4.8,
        image: "https://via.placeholder.com/300x200?text=ML",
        tags: ["machine-learning", "python", "ai", "advanced"],
        modules: [],
    },
    {
        _id: "course_008",
        title: "Web Design with Tailwind CSS",
        description:
            "Create beautiful, responsive websites with Tailwind CSS. Utility-first approach, responsive design, component building. Includes design best practices.",
        category: "Web Design",
        instructor: "Nina Patel",
        duration: 30,
        level: "beginner",
        price: 39.99,
        students: 4231,
        rating: 4.9,
        image: "https://via.placeholder.com/300x200?text=Tailwind",
        tags: ["css", "design", "tailwind", "beginner"],
        modules: [],
    },
    {
        _id: "course_009",
        title: "MERN Stack Complete Guide",
        description:
            "Full-stack JavaScript development. MongoDB, Express, React, Node.js. Build production-ready applications. Project-based learning with real examples.",
        category: "Full-Stack",
        instructor: "Tom Bradley",
        duration: 80,
        level: "advanced",
        price: 149.99,
        students: 1687,
        rating: 4.9,
        image: "https://via.placeholder.com/300x200?text=MERN",
        tags: ["mern", "javascript", "fullstack", "advanced"],
        modules: [],
    },
    {
        _id: "course_010",
        title: "Git & GitHub Mastery",
        description:
            "Version control fundamentals. Git commands, GitHub workflows, collaboration, branching strategies, CI/CD pipelines. Essential for all developers.",
        category: "Tools & Workflow",
        instructor: "Kevin Moore",
        duration: 25,
        level: "beginner",
        price: 29.99,
        students: 5643,
        rating: 4.7,
        image: "https://via.placeholder.com/300x200?text=Git",
        tags: ["git", "github", "version-control", "beginner"],
        modules: [],
    },
];

const quizzes = [
    {
        _id: "quiz_001",
        courseId: "course_001",
        title: "JavaScript Fundamentals Quiz",
        description: "Test your understanding of JavaScript basics",
        passingScore: 70,
        totalPoints: 100,
        questions: [
            {
                id: "q_001",
                questionText:
                    "What is the correct way to declare a variable in JavaScript?",
                questionType: "multiple-choice",
                options: [
                    "var x = 5;",
                    "variable x = 5;",
                    "x := 5;",
                    "declare x = 5;",
                ],
                correctAnswer: "var x = 5;",
                explanation:
                    "In JavaScript, you can declare variables using var, let, or const keywords.",
                points: 10,
            },
            {
                id: "q_002",
                questionText:
                    "Is JavaScript a statically typed language?",
                questionType: "true-false",
                options: ["True", "False"],
                correctAnswer: "False",
                explanation:
                    "JavaScript is dynamically typed. Variables can hold any type of data and can change types during runtime.",
                points: 10,
            },
            {
                id: "q_003",
                questionText: "What does DOM stand for?",
                questionType: "multiple-choice",
                options: [
                    "Data Object Model",
                    "Document Object Model",
                    "Digital Object Management",
                    "Design Oriented Method",
                ],
                correctAnswer: "Document Object Model",
                explanation:
                    "DOM is the Document Object Model, which represents the structure of HTML documents.",
                points: 10,
            },
            {
                id: "q_004",
                questionText:
                    "What is the difference between == and ===?",
                questionType: "short-answer",
                options: [],
                correctAnswer:
                    "=== checks both value and type, == only checks value",
                explanation:
                    "=== is the strict equality operator that checks type equality as well.",
                points: 15,
            },
            {
                id: "q_005",
                questionText:
                    "How do you create a function in JavaScript?",
                questionType: "multiple-choice",
                options: [
                    "function myFunc() {}",
                    "def myFunc():",
                    "func myFunc(){}",
                    "Function myFunc(){}",
                ],
                correctAnswer: "function myFunc() {}",
                explanation:
                    "The function keyword is used to declare functions in JavaScript.",
                points: 10,
            },
        ],
    },
    {
        _id: "quiz_002",
        courseId: "course_002",
        title: "React.js Quiz",
        description: "Test your React knowledge",
        passingScore: 70,
        totalPoints: 100,
        questions: [
            {
                id: "q_101",
                questionText: "What is React?",
                questionType: "multiple-choice",
                options: [
                    "A JavaScript library for building UI",
                    "A backend framework",
                    "A database",
                    "A styling library",
                ],
                correctAnswer:
                    "A JavaScript library for building UI",
                explanation:
                    "React is a JavaScript library developed by Facebook for building user interfaces using components.",
                points: 10,
            },
            {
                id: "q_102",
                questionText: "What is JSX?",
                questionType: "short-answer",
                options: [],
                correctAnswer:
                    "JSX is a syntax extension to JavaScript that produces React elements",
                explanation:
                    "JSX allows you to write HTML-like code in JavaScript files.",
                points: 15,
            },
        ],
    },
    {
        _id: "quiz_003",
        courseId: "course_003",
        title: "Python for Data Science Quiz",
        description:
            "Test your Python and data science concepts",
        passingScore: 70,
        totalPoints: 100,
        questions: [
            {
                id: "q_201",
                questionText:
                    "What is Pandas primarily used for?",
                questionType: "multiple-choice",
                options: [
                    "Data manipulation and analysis",
                    "Machine learning",
                    "Web development",
                    "Image processing",
                ],
                correctAnswer:
                    "Data manipulation and analysis",
                explanation:
                    "Pandas is a Python library for data manipulation, cleaning, and analysis.",
                points: 10,
            },
        ],
    },
];

const runSeed = async (): Promise<void> => {
    try {
        // Never allow the seed script to run in production.
        if (env.NODE_ENV === "production") {
            throw new Error(
                "Database seeding is disabled in production."
            );
        }

        // Require an additional confirmation flag before deleting data.
        if (shouldReset && !confirmReset) {
            throw new Error(
                "Reset cancelled. Add --confirm-reset to confirm database deletion."
            );
        }

        await connectDatabase();

        if (shouldReset) {
            console.log(
                "Reset mode enabled. Clearing existing application data..."
            );

            await Promise.all([
                Course.deleteMany({}),
                Quiz.deleteMany({}),
                User.deleteMany({}),
                RefreshToken.deleteMany({}),
                ChatMessage.deleteMany({}),
            ]);

            console.log(
                "Existing course, quiz, user, refresh-token and chat-message data cleared."
            );
        }

        // Insert courses that do not already exist.
        const existingCourseIds = new Set(
            (await Course.find({}, { _id: 1 }).lean()).map(
                (course) => course._id
            )
        );

        const newCourses = courses.filter(
            (course) => !existingCourseIds.has(course._id)
        );

        if (newCourses.length > 0) {
            await Course.insertMany(newCourses);
            console.log(`Inserted ${newCourses.length} courses.`);
        } else {
            console.log(
                "Courses already exist. Nothing inserted."
            );
        }

        // Insert quizzes that do not already exist.
        const existingQuizIds = new Set(
            (await Quiz.find({}, { _id: 1 }).lean()).map(
                (quiz) => quiz._id
            )
        );

        const newQuizzes = quizzes.filter(
            (quiz) => !existingQuizIds.has(quiz._id)
        );

        if (newQuizzes.length > 0) {
            await Quiz.insertMany(newQuizzes);
            console.log(`Inserted ${newQuizzes.length} quizzes.`);
        } else {
            console.log(
                "Quizzes already exist. Nothing inserted."
            );
        }

        // Create demo users.
        const password = "Password123!";
        const hashedPassword = await bcrypt.hash(password, 12);

        const users = [
            {
                _id: "user_001",
                name: "Alice Johnson",
                email: "alice@example.com",
                password: hashedPassword,
                enrolledCourses: [
                    "course_001",
                    "course_002",
                    "course_003",
                ],
                quizScores: [
                    {
                        quizId: "quiz_001",
                        courseId: "course_001",
                        score: 85,
                        totalPoints: 100,
                        percentage: 85,
                        completedAt: new Date(
                            "2024-01-15T10:30:00Z"
                        ),
                        attempts: 2,
                    },
                ],
                role: "student",
            },
            {
                _id: "user_002",
                name: "Bob Smith",
                email: "bob@example.com",
                password: hashedPassword,
                enrolledCourses: [
                    "course_004",
                    "course_005",
                ],
                quizScores: [],
                role: "student",
            },
            {
                _id: "user_003",
                name: "Admin User",
                email: "admin@example.com",
                password: hashedPassword,
                enrolledCourses: [],
                quizScores: [],
                role: "admin",
            },
        ];

        const existingUserIds = new Set(
            (await User.find({}, { _id: 1 }).lean()).map(
                (user) => user._id
            )
        );

        const newUsers = users.filter(
            (user) => !existingUserIds.has(user._id)
        );

        if (newUsers.length > 0) {
            await User.insertMany(newUsers);
            console.log(`Inserted ${newUsers.length} users.`);
        } else {
            console.log(
                "Users already exist. Nothing inserted."
            );
        }

        console.log(
            "Database seeding completed successfully."
        );
    } catch (error) {
        console.error("Database seeding failed:", error);
        process.exitCode = 1;
    } finally {
        // Close the MongoDB connection even if seeding fails.
        if (mongoose.connection.readyState !== 0) {
            await mongoose.connection.close();
            console.log("MongoDB connection closed.");
        }
    }
};

void runSeed();