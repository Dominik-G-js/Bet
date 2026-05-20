import { NextResponse } from "next/server";
import { savePrediction } from "@/lib/actions";
import { getCurrentUser } from "@/lib/session";
import { rejectCrossOrigin } from "@/lib/security";
import { predictionInputSchema } from "@/lib/validation";

export async function POST(request: Request) {
  const forbidden = rejectCrossOrigin(request);
  if (forbidden) return forbidden;

  const parsed = predictionInputSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ message: "Invalid prediction payload.", issues: parsed.error.flatten() }, { status: 400 });
  }

  const user = await getCurrentUser();
  const result = await savePrediction(user.id, parsed.data.matchId, parsed.data.selectedPandaOpponentId);
  if (!result.ok) {
    return NextResponse.json({ message: result.message }, { status: result.status });
  }

  return NextResponse.json({ prediction: result.prediction, message: "Prediction saved." });
}
