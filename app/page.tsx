"use client";

import { type FormEvent, useCallback, useEffect, useState } from "react";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";

type Task = {
  id: number;
  title: string;
  description: string | null;
  is_completed: boolean;
  created_at: string;
};

export default function Home() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadTasks = useCallback(async () => {
    if (!supabase) {
      setLoading(false);
      return;
    }
    setLoading(true);
    const { data, error: queryError } = await supabase
      .from("tasks")
      .select("id, title, description, is_completed, created_at")
      .order("created_at", { ascending: false });

    if (queryError) setError(queryError.message);
    else setTasks((data ?? []) as Task[]);
    setLoading(false);
  }, []);

  useEffect(() => {
    void loadTasks();
  }, [loadTasks]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase || !title.trim()) return;

    setSaving(true);
    setError("");
    setNotice("");

    const values = {
      title: title.trim(),
      description: description.trim() || null,
    };

    const result = editingId === null
      ? await supabase.from("tasks").insert(values)
      : await supabase.from("tasks").update(values).eq("id", editingId);

    if (result.error) {
      setError(result.error.message);
    } else {
      setTitle("");
      setDescription("");
      setEditingId(null);
      setNotice(editingId === null ? "Task added successfully." : "Task updated successfully.");
      await loadTasks();
    }
    setSaving(false);
  }

  function beginEdit(task: Task) {
    setEditingId(task.id);
    setTitle(task.title);
    setDescription(task.description ?? "");
    setNotice("");
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function toggleTask(task: Task) {
    if (!supabase) return;
    setError("");
    const { error: updateError } = await supabase
      .from("tasks")
      .update({ is_completed: !task.is_completed })
      .eq("id", task.id);

    if (updateError) setError(updateError.message);
    else await loadTasks();
  }

  async function deleteTask(id: number) {
    if (!supabase || !window.confirm("Delete this task?")) return;
    setError("");
    const { error: deleteError } = await supabase.from("tasks").delete().eq("id", id);
    if (deleteError) setError(deleteError.message);
    else {
      setNotice("Task deleted.");
      await loadTasks();
    }
  }

  const completed = tasks.filter((task) => task.is_completed).length;

  return (
    <main className="page-shell">
      <header className="topbar">
        <a className="brand" href="#"><span className="brand-mark">T</span> TaskFlow</a>
        <span className="topbar-label">STUDENT CRUD PROJECT</span>
      </header>

      <section className="hero">
        <div className="eyebrow"><span className="status-dot" /> NEXT.JS + SUPABASE</div>
        <h1>Make space for<br /><span>what matters.</span></h1>
        <p>A simple place to organize your tasks. Create, view, update and delete — all powered by Supabase.</p>
        <div className="stats">
          <div><strong>{tasks.length}</strong><span>Total tasks</span></div>
          <div><strong>{completed}</strong><span>Completed</span></div>
          <div><strong>{tasks.length - completed}</strong><span>In progress</span></div>
        </div>
      </section>

      {!isSupabaseConfigured && (
        <section className="setup-banner">
          <strong>Supabase connection needed</strong>
          <p>Copy <code>.env.example</code> to <code>.env.local</code>, add your Supabase Project URL and anon key, then run the SQL in <code>supabase/schema.sql</code>.</p>
        </section>
      )}

      <section className="workspace">
        <form className="task-form panel" onSubmit={handleSubmit}>
          <div className="section-heading">
            <div><span className="step">01 / TASK DETAILS</span><h2>{editingId === null ? "Add a new task" : "Edit task"}</h2></div>
            {editingId !== null && <button className="text-button" type="button" onClick={() => { setEditingId(null); setTitle(""); setDescription(""); }}>Cancel edit</button>}
          </div>
          <label htmlFor="title">Task title</label>
          <input id="title" value={title} onChange={(event) => setTitle(event.target.value)} placeholder="What needs to get done?" maxLength={120} required />
          <label htmlFor="description">Description <span className="optional">OPTIONAL</span></label>
          <textarea id="description" value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Add a few details..." rows={3} maxLength={1000} />
          <button className="primary-button" type="submit" disabled={saving || !isSupabaseConfigured}>
            {saving ? "Saving..." : editingId === null ? "＋ Add task" : "Save changes"}
          </button>
        </form>

        <section className="task-list panel">
          <div className="section-heading">
            <div><span className="step">02 / YOUR WORKSPACE</span><h2>Your tasks <span className="count">{tasks.length}</span></h2></div>
            <button className="refresh-button" type="button" onClick={() => void loadTasks()} disabled={!isSupabaseConfigured || loading}>↻ Refresh</button>
          </div>

          {error && <p className="message error" role="alert">{error}</p>}
          {notice && <p className="message success" role="status">{notice}</p>}

          {loading ? <div className="empty-state">Loading your tasks...</div> :
            tasks.length === 0 ? <div className="empty-state"><span className="empty-icon">✳</span><strong>No tasks yet</strong><p>Add your first task using the form.</p></div> :
            <div className="tasks">
              {tasks.map((task) => (
                <article className={`task-item ${task.is_completed ? "is-completed" : ""}`} key={task.id}>
                  <button className="check-button" type="button" aria-label={task.is_completed ? "Mark as incomplete" : "Mark as complete"} onClick={() => void toggleTask(task)}>{task.is_completed ? "✓" : ""}</button>
                  <div className="task-copy"><h3>{task.title}</h3>{task.description && <p>{task.description}</p>}<span className="task-date">{new Date(task.created_at).toLocaleDateString()}</span></div>
                  <div className="task-actions"><button type="button" onClick={() => beginEdit(task)}>Edit</button><button className="delete-button" type="button" onClick={() => void deleteTask(task.id)}>Delete</button></div>
                </article>
              ))}
            </div>
          }
        </section>
      </section>
      <footer><span>BUILT WITH NEXT.JS & SUPABASE</span><span>CREATE · READ · UPDATE · DELETE</span></footer>
    </main>
  );
}
