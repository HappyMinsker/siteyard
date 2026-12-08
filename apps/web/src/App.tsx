import { useCallback, useEffect, useState } from "react";

type ProjectStatus = "PLANNING" | "ACTIVE" | "ON_HOLD" | "DONE";
type TaskStatus = "TODO" | "DOING" | "DONE";

type Task = {
  id: string;
  title: string;
  assignee: string | null;
  status: TaskStatus;
};

type Project = {
  id: string;
  code: string;
  title: string;
  clientName: string;
  siteAddress: string;
  status: ProjectStatus;
  budgetByn: number | null;
  tasks: Task[];
};

const API = import.meta.env.VITE_API_URL || "http://localhost:4000";

const statusLabel: Record<ProjectStatus, string> = {
  PLANNING: "Planifié",
  ACTIVE: "En cours",
  ON_HOLD: "En pause",
  DONE: "Terminé",
};

const taskLabel: Record<TaskStatus, string> = {
  TODO: "À faire",
  DOING: "En cours",
  DONE: "Fait",
};

const nextTask: Record<TaskStatus, TaskStatus> = {
  TODO: "DOING",
  DOING: "DONE",
  DONE: "TODO",
};

export default function App() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [busyTask, setBusyTask] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API}/api/projects`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setProjects(await res.json());
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function cycleTask(task: Task) {
    setBusyTask(task.id);
    try {
      const res = await fetch(`${API}/api/tasks/${task.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextTask[task.status] }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusyTask(null);
    }
  }

  return (
    <div className="page">
      <header className="hero">
        <p className="eyebrow">DaniiT · demo stack</p>
        <h1>SiteYard</h1>
        <p className="lede">
          Mini desk chantier — React + Vite + Node/TS + Prisma + Postgres + Docker Compose.
          REST API, tâches cliquables pour changer le statut.
        </p>
        <p className="meta">
          API: <code>{API}</code>
        </p>
      </header>

      {loading && <p className="note">Chargement…</p>}
      {error && (
        <p className="error">
          Erreur API: {error}. Lance <code>docker compose up --build</code> puis recharge.
        </p>
      )}

      <section className="grid">
        {projects.map((p) => (
          <article key={p.id} className="card">
            <div className="card-top">
              <span className="code">{p.code}</span>
              <span className={`pill pill-${p.status.toLowerCase()}`}>{statusLabel[p.status]}</span>
            </div>
            <h2>{p.title}</h2>
            <p className="muted">{p.clientName}</p>
            <p className="addr">{p.siteAddress}</p>
            {p.budgetByn != null && (
              <p className="budget">Budget: {p.budgetByn.toLocaleString("fr-FR")} BYN</p>
            )}
            <h3>Tâches</h3>
            <ul className="tasks">
              {p.tasks.map((t) => (
                <li key={t.id}>
                  <button
                    type="button"
                    disabled={busyTask === t.id}
                    onClick={() => void cycleTask(t)}
                    title="Cliquer pour avancer le statut"
                  >
                    <span className={`dot dot-${t.status.toLowerCase()}`} />
                    <span className="task-title">{t.title}</span>
                    <span className="task-meta">
                      {t.assignee ?? "—"} · {taskLabel[t.status]}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </article>
        ))}
      </section>

      <footer>
        <p>
          Stack ciblée pour un mandat de reprise / accompagnement (audit → features → Docker).
          Repo demo DaniiT.
        </p>
      </footer>
    </div>
  );
}
