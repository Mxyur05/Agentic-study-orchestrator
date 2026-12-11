export type LlmProviderConfig = {
  name: string;
  endpoint: string;
  apiKey: string;
  model: string;
  costPer1kTokensUsd: number;
};

export type LlmChatMessage = {
  role: "system" | "user" | "assistant";
  content: string;
};

export type LlmCompletionResult = {
  content: string;
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
  estimatedCostUsd: number;
  fallbackTriggered: boolean;
  primaryModel: string;
  activeModel: string;
};

function getConfiguredProviders(): LlmProviderConfig[] {
  const providers: LlmProviderConfig[] = [];

  if (process.env.GROQ_API_KEY && process.env.GROQ_API_KEY.trim()) {
    providers.push({
      name: "Groq",
      endpoint: "https://api.groq.com/openai/v1/chat/completions",
      apiKey: process.env.GROQ_API_KEY.trim(),
      model: process.env.GROQ_MODEL || "llama-3.3-70b-versatile",
      costPer1kTokensUsd: 0.0006
    });
  }

  if (process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim()) {
    providers.push({
      name: "Gemini",
      endpoint: "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions",
      apiKey: process.env.GEMINI_API_KEY.trim(),
      model: process.env.GEMINI_MODEL || "gemini-2.5-flash",
      costPer1kTokensUsd: 0.0003
    });
  }

  if (process.env.OPENROUTER_API_KEY && process.env.OPENROUTER_API_KEY.trim()) {
    providers.push({
      name: "OpenRouter",
      endpoint: "https://openrouter.ai/api/v1/chat/completions",
      apiKey: process.env.OPENROUTER_API_KEY.trim(),
      model: process.env.OPENROUTER_MODEL || "google/gemini-2.0-flash-001",
      costPer1kTokensUsd: 0.0004
    });
  }

  return providers;
}

async function callSingleProvider(
  provider: LlmProviderConfig,
  messages: LlmChatMessage[],
  timeoutMs: number
): Promise<Omit<LlmCompletionResult, "fallbackTriggered" | "primaryModel" | "activeModel">> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(provider.endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${provider.apiKey}`
      },
      body: JSON.stringify({
        model: provider.model,
        messages,
        temperature: 0.35
      }),
      signal: controller.signal
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      throw new Error(`${provider.name} HTTP ${res.status}: ${errText.slice(0, 120)}`);
    }

    const data = (await res.json()) as {
      choices?: Array<{
        message?: {
          content?: string | null;
        };
      }>;
      usage?: {
        prompt_tokens?: number;
        completion_tokens?: number;
        total_tokens?: number;
      };
    };

    const content = data.choices?.[0]?.message?.content ?? "";
    const promptTokens = data.usage?.prompt_tokens ?? 420;
    const completionTokens = data.usage?.completion_tokens ?? 240;
    const totalTokens = data.usage?.total_tokens ?? promptTokens + completionTokens;
    const estimatedCostUsd = Number(((totalTokens / 1000) * provider.costPer1kTokensUsd).toFixed(6));

    return {
      content,
      promptTokens,
      completionTokens,
      totalTokens,
      estimatedCostUsd
    };
  } finally {
    clearTimeout(timer);
  }
}

export async function runWithFallback(params: {
  messages: LlmChatMessage[];
  simulateFallback?: boolean;
}): Promise<LlmCompletionResult | null> {
  const providers = getConfiguredProviders();
  if (providers.length === 0) return null;

  const baseTimeout = Number(process.env.LLM_TIMEOUT_MS || 12000);
  const primary = providers[0]!;
  const primaryLabel = `${primary.name} (${primary.model})`;

  for (let i = 0; i < providers.length; i++) {
    const provider = providers[i]!;
    const isPrimary = i === 0;
    const effectiveTimeout = isPrimary && params.simulateFallback ? 1 : baseTimeout;

    try {
      const res = await callSingleProvider(provider, params.messages, effectiveTimeout);
      if (!res.content.trim()) continue;
      return {
        ...res,
        fallbackTriggered: !isPrimary,
        primaryModel: primaryLabel,
        activeModel: `${provider.name} (${provider.model})`
      };
    } catch {
      continue;
    }
  }

  return null;
}