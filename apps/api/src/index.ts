import cors from "cors";
import express from "express";
import { PrismaClient, ProjectStatus, TaskStatus } from "@prisma/client";
import { z } from "zod";

const prisma = new PrismaClient();
const app = express();
const port = Number(process.env.PORT || 4000);
const corsOriginEnv = process.env.CORS_ORIGIN || "http://localhost:5173,http://127.0.0.1:5173";
const corsOrigins = corsOriginEnv.split(",").map((s) => s.trim()).filter(Boolean);

app.use(
  cors({
    origin(origin, cb) {
      // allow same-origin tools / curl (no Origin) and listed frontends
      if (!origin || corsOrigins.includes("*") || corsOrigins.includes(origin)) {
        cb(null, true);
        return;
      }
      cb(new Error(`CORS blocked for origin ${origin}`));
    },
  }),
);
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ ok: true, service: "siteyard-api" });
});

app.get("/api/projects", async (_req, res) => {
  const projects = await prisma.project.findMany({
    include: { tasks: { orderBy: { createdAt: "asc" } } },
    orderBy: { createdAt: "desc" },
  });
  res.json(projects);
});

app.get("/api/projects/:id", async (req, res) => {
  const project = await prisma.project.findUnique({
    where: { id: req.params.id },
    include: { tasks: { orderBy: { createdAt: "asc" } } },
  });
  if (!project) {
    res.status(404).json({ error: "Project not found" });
    return;
  }
  res.json(project);
});

const createProjectSchema = z.object({
  code: z.string().min(2).max(32),
  title: z.string().min(2).max(200),
  clientName: z.string().min(2).max(200),
  siteAddress: z.string().min(2).max(300),
  status: z.nativeEnum(ProjectStatus).optional(),
  budgetByn: z.number().int().nonnegative().nullable().optional(),
});

app.post("/api/projects", async (req, res) => {
  const parsed = createProjectSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.flatten() });
    return;
  }
  try {
    const project = await prisma.project.create({ data: parsed.data });
    res.status(201).json(project);
  } catch (err) {
    res.status(409).json({ error: "Could not create project", detail: String(err) });
  }
});

const patchTaskSchema = z.object({
  status: z.nativeEnum(TaskStatus),
});

app.patch("/api/tasks/:id", async (req, res) => {
  const parsed = patchTaskSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.flatten() });
    return;
  }
  try {
    const task = await prisma.task.update({
      where: { id: req.params.id },
      data: { status: parsed.data.status },
    });
    res.json(task);
  } catch {
    res.status(404).json({ error: "Task not found" });
  }
});

app.listen(port, () => {
  console.log(`siteyard-api listening on :${port}`);
});
