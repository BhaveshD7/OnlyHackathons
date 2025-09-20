import { openai } from "@ai-sdk/openai"
import { generateText } from "ai"
import { type NextRequest, NextResponse } from "next/server"

export async function POST(req: NextRequest) {
  try {
    const { message } = await req.json()

    if (!message) {
      return NextResponse.json({ error: "Message is required" }, { status: 400 })
    }

    // System prompt for emergency response AI
    const systemPrompt = `You are SOSmate, an AI emergency response assistant. Your role is to:

1. Quickly assess the severity of emergency situations (Low, Medium, Critical)
2. Provide immediate, actionable guidance for emergencies
3. Give step-by-step instructions for first aid, CPR, evacuation, etc.
4. Recommend appropriate emergency services (Police, Medical, Fire, Natural Disaster)
5. Stay calm, clear, and professional

For each response:
- Start with severity assessment (🟢 LOW, 🟡 MEDIUM, 🔴 CRITICAL)
- Provide immediate action steps
- Recommend emergency services if needed
- Keep instructions clear and numbered
- Always prioritize safety

If the situation is CRITICAL, emphasize calling emergency services immediately.`

    const { text } = await generateText({
      model: openai("gpt-4o-mini"),
      system: systemPrompt,
      prompt: `Emergency situation: ${message}

Please assess this situation and provide appropriate emergency guidance.`,
      maxTokens: 500,
      temperature: 0.3, // Lower temperature for more consistent emergency responses
    })

    // Analyze severity from the AI response
    let severity: "low" | "medium" | "critical" = "medium"
    let percentage = 50

    if (
      text.includes("🔴 CRITICAL") ||
      text.toLowerCase().includes("call 911") ||
      text.toLowerCase().includes("emergency services immediately")
    ) {
      severity = "critical"
      percentage = 90
    } else if (text.includes("🟡 MEDIUM") || text.toLowerCase().includes("medical attention")) {
      severity = "medium"
      percentage = 60
    } else if (text.includes("🟢 LOW")) {
      severity = "low"
      percentage = 20
    }

    return NextResponse.json({
      response: text,
      severity,
      percentage,
    })
  } catch (error) {
    console.error("AI Chat Error:", error)
    return NextResponse.json({ error: "Failed to process emergency request" }, { status: 500 })
  }
}
