// AI features for StudentHub, powered by Lovable AI.
// A single authenticated server function handles the chat assistant plus the
// helper tools (summarize notes, generate MCQs, explain a topic, study plan).
// The LOVABLE_API_KEY stays on the server and is never exposed to the browser.
import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

interface AiInput {
  messages: ChatMessage[];
}

const SYSTEM_PROMPT =
  "You are StudentHub's friendly AI study assistant for college students. " +
  "Help with summarizing notes, generating multiple-choice questions (MCQs), " +
  "explaining difficult topics in simple language, and creating study plans " +
  "around exam dates. Be concise, clear, and encouraging. Use markdown.";

export const askAssistant = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: AiInput) => {
    if (!input || !Array.isArray(input.messages)) {
      throw new Error("messages array is required");
    }
    return input;
  })
  .handler(async ({ data }) => {
    const apiKey = process.env.LOVABLE_API_KEY;
    if (!apiKey) throw new Error("AI is not configured (missing API key).");

    const res = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Lovable-API-Key": apiKey,
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          ...data.messages,
        ],
      }),
    });

    if (res.status === 429) {
      throw new Error("Too many requests right now — please try again shortly.");
    }
    if (res.status === 402) {
      throw new Error("AI credits exhausted. Please add credits to continue.");
    }
    if (!res.ok) {
      const text = await res.text();
      console.error("AI gateway error:", res.status, text);
      throw new Error("The AI assistant failed to respond. Please try again.");
    }

    const json = await res.json();
    const reply: string =
      json?.choices?.[0]?.message?.content ?? "Sorry, I couldn't generate a reply.";
    return { reply };
  });
