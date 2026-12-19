import { NextRequest } from "next/server";
import { z } from "zod";
import { streamStudyOrchestrator } from "@/lib/agent/orchestrator";

const RequestSchema = z.object({
  studentId: z.string().min(1),
  message: z.string().min(1),
  simulateFallback: z.boolean().optional().default(false)
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = RequestSchema.parse(body);

    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        try {
          for await (const event of streamStudyOrchestrator({
            studentId: parsed.studentId,
            message: parsed.message,
            simulateFallback: parsed.simulateFallback
          })) {
            controller.enqueue(encoder.encode(JSON.stringify(event) + "\n"));
          }
        } catch (err) {
          const msg = err instanceof Error ? err.message : "Orchestrator stream error";
          controller.enqueue(encoder.encode(JSON.stringify({ type: "error", message: msg }) + "\n"));
        } finally {
          controller.close();
        }
      }
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "application/x-ndjson; charset=utf-8",
        "Cache-Control": "no-cache, no-transform"
      }
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Invalid request payload";
    return Response.json({ error: msg }, { status: 400 });
  }
}