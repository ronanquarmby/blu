import { CHAT_SYSTEM_PROMPT, buildChatKnowledge } from "@/lib/chat/knowledge";
import { lookupOrderForChat } from "@/lib/chat/data";

type OpenAIToolCall = {
  id: string;
  type: "function";
  function: { name: string; arguments: string };
};

type ApiMessage =
  | { role: "system" | "user" | "assistant"; content: string }
  | {
      role: "assistant";
      content: string | null;
      tool_calls: OpenAIToolCall[];
    }
  | { role: "tool"; tool_call_id: string; content: string };

const LOOKUP_ORDER_TOOL = {
  type: "function" as const,
  function: {
    name: "lookup_order",
    description:
      "Look up a Blu order when the customer provides the email used at checkout and either the order number or BLU- reference. Both email and identifier are required.",
    parameters: {
      type: "object",
      properties: {
        email: { type: "string", description: "Customer email on the order" },
        orderNumber: {
          type: "integer",
          description: "Numeric order number, e.g. 1 for #1",
        },
        reference: {
          type: "string",
          description: "Order reference starting with BLU-",
        },
      },
      required: ["email"],
      additionalProperties: false,
    },
  },
};

export async function runChatCompletion(opts: {
  history: { role: "user" | "assistant"; content: string }[];
}): Promise<string> {
  const apiKey = process.env.OPENAI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error("OPENAI_API_KEY is not configured");
  }

  const model = process.env.OPENAI_CHAT_MODEL?.trim() || "gpt-4o-mini";
  const knowledge = await buildChatKnowledge();

  const messages: ApiMessage[] = [
    {
      role: "system",
      content: `${CHAT_SYSTEM_PROMPT}\n\n--- BLU KNOWLEDGE PACK ---\n${knowledge}`,
    },
    ...opts.history.map((m) => ({
      role: m.role,
      content: m.content,
    })),
  ];

  for (let round = 0; round < 3; round += 1) {
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        temperature: 0.4,
        messages,
        tools: [LOOKUP_ORDER_TOOL],
        tool_choice: "auto",
      }),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      throw new Error(`OpenAI error ${res.status}: ${errText.slice(0, 240)}`);
    }

    const data = (await res.json()) as {
      choices?: {
        message?: {
          role: "assistant";
          content: string | null;
          tool_calls?: OpenAIToolCall[];
        };
      }[];
    };
    const message = data.choices?.[0]?.message;
    if (!message) throw new Error("Empty OpenAI response");

    if (message.tool_calls?.length) {
      messages.push({
        role: "assistant",
        content: message.content,
        tool_calls: message.tool_calls,
      });

      for (const call of message.tool_calls) {
        let toolResult = JSON.stringify({ found: false });
        if (call.function.name === "lookup_order") {
          try {
            const args = JSON.parse(call.function.arguments || "{}") as {
              email?: string;
              orderNumber?: number;
              reference?: string;
            };
            const summary = await lookupOrderForChat({
              email: String(args.email ?? ""),
              orderNumber:
                typeof args.orderNumber === "number" ? args.orderNumber : null,
              reference: args.reference ? String(args.reference) : null,
            });
            toolResult = JSON.stringify(summary);
          } catch {
            toolResult = JSON.stringify({ found: false, error: "lookup_failed" });
          }
        }
        messages.push({
          role: "tool",
          tool_call_id: call.id,
          content: toolResult,
        });
      }
      continue;
    }

    const text = (message.content ?? "").trim();
    if (!text) throw new Error("Empty assistant message");
    return text;
  }

  throw new Error("Chat tool loop exceeded");
}
