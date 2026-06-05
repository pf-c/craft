import { Cerebras } from "@cerebras/cerebras_cloud_sdk"

type ChatMessage = { role: "user" | "system" | "assistant"; content: string }

export type CreateChatParams = {
  model: string
  max_tokens: number
  temperature: number
  system?: string
  messages: ChatMessage[]
}

export async function createChat(params: CreateChatParams): Promise<string> {
  const apiKey = process.env.CEREBRAS_API_KEY
  if (!apiKey) {
    throw new Error("CEREBRAS_API_KEY is not set")
  }

  const client = new Cerebras({ apiKey })

  const response = await client.chat.completions.create({
    model: params.model,
    messages: [
      ...(params.system ? [{ role: "system" as const, content: params.system }] : []),
      ...params.messages,
    ],
    temperature: params.temperature,
    max_tokens: params.max_tokens,
    reasoning_format: "parsed",
    logprobs: false,
  })

  const choices = response.choices as Array<{ message?: { content?: unknown } }> | undefined
  const content = choices?.[0]?.message?.content
  if (!content) {
    throw new Error("No content in response")
  }

  return typeof content === "string" ? content : JSON.stringify(content)
}

export default createChat
