import { readFile } from "node:fs/promises";
import path from "node:path";

export const runtime = "nodejs";

const files = {
  desktop: { relativePath: ["dist", "estateflow-all-platforms.zip"], name: "estateflow-all-platforms.zip", type: "application/zip" },
  android: { relativePath: ["dist", "android", "estateflow-android.apk"], name: "estateflow-android.apk", type: "application/vnd.android.package-archive" },
} as const;

export async function GET(_: Request, { params }: { params: Promise<{ platform: string }> }) {
  const { platform } = await params;
  const file = files[platform as keyof typeof files];
  if (!file) return new Response("Download not found", { status: 404 });

  try {
    const body = await readFile(path.join(process.cwd(), "..", ...file.relativePath));
    return new Response(body, { headers: { "Content-Type": file.type, "Content-Disposition": `attachment; filename="${file.name}"`, "Cache-Control": "public, max-age=3600" } });
  } catch {
    return new Response("This build is not available in the current deployment.", { status: 404 });
  }
}
