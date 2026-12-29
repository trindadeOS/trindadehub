import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import * as SecureStore from "expo-secure-store";

export type Task = { id: string; label: string; done: boolean; dueDate?: string };
export type AgendaItem = { id: string; title: string; date: string; time: string; details?: string; done: boolean };

export type Project = {
  id: string;
  title: string;
  status: "in progress" | "done";
  date?: string;
  tasks: Task[];
  agendaItems?: AgendaItem[];
};

const initialProjects: Project[] = [
  {
    id: "website-redesign",
    title: "Website\nRedesign",
    status: "in progress",
    date: "27.02",
    tasks: [
      { id: "t1", label: "create wireframes", done: true },
      { id: "t2", label: "develop UI components", done: false },
      { id: "t3", label: "prepare design files", done: false },
    ],
  },
  {
    id: "mobile-app",
    title: "Mobile App\nDevelopment",
    status: "in progress",
    date: "12.03",
    tasks: [
      { id: "t1", label: "create wireframes", done: true },
      { id: "t2", label: "develop UI components", done: false },
      { id: "t3", label: "connect API", done: false },
    ],
  },
  {
    id: "ai-chatbot",
    title: "AI-powered\nChatbot",
    status: "in progress",
    date: "12.03",
    tasks: [{ id: "t1", label: "train model", done: false }],
  },
  {
    id: "ecommerce",
    title: "E-commerce\nPlatform",
    status: "done",
    tasks: [
      { id: "t1", label: "launch store", done: true },
      { id: "t2", label: "payment integration", done: true },
    ],
  },
];

type ProjectsContextType = {
  projects: Project[];
  addProject: (title: string, date?: string, tasks?: string[]) => void;
  updateProject: (projectId: string, title: string, date?: string) => void;
  deleteProject: (projectId: string) => void;
  addTask: (projectId: string, label: string, dueDate?: string) => void;
  addAgendaItem: (projectId: string, title: string, date: string, time: string, details?: string) => void;
  toggleAgendaItem: (projectId: string, itemId: string) => void;
  deleteTask: (projectId: string, taskId: string) => void;
  setProjectDone: (projectId: string, done: boolean) => void;
  toggleTask: (projectId: string, taskId: string) => void;
  getProject: (id: string) => Project | undefined;
};

const ProjectsContext = createContext<ProjectsContextType | undefined>(undefined);

export function ProjectsProvider({ children }: { children: ReactNode }) {
  const [projects, setProjects] = useState<Project[]>(initialProjects);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const savedIds = await SecureStore.getItemAsync("projects.ids");
        if (savedIds) {
          const ids = JSON.parse(savedIds) as string[];
          const savedProjects = await Promise.all(ids.map(async (id) => {
            const raw = await SecureStore.getItemAsync(`projects.item.${id}`);
            if (!raw) return null;
            const project = JSON.parse(raw) as Project;
            const savedTaskIds = await SecureStore.getItemAsync(`projects.tasks.${id}`);
            if (!savedTaskIds) return project;
            const taskIds = JSON.parse(savedTaskIds) as string[];
            const tasks = await Promise.all(taskIds.map(async (taskId) => {
              const task = await SecureStore.getItemAsync(`projects.task.${id}.${taskId}`);
              return task ? JSON.parse(task) as Task : null;
            }));
            return { ...project, tasks: tasks.filter((task): task is Task => task !== null) };
          }));
          if (active) setProjects(savedProjects.filter((project): project is Project => project !== null));
        }
      } catch {
        // Keep the bundled starter projects if local data cannot be read.
      } finally {
        if (active) setLoaded(true);
      }
    })();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!loaded) return;
    void (async () => {
      try {
        const oldIds = JSON.parse((await SecureStore.getItemAsync("projects.ids")) || "[]") as string[];
        await Promise.all(oldIds.filter((id) => !projects.some((project) => project.id === id)).map(async (id) => {
          const taskIds = JSON.parse((await SecureStore.getItemAsync(`projects.tasks.${id}`)) || "[]") as string[];
          await Promise.all(taskIds.map((taskId) => SecureStore.deleteItemAsync(`projects.task.${id}.${taskId}`)));
          await SecureStore.deleteItemAsync(`projects.tasks.${id}`);
          await SecureStore.deleteItemAsync(`projects.item.${id}`);
        }));
        await Promise.all(projects.map(async (project) => {
          const key = `projects.tasks.${project.id}`;
          const oldTaskIds = JSON.parse((await SecureStore.getItemAsync(key)) || "[]") as string[];
          const nextTaskIds = project.tasks.map((task) => task.id);
          await Promise.all(oldTaskIds.filter((id) => !nextTaskIds.includes(id)).map((id) => SecureStore.deleteItemAsync(`projects.task.${project.id}.${id}`)));
          await Promise.all(project.tasks.map((task) => SecureStore.setItemAsync(`projects.task.${project.id}.${task.id}`, JSON.stringify(task))));
          await SecureStore.setItemAsync(key, JSON.stringify(nextTaskIds));
          await SecureStore.setItemAsync(`projects.item.${project.id}`, JSON.stringify({ ...project, tasks: [] }));
        }));
        await SecureStore.setItemAsync("projects.ids", JSON.stringify(projects.map((project) => project.id)));
      } catch {
        // Keep project editing available for the current session if persistence fails.
      }
    })();
  }, [loaded, projects]);

  const addProject = (title: string, date?: string, taskLabels: string[] = []) => {
    const slug = title.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9_-]+/g, "-").replace(/^-+|-+$/g, "");
    const id = `${slug || "project"}-${Date.now()}`;
    setProjects((prev) => [
      { id, title, status: "in progress", date, tasks: taskLabels.filter(Boolean).map((label, index) => ({ id: `${Date.now()}-${index}`, label, done: false })) },
      ...prev,
    ]);
  };

  const setProjectDone = (projectId: string, done: boolean) => {
    setProjects((prev) => prev.map((project) => project.id === projectId
      ? { ...project, status: done ? "done" : "in progress", tasks: project.tasks.map((task) => ({ ...task, done })) }
      : project));
  };

  const updateProject = (projectId: string, title: string, date?: string) => {
    setProjects((prev) => prev.map((project) => project.id === projectId ? { ...project, title, date } : project));
  };

  const deleteProject = (projectId: string) => setProjects((prev) => prev.filter((project) => project.id !== projectId));

  const addTask = (projectId: string, label: string, dueDate?: string) => {
    setProjects((prev) => prev.map((project) => project.id === projectId
      ? { ...project, status: "in progress", tasks: [...project.tasks, { id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, label, done: false, dueDate }] }
      : project));
  };

  const addAgendaItem = (projectId: string, title: string, date: string, time: string, details?: string) => {
    const agendaItem: AgendaItem = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      title,
      date,
      time,
      details,
      done: false,
    };
    setProjects((prev) => prev.map((project) => project.id === projectId
      ? { ...project, agendaItems: [...(project.agendaItems ?? []), agendaItem] }
      : project));
  };

  const toggleAgendaItem = (projectId: string, itemId: string) => {
    setProjects((prev) => prev.map((project) => project.id === projectId
      ? { ...project, agendaItems: (project.agendaItems ?? []).map((item) => item.id === itemId ? { ...item, done: !item.done } : item) }
      : project));
  };

  const deleteTask = (projectId: string, taskId: string) => {
    setProjects((prev) => prev.map((project) => project.id === projectId
      ? { ...project, tasks: project.tasks.filter((task) => task.id !== taskId), status: "in progress" }
      : project));
  };

  const toggleTask = (projectId: string, taskId: string) => {
    setProjects((prev) =>
      prev.map((p) =>
        p.id !== projectId
          ? p
          : (() => {
            const tasks = p.tasks.map((t) => (t.id === taskId ? { ...t, done: !t.done } : t));
            return { ...p, tasks, status: tasks.length > 0 && tasks.every((task) => task.done) ? "done" : "in progress" };
          })()
      )
    );
  };

  const getProject = (id: string) => projects.find((p) => p.id === id);

  return (
    <ProjectsContext.Provider value={{ projects, addProject, updateProject, deleteProject, addTask, addAgendaItem, toggleAgendaItem, deleteTask, setProjectDone, toggleTask, getProject }}>
      {children}
    </ProjectsContext.Provider>
  );
}

export function useProjects() {
  const ctx = useContext(ProjectsContext);
  if (!ctx) throw new Error("useProjects must be used within ProjectsProvider");
  return ctx;
}
