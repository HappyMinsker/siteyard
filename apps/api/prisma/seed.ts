import { PrismaClient, ProjectStatus, TaskStatus } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  await prisma.task.deleteMany();
  await prisma.project.deleteMany();

  const p1 = await prisma.project.create({
    data: {
      code: "CH-2401",
      title: "Réfection façade — Nezavisimosti 10",
      clientName: "ООО Кирпич и Ко",
      siteAddress: "пр. Независимости 10, Минск",
      status: ProjectStatus.ACTIVE,
      budgetByn: 185000,
      tasks: {
        create: [
          {
            title: "Relevé des fissures",
            assignee: "Иван",
            status: TaskStatus.DONE,
          },
          {
            title: "Devis échafaudage",
            assignee: "Мария",
            status: TaskStatus.DOING,
          },
          {
            title: "Commande enduit",
            assignee: "Пётр",
            status: TaskStatus.TODO,
          },
        ],
      },
    },
    include: { tasks: true },
  });

  const p2 = await prisma.project.create({
    data: {
      code: "CH-2402",
      title: "Fit-out bureau — ул. К. Маркса",
      clientName: "ЧУП ОфисПлюс",
      siteAddress: "ул. Карла Маркса 15, Минск",
      status: ProjectStatus.PLANNING,
      budgetByn: 92000,
      tasks: {
        create: [
          { title: "Plan électrique", assignee: "Алексей", status: TaskStatus.TODO },
          { title: "Validation client", assignee: "Мария", status: TaskStatus.TODO },
        ],
      },
    },
    include: { tasks: true },
  });

  console.log(`Seeded projects ${p1.code} (${p1.tasks.length} tasks), ${p2.code} (${p2.tasks.length} tasks)`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
