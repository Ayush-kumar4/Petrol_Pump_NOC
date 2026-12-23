import { readOrderToken } from "@/lib/security";
import { getFiles, orderById, readStored } from "@/lib/store";

/** One file of a paid order. ?file=1 is the second file. */
export async function GET(req: Request, { params }: { params: Promise<{ token: string }> }) {
  const id = readOrderToken((await params).token);
  const order = id ? await orderById(id) : undefined;
  const files = order?.status === "paid" ? await getFiles(order.file_ids) : [];
  const file = files[Number(new URL(req.url).searchParams.get("file") ?? 0)];
  if (!file) return new Response("This download link is not valid.", { status: 404 });
  const plain = file.name.replace(/[^\w. -]+/g, "_");
  return new Response(new Uint8Array(readStored(file.id)), {
    headers: {
      "Content-Type": file.mime,
      "Content-Disposition": `attachment; filename="${plain}"; filename*=UTF-8''${encodeURIComponent(file.name).replace(/['()*]/g, (c) => `%${c.charCodeAt(0).toString(16)}`)}`,
      "Cache-Control": "private, no-store",
    },
  });
}
