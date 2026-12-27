import { NextRequest, NextResponse } from "next/server";
import { GetObjectCommand } from "@aws-sdk/client-s3";
import { r2, R2_BUCKET } from "@/lib/r2";
import { db } from "@/prisma/db";
import { aktifUyelik } from "@/lib/tenant";
import { finansVeYonetimYetkisi } from "@/lib/roller";
import { auth } from "@/lib/auth";

export async function GET(request: NextRequest) {
  const key = request.nextUrl.searchParams.get("key");
  const token = request.nextUrl.searchParams.get("token");

  if (!key) {
    return new NextResponse("Missing key", { status: 400 });
  }

  const foto = await db.orm.public.IsFoto.where({ key }).first();
  if (!foto) {
    return new NextResponse("Not found", { status: 404 });
  }

  const is = await db.orm.public.Is.where({ id: foto.isId }).first();
  if (!is) {
    return new NextResponse("Not found", { status: 404 });
  }

  let yetkili = false;

  if (token) {
    if (
      is.takipToken === token &&
      (!is.takipTokenExpiresAt || new Date(is.takipTokenExpiresAt) >= new Date()) &&
      (foto.tip || "FOTO") !== "FATURA"
    ) {
      yetkili = true;
    }
  } else {
    try {
      const { isletmeId, uyelik } = await aktifUyelik();
      if (is.isletmeId === isletmeId) {
        if ((foto.tip || "FOTO") === "FATURA") {
          yetkili = finansVeYonetimYetkisi(uyelik.rol);
        } else {
          yetkili = true;
        }
      }
    } catch {
      yetkili = false;
    }

    if (!yetkili && (foto.tip || "FOTO") !== "FATURA" && is.aracId) {
      const session = await auth();
      if (session?.user?.id) {
        yetkili = true;
      }
    }
  }

  if (!yetkili) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  try {
    const result = await r2.send(
      new GetObjectCommand({ Bucket: R2_BUCKET, Key: key })
    );

    const body = result.Body;
    if (!body) {
      return new NextResponse("Not found", { status: 404 });
    }

    const headers = new Headers();
    if (result.ContentType) headers.set("Content-Type", result.ContentType);
    if (result.ContentLength) headers.set("Content-Length", String(result.ContentLength));
    headers.set("Cache-Control", "private, max-age=3600");

    const stream = body as unknown as BodyInit;
    return new NextResponse(stream, { headers });
  } catch {
    return new NextResponse("Not found", { status: 404 });
  }
}