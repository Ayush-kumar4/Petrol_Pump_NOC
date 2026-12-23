import { endSession, sameOrigin } from "@/lib/security";
export async function POST(req: Request) {
  if (!sameOrigin(req)) return new Response(null, { status: 403 });
  await endSession();
  return Response.json({ ok: true });
}
