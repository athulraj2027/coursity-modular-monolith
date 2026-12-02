import { z } from "zod"

type RuntimeEnvMap = Partial<
  Record<
    | "VITE_API_URL"
    | "VITE_AI_INTERVIEW_WS_URL"
    | "VITE_APP_NAME"
    | "VITE_APP_URL"
    | "VITE_GOOGLE_CLIENT_ID"
    | "VITE_ENABLE_DEVTOOLS",
    string
  >
>

declare global {
  interface Window {
    __ENV__?: RuntimeEnvMap
  }
}

function getEnvValue(key: keyof RuntimeEnvMap): string | undefined {
  const runtimeValue =
    typeof window !== "undefined" ? window.__ENV__?.[key] : undefined
  if (runtimeValue !== undefined) {
    return runtimeValue
  }
  return import.meta.env[key]
}

const envSchema = z.object({
  VITE_API_URL: z
    .string()
    .min(1, "VITE_API_URL is required")
    .default("http://localhost:3000/api"),
  VITE_AI_INTERVIEW_WS_URL: z
    .string()
    .default("ws://localhost:4000/interview"),
  VITE_APP_NAME: z.string().default("Coursity"),
  VITE_APP_URL: z.string().default("http://localhost:5173"),
  VITE_GOOGLE_CLIENT_ID: z.string().optional().default(""),
  VITE_ENABLE_DEVTOOLS: z
    .string()
    .optional()
    .transform((val) => val === "true" || val === "1")
    .default(true),
  MODE: z.string().default("development"),
  DEV: z.boolean().default(true),
  PROD: z.boolean().default(false),
})

const parsed = envSchema.safeParse({
  VITE_API_URL: getEnvValue("VITE_API_URL"),
  VITE_AI_INTERVIEW_WS_URL: getEnvValue("VITE_AI_INTERVIEW_WS_URL"),
  VITE_APP_NAME: getEnvValue("VITE_APP_NAME"),
  VITE_APP_URL: getEnvValue("VITE_APP_URL"),
  VITE_GOOGLE_CLIENT_ID: getEnvValue("VITE_GOOGLE_CLIENT_ID"),
  VITE_ENABLE_DEVTOOLS: getEnvValue("VITE_ENABLE_DEVTOOLS"),
  MODE: import.meta.env.MODE,
  DEV: import.meta.env.DEV,
  PROD: import.meta.env.PROD,
})

if (!parsed.success) {
  console.error(
    "❌ [Environment Config Error] Invalid environment variables:",
    parsed.error.format()
  )
  throw new Error("Invalid frontend environment configuration")
}

export const env = parsed.data
export type Env = z.infer<typeof envSchema>
export default env
