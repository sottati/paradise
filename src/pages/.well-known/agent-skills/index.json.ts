import { createHash } from "node:crypto"
import type { APIRoute } from "astro"
import { SKILL_DESCRIPTION, SKILL_NAME, skillMarkdown } from "@/lib/content"
import { jsonResponse } from "@/lib/responses"

// Agent Skills discovery 0.2.0. El digest es el SHA-256 de los bytes que se
// publican en la URL de la skill.
export const GET: APIRoute = () =>
  jsonResponse({
    $schema: "https://schemas.agentskills.io/discovery/0.2.0/schema.json",
    skills: [
      {
        name: SKILL_NAME,
        type: "skill-md",
        description: SKILL_DESCRIPTION,
        url: `/.well-known/agent-skills/${SKILL_NAME}/SKILL.md`,
        digest: `sha256:${createHash("sha256").update(skillMarkdown(), "utf8").digest("hex")}`,
      },
    ],
  })
