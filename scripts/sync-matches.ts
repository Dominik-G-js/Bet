import { prisma } from "../src/lib/db";
import { syncMatches } from "../src/lib/pandascore/sync";

const result = await syncMatches(prisma);
console.log(`Synced ${result.matches} matches from ${result.source}.`);
await prisma.$disconnect();
