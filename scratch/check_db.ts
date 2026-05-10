import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log("Checking merged_players_attributes_new for ID 2...");
  const merged = await prisma.merged_players_attributes_new.findUnique({
    where: { id: 2 }
  });
  console.log("merged:", merged);

  console.log("\nChecking players_datathreep_new for ID 2...");
  const threep = await prisma.players_datathreep_new.findUnique({
    where: { id: 2 }
  });
  console.log("threep:", threep);

  console.log("\nAll IDs in merged_players_attributes_new:");
  const allMerged = await prisma.merged_players_attributes_new.findMany({
    select: { id: true, players: true }
  });
  console.log(allMerged);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
