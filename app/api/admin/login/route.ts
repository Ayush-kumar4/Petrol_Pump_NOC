import { checkPassword, limited, sameOrigin, startSession } from "@/lib/security";
export async function POST(req: Request) {
  if (!sameOrigin(req)) return Response.json({ error: "Please reload the page." }, { status: 403 });
  if (limited(req, "login", 8, 15)) return Response.json({ error: "Too many attempts. Try again in 15 minutes." }, { status: 429 });
  const { password } = (await req.json().catch(() => ({}))) as { password?: unknown };
  if (typeof password !== "string" || password.length > 200 || !checkPassword(password))
    return Response.json({ error: "That password is not right." }, { status: 401 });
  await startSession();
  return Response.json({ ok: true });
}
