import { GoogleGenerativeAIEmbeddings } from "@langchain/google-genai";

import { env } from "./environment.js";

export const embeddings =
    new GoogleGenerativeAIEmbeddings({
        model: "gemini-embedding-2",
        apiKey: env.GEMINI_API_KEY,
    });