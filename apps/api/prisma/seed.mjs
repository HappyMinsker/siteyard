import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const existing = await prisma.project.count();
  if (existing > 0) {
    console.log(`Seed skipped (${existing} projects already present)`);
    return;
  }

  await prisma.project.create({
    data: {
      code: "CH-2401",
      title: "Réfection façade — Nezavisimosti 10",
      clientName: "ООО Кирпич и Ко",
      siteAddress: "пр. Независимости 10, Минск",
      status: "ACTIVE",
      budgetByn: 185000,
      tasks: {
        create: [
          { title: "Relevé des fissures", assignee: "Иван", status: "DONE" },
          { title: "Devis échafaudage", assignee: "Мария", status: "DOING" },
          { title: "Commande enduit", assignee: "Пётр", status: "TODO" },
        ],
      },
    },
  });

  await prisma.project.create({
    data: {
      code: "CH-2402",
      title: "Fit-out bureau — ул. К. Маркса",
      clientName: "ЧУП ОфисПлюс",
      siteAddress: "ул. Карла Маркса 15, Минск",
      status: "PLANNING",
      budgetByn: 92000,
      tasks: {
        create: [
          { title: "Plan électrique", assignee: "Алексей", status: "TODO" },
          { title: "Validation client", assignee: "Мария", status: "TODO" },
        ],
      },
    },
  });

  console.log("Seeded demo construction projects");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
