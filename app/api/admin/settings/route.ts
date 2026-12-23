import { parseContent } from "@/lib/content";
import { checkFile, EMAIL_LIMIT, MB } from "@/lib/files";
import { isAdmin, sameOrigin } from "@/lib/security";
import { saveAll, type Upload } from "@/lib/store";

const fail = (error: string, status = 400) => Response.json({ error }, { status });
function imageType(b: Buffer) {
  if (b.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) return "image/png";
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  if (b.toString("latin1", 0, 4) === "RIFF" && b.toString("latin1", 8, 12) === "WEBP") return "image/webp";
}
export async function POST(req: Request) {
  if (!sameOrigin(req) || !(await isAdmin())) return fail("Please sign in again.", 401);
  if (Number(req.headers.get("content-length") ?? 0) > 100 * MB) return fail("Add at most 100 MB at a time.", 413);
  const form = await req.formData().catch(() => null);
  if (!form) return fail("The form could not be read.");
  try {
    const content = parseContent(JSON.parse(String(form.get("content"))));
    const added: Upload[] = [];
    for (const f of form.getAll("files")) {
      if (!(f instanceof File) || !f.name) continue;
      if (!f.size) return fail(`${f.name} is empty.`);
      if (f.size > EMAIL_LIMIT) return fail(`${f.name} is too large. Each file must be under ${EMAIL_LIMIT / MB} MB so it can be emailed.`);
      const data = Buffer.from(await f.arrayBuffer());
      const checked = checkFile(f.name, data.toString("latin1", 0, 8));
      if ("error" in checked) return fail(checked.error);
      added.push({ name: f.name.slice(-200), mime: checked.mime, data });
    }
    let cover;
    const c = form.get("cover");
    if (c instanceof File && c.size) {
      if (c.size > 5 * MB) return fail("The cover must be under 5 MB.");
      const data = Buffer.from(await c.arrayBuffer()), mime = imageType(data);
      if (!mime) return fail("The cover must be a PNG, JPG or WebP image.");
      cover = { name: c.name.slice(0, 200), mime, data };
    }
    await saveAll(content, { removed: form.getAll("remove").map(String), added }, form.get("removeCover") === "1" && !cover ? null : cover);
    return Response.json({ ok: true });
  } catch (e) {
    return fail(e instanceof Error ? e.message : "Could not save.");
  }
}
