import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database...");

  // Initialize tournament settings
  await prisma.tournamentSettings.upsert({
    where: { id: "singleton" },
    create: {
      id: "singleton",
      isLocked: false,
      currentPhase: "REGISTRATION",
      startDate: new Date("2026-06-11T18:00:00Z"),
    },
    update: {},
  });

  console.log("✅ Tournament settings initialized");
  console.log("✅ Database seeded successfully!");
  console.log("\n🚀 Ready to go! Visit http://localhost:3000 to start.");
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
