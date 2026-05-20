import { prisma } from "../src/lib/db";
import { resolveFinishedMatches } from "../src/lib/scoring";

const result = await resolveFinishedMatches(prisma);
console.log(`Resolved ${result.resolvedMatches} finished matches and voided ${result.voidedMatches} canceled matches.`);
await prisma.$disconnect();
