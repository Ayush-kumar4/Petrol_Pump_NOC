import { parseContent } from "@/lib/content";
import { isAdmin, sameOrigin } from "@/lib/security";
import { saveAll } from "@/lib/store";

const MB = 1024 * 1024;
const fail = (error: string, status = 400) => Response.json({ error }, { status });
function imageType(b: Buffer) {
  if (b.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) return "image/png";
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  if (b.toString("latin1", 0, 4) === "RIFF" && b.toString("latin1", 8, 12) === "WEBP") return "image/webp";
}
export async function POST(req: Request) {
  if (!sameOrigin(req) || !(await isAdmin())) return fail("Please sign in again.", 401);
  if (Number(req.headers.get("content-length") ?? 0) > 32 * MB) return fail("Those files are too large.", 413);
  const form = await req.formData().catch(() => null);
  if (!form) return fail("The form could not be read.");
  try {
    const content = parseContent(JSON.parse(String(form.get("content"))));
    let pdf, cover;
    const p = form.get("pdf"), c = form.get("cover");
    if (p instanceof File && p.size) {
      if (p.size > 18 * MB) return fail("The PDF must be under 18 MB so it can be emailed.");
      const data = Buffer.from(await p.arrayBuffer());
      if (data.toString("latin1", 0, 5) !== "%PDF-") return fail("That file is not a PDF.");
      pdf = { name: p.name.slice(0, 200), mime: "application/pdf", data };
    }
    if (c instanceof File && c.size) {
      if (c.size > 5 * MB) return fail("The cover must be under 5 MB.");
      const data = Buffer.from(await c.arrayBuffer()), mime = imageType(data);
      if (!mime) return fail("The cover must be a PNG, JPG or WebP image.");
      cover = { name: c.name.slice(0, 200), mime, data };
    }
    await saveAll(content, pdf, form.get("removeCover") === "1" && !cover ? null : cover);
    return Response.json({ ok: true });
  } catch (e) {
    return fail(e instanceof Error ? e.message : "Could not save.");
  }
}
