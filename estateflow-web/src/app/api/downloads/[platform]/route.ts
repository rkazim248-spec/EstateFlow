import { NextResponse } from "next/server";

const files = {
  desktop: {
    url: "https://github.com/rkazim248-spec/EstateFlow/releases/download/v1.0.0/estateflow-all-platforms.zip",
    name: "estateflow-all-platforms.zip",
  },
  android: {
    url: "https://github.com/rkazim248-spec/EstateFlow/releases/download/v1.0.0/estateflow-android.apk",
    name: "estateflow-android.apk",
  },
} as const;

export async function GET(_: Request, { params }: { params: Promise<{ platform: string }> }) {
  const { platform } = await params;
  const file = files[platform as keyof typeof files];
  if (!file) return new Response("Download not found", { status: 404 });

  const response = NextResponse.redirect(file.url, 302);
  response.headers.set("Cache-Control", "public, max-age=3600");
  return response;
}
