import type { APIRoute } from "astro"
import { SITE_URL } from "@/data/site"
import { textResponse } from "@/lib/responses"

// Sitio público de un alojamiento: cuanto más lo encuentren buscadores y
// agentes, mejor. Content-Signal declara el uso permitido del contenido
// (https://contentsignals.org).
const signal = "Content-Signal: search=yes, ai-input=yes, ai-train=yes"

const searchAndUserAgents = [
  "OAI-SearchBot",
  "ChatGPT-User",
  "Claude-SearchBot",
  "Claude-User",
  "PerplexityBot",
  "Perplexity-User",
  "Googlebot",
  "Bingbot",
  "Applebot",
  "DuckDuckBot",
]

const trainingAgents = [
  "GPTBot",
  "ClaudeBot",
  "Google-Extended",
  "Applebot-Extended",
  "CCBot",
  "Bytespider",
  "Amazonbot",
  "Meta-ExternalAgent",
]

const group = (agents: string[]) =>
  [...agents.map((a) => `User-agent: ${a}`), signal, "Allow: /", ""].join("\n")

export const GET: APIRoute = () =>
  textResponse(
    [
      "# Paradise Chapadmalal",
      "# Guía para agentes: /llms.txt",
      "",
      group(["*"]),
      "# Buscadores y agentes que actúan por una persona",
      group(searchAndUserAgents),
      "# Rastreadores de entrenamiento de IA",
      group(trainingAgents),
      `Sitemap: ${SITE_URL}/sitemap.xml`,
      `Agentmap: ${SITE_URL}/.well-known/ai-catalog.json`,
      "",
    ].join("\n")
  )
