import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { Link } from "react-router";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import useChat from "../../../hooks/useChat";

const suggestedQuestions = [
    "What courses are available?",
    "Which course should I start with?",
    "Explain React hooks.",
    "What is the difference between frontend and backend?",
];

function ChatWidget() {
    const [isOpen, setIsOpen] = useState(false);
    const [input, setInput] = useState("");

    const {
        messages,
        isLoading,
        isHistoryLoading,
        error,
        sendMessage,
        loadChatHistory,
        clearChat,
    } = useChat();

    const messagesEndRef = useRef<HTMLDivElement | null>(null);
    const inputRef = useRef<HTMLInputElement | null>(null);
    const hasRequestedHistoryRef = useRef(false);

    // Automatically scroll to the latest message.
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({
            behavior: "smooth",
        });
    }, [messages, isLoading, isHistoryLoading]);

    // Focus the input when the chatbot opens.
    useEffect(() => {
        if (isOpen) {
            inputRef.current?.focus();
        }
    }, [isOpen]);

    // Load conversation history the first time the chatbot opens.
    useEffect(() => {
        if (isOpen && !hasRequestedHistoryRef.current) {
            hasRequestedHistoryRef.current = true;
            void loadChatHistory();
        }
    }, [isOpen, loadChatHistory]);

    const handleSendMessage = async (message: string) => {
        const trimmedMessage = message.trim();

        if (
            !trimmedMessage ||
            isLoading ||
            isHistoryLoading
        ) {
            return;
        }

        setInput("");
        await sendMessage(trimmedMessage);
    };

    const handleSubmit = async (
        event: FormEvent<HTMLFormElement>
    ) => {
        event.preventDefault();
        await handleSendMessage(input);
    };

    const handleClearChat = async () => {
        if (isLoading || isHistoryLoading) {
            return;
        }

        if (messages.length === 0) {
            return;
        }

        const confirmed = window.confirm(
            "Are you sure you want to clear your entire chat history? This action cannot be undone."
        );

        if (!confirmed) {
            return;
        }

        await clearChat();
    };

    return (
        <>
            {/* Floating chatbot button */}
            <button
                type="button"
                onClick={() => setIsOpen((previous) => !previous)}
                className="fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-indigo-600 text-2xl text-white shadow-lg transition hover:scale-105 hover:bg-indigo-700"
                aria-label={isOpen ? "Close chatbot" : "Open chatbot"}
                title="AI Learning Assistant"
            >
                {isOpen ? "×" : "💬"}
            </button>

            {/* Chatbot panel */}
            {isOpen && (
                <div className="fixed bottom-24 right-4 z-50 flex h-150 max-h-[calc(100vh-120px)] w-[calc(100%-2rem)] max-w-md flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl sm:right-6">
                    {/* Header */}
                    <div className="flex items-center justify-between bg-indigo-600 px-4 py-4 text-white">
                        <div>
                            <h2 className="text-base font-semibold">
                                AI Course Assistant
                            </h2>

                            <p className="mt-1 text-xs text-indigo-100">
                                Your personal learning companion
                            </p>
                        </div>

                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                onClick={() => void handleClearChat()}
                                disabled={
                                    messages.length === 0 ||
                                    isLoading ||
                                    isHistoryLoading
                                }
                                className="rounded-lg px-3 py-2 text-xs font-medium transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-40"
                                title="Clear conversation history"
                            >
                                Clear chat
                            </button>

                            <button
                                type="button"
                                onClick={() => setIsOpen(false)}
                                className="rounded-lg px-2 py-1 text-2xl leading-none transition hover:bg-indigo-500"
                                aria-label="Close chatbot"
                            >
                                ×
                            </button>
                        </div>
                    </div>

                    {/* Messages area */}
                    <div className="flex-1 space-y-4 overflow-y-auto bg-slate-50 p-4">
                        {/* History loading */}
                        {isHistoryLoading && (
                            <div className="py-4 text-center text-sm text-slate-500">
                                Loading previous conversations...
                            </div>
                        )}

                        {/* Welcome screen */}
                        {!isHistoryLoading &&
                            messages.length === 0 && (
                                <div className="flex min-h-full flex-col justify-center">
                                    <div className="mb-6 text-center">
                                        <div className="mb-3 text-4xl">
                                            🎓
                                        </div>

                                        <h3 className="text-lg font-semibold text-slate-800">
                                            Welcome to your AI Learning
                                            Assistant!
                                        </h3>

                                        <p className="mt-2 text-sm text-slate-500">
                                            Ask me anything about your courses,
                                            programming, or learning journey.
                                        </p>
                                    </div>

                                    <div className="space-y-2">
                                        <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                                            Suggested questions
                                        </p>

                                        {suggestedQuestions.map(
                                            (question) => (
                                                <button
                                                    key={question}
                                                    type="button"
                                                    onClick={() =>
                                                        void handleSendMessage(
                                                            question
                                                        )
                                                    }
                                                    disabled={isLoading}
                                                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-left text-sm text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50 disabled:cursor-not-allowed disabled:opacity-50"
                                                >
                                                    {question}
                                                </button>
                                            )
                                        )}
                                    </div>
                                </div>
                            )}

                        {/* Conversation messages */}
                        {messages.map((message) => (
                            <div
                                key={message.id}
                                className={`flex ${message.role === "user"
                                    ? "justify-end"
                                    : "justify-start"
                                    }`}
                            >
                                <div
                                    className={`max-w-[85%] rounded-2xl px-4 py-3 shadow-sm ${message.role === "user"
                                        ? "bg-indigo-600 text-white"
                                        : "border border-slate-200 bg-white text-slate-800"
                                        }`}
                                >
                                    {message.role === "user" ? (
                                        <p className="whitespace-pre-wrap wrap-break-word text-sm">
                                            {message.content}
                                        </p>
                                    ) : (
                                        <div className="prose prose-sm max-w-none wrap-break-word text-sm prose-headings:font-semibold prose-a:text-indigo-600 prose-code:rounded prose-code:bg-slate-100 prose-code:px-1 prose-pre:overflow-x-auto">
                                            <ReactMarkdown
                                                remarkPlugins={[remarkGfm]}
                                            >
                                                {message.content}
                                            </ReactMarkdown>
                                        </div>
                                    )}

                                    {/* Source courses */}
                                    {message.role === "assistant" &&
                                        message.sourceCourses &&
                                        message.sourceCourses.length > 0 && (
                                            <div className="mt-4 border-t border-slate-200 pt-3">
                                                <p className="mb-2 text-xs font-semibold text-slate-500">
                                                    Related courses
                                                </p>

                                                <div className="space-y-2">
                                                    {message.sourceCourses.map(
                                                        (course) => (
                                                            <Link
                                                                key={course.id}
                                                                to={`/courses/${course.id}`}
                                                                onClick={() =>
                                                                    setIsOpen(
                                                                        false
                                                                    )
                                                                }
                                                                className="block rounded-lg bg-slate-50 px-3 py-2 text-sm text-blue-700 transition hover:bg-indigo-50 hover:text-indigo-800"
                                                            >
                                                                {course.title}
                                                                <span className="ml-2 text-xs text-slate-500">
                                                                    {course.category}
                                                                </span>
                                                            </Link>
                                                        )
                                                    )}
                                                </div>
                                            </div>
                                        )}

                                    <p
                                        className={`mt-2 text-[10px] ${message.role === "user"
                                            ? "text-indigo-100"
                                            : "text-slate-400"
                                            }`}
                                    >
                                        {new Date(
                                            message.timestamp
                                        ).toLocaleTimeString([], {
                                            hour: "2-digit",
                                            minute: "2-digit",
                                        })}
                                    </p>
                                </div>
                            </div>
                        ))}

                        {/* Typing indicator */}
                        {isLoading && (
                            <div className="flex justify-start">
                                <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-500 shadow-sm">
                                    <span className="animate-pulse">
                                        AI is thinking...
                                    </span>
                                </div>
                            </div>
                        )}

                        {/* Error message */}
                        {error && (
                            <div
                                role="alert"
                                className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                            >
                                <p className="font-medium">
                                    Unable to complete your request
                                </p>

                                <p className="mt-1">
                                    {error}
                                </p>

                                <p className="mt-2 text-xs text-red-600">
                                    Please check your connection and try
                                    again.
                                </p>
                            </div>
                        )}

                        <div ref={messagesEndRef} />
                    </div>

                    {/* Message input */}
                    <form
                        onSubmit={(event) => void handleSubmit(event)}
                        className="border-t border-slate-200 bg-white p-3"
                    >
                        <div className="flex items-center gap-2">
                            <input
                                ref={inputRef}
                                type="text"
                                value={input}
                                onChange={(event) =>
                                    setInput(event.target.value)
                                }
                                placeholder="Ask me anything..."
                                disabled={
                                    isLoading || isHistoryLoading
                                }
                                maxLength={1000}
                                className="min-w-0 flex-1 rounded-xl border border-slate-300 px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 disabled:bg-slate-100"
                            />

                            <button
                                type="submit"
                                disabled={
                                    !input.trim() ||
                                    isLoading ||
                                    isHistoryLoading
                                }
                                className="rounded-xl bg-indigo-600 px-4 py-3 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-indigo-300"
                            >
                                Send
                            </button>
                        </div>

                        <p className="mt-2 text-center text-[10px] text-slate-400">
                            AI responses may not always be accurate. Verify
                            important information.
                        </p>
                    </form>
                </div>
            )}
        </>
    );
}

export default ChatWidget;
