import { readOrderToken } from "@/lib/security";
import { getFile, orderById, readStored } from "@/lib/store";
export async function GET(_: Request, { params }: { params: Promise<{ token: string }> }) {
  const id = readOrderToken((await params).token);
  const order = id ? await orderById(id) : undefined;
  const file = order?.status === "paid" ? await getFile(order.file_id) : undefined;
  if (!order || !file) return new Response("This download link is not valid.", { status: 404 });
  const name = order.title.replace(/[^\w -]+/g, "").trim() || "guide";
  return new Response(new Uint8Array(readStored(file.id)), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${name}.pdf"`,
      "Cache-Control": "private, no-store",
    },
  });
}
