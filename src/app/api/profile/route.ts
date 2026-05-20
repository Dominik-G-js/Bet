import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getUserStats } from "@/lib/data";
import { getCurrentUser } from "@/lib/session";
import { rejectCrossOrigin } from "@/lib/security";
import { sanitizeDisplayName } from "@/lib/utils";
import { profilePatchSchema } from "@/lib/validation";

export async function GET() {
  const user = await getCurrentUser();
  return NextResponse.json({ user, stats: await getUserStats(user.id) });
}

export async function PATCH(request: Request) {
  const forbidden = rejectCrossOrigin(request);
  if (forbidden) return forbidden;

  const parsed = profilePatchSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ message: "Invalid nickname.", issues: parsed.error.flatten() }, { status: 400 });
  }

  const user = await getCurrentUser();
  const updated = await prisma.user.update({
    where: { id: user.id },
    data: { displayName: sanitizeDisplayName(parsed.data.displayName) }
  });

  return NextResponse.json({ user: updated, message: "Nickname saved." });
}
