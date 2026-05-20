import { prisma } from "../src/lib/db";
import { demoMatches } from "../src/lib/demo-data";
import { upsertNormalizedMatch } from "../src/lib/pandascore/sync";
import { resolveFinishedMatches } from "../src/lib/scoring";

async function main() {
  for (const match of demoMatches) {
    await upsertNormalizedMatch(prisma, match);
  }

  const [demoUser, rivalUser] = await Promise.all([
    prisma.user.upsert({
      where: { anonymousKey: "demo-session" },
      update: { displayName: "Rift Rookie" },
      create: { anonymousKey: "demo-session", displayName: "Rift Rookie" }
    }),
    prisma.user.upsert({
      where: { anonymousKey: "demo-rival" },
      update: { displayName: "Baron Caller" },
      create: { anonymousKey: "demo-rival", displayName: "Baron Caller" }
    })
  ]);

  const matches = await prisma.match.findMany({ include: { opponents: true } });
  const byPandaId = new Map(matches.map((match) => [match.pandaMatchId, match]));

  const predictionSeeds = [
    { userId: demoUser.id, pandaMatchId: 910001, opponentId: 102 },
    { userId: demoUser.id, pandaMatchId: 910002, opponentId: 201 },
    { userId: demoUser.id, pandaMatchId: 910004, opponentId: 402 },
    { userId: demoUser.id, pandaMatchId: 910005, opponentId: 501 },
    { userId: rivalUser.id, pandaMatchId: 910001, opponentId: 101 },
    { userId: rivalUser.id, pandaMatchId: 910004, opponentId: 401 },
    { userId: rivalUser.id, pandaMatchId: 910005, opponentId: 502 }
  ];

  for (const seed of predictionSeeds) {
    const match = byPandaId.get(seed.pandaMatchId);
    const opponent = match?.opponents.find((candidate) => candidate.pandaOpponentId === seed.opponentId);
    if (!match || !opponent) continue;
    await prisma.prediction.upsert({
      where: { userId_matchId: { userId: seed.userId, matchId: match.id } },
      update: {
        selectedPandaOpponentId: opponent.pandaOpponentId,
        selectedPandaTeamId: opponent.pandaTeamId,
        selectedTeamName: opponent.name,
        status: "pending",
        pointsAwarded: 0,
        resolvedAt: null
      },
      create: {
        userId: seed.userId,
        matchId: match.id,
        selectedPandaOpponentId: opponent.pandaOpponentId,
        selectedPandaTeamId: opponent.pandaTeamId,
        selectedTeamName: opponent.name
      }
    });
  }

  await resolveFinishedMatches(prisma);
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
