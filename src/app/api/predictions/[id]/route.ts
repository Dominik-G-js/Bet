import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { savePrediction } from "@/lib/actions";
import { getCurrentUser } from "@/lib/session";
import { rejectCrossOrigin } from "@/lib/security";
import { predictionPatchSchema } from "@/lib/validation";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const forbidden = rejectCrossOrigin(request);
  if (forbidden) return forbidden;

  const { id } = await params;
  const parsed = predictionPatchSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ message: "Invalid prediction payload.", issues: parsed.error.flatten() }, { status: 400 });
  }

  const user = await getCurrentUser();
  const existing = await prisma.prediction.findFirst({ where: { id, userId: user.id } });
  if (!existing) {
    return NextResponse.json({ message: "Prediction not found." }, { status: 404 });
  }

  const result = await savePrediction(user.id, existing.matchId, parsed.data.selectedPandaOpponentId);
  if (!result.ok) {
    return NextResponse.json({ message: result.message }, { status: result.status });
  }
  return NextResponse.json({ prediction: result.prediction, message: "Prediction changed." });
}
