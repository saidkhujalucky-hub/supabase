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
  const [filter, setFilter] = useState<"all" | "active" | "done">("all");

  const loadTasks = useCallback(async () => {
    if (!supabase) { setLoading(false); return; }
    setLoading(true);
    const { data, error: queryError } = await supabase.from("tasks")
      .select("id, title, description, is_completed, created_at")
      .order("created_at", { ascending: false });
    if (queryError) setError(queryError.message);
    else setTasks((data ?? []) as Task[]);
    setLoading(false);
  }, []);

  useEffect(() => { void loadTasks(); }, [loadTasks]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase || !title.trim()) return;
    setSaving(true); setError(""); setNotice("");
    const values = { title: title.trim(), description: description.trim() || null };
    const result = editingId === null
      ? await supabase.from("tasks").insert(values)
      : await supabase.from("tasks").update(values).eq("id", editingId);
    if (result.error) setError(result.error.message);
    else {
      setTitle(""); setDescription(""); setEditingId(null);
      setNotice(editingId === null ? "Task created successfully." : "Your changes have been saved.");
      await loadTasks();
    }
    setSaving(false);
  }

  function beginEdit(task: Task) {
    setEditingId(task.id); setTitle(task.title); setDescription(task.description ?? "");
    setNotice(""); setError("");
    document.getElementById("task-editor")?.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  async function toggleTask(task: Task) {
    if (!supabase) return;
    setError("");
    const { error: updateError } = await supabase.from("tasks")
      .update({ is_completed: !task.is_completed }).eq("id", task.id);
    if (updateError) setError(updateError.message); else await loadTasks();
  }

  async function deleteTask(id: number) {
    if (!supabase || !window.confirm("Delete this task?")) return;
    setError("");
    const { error: deleteError } = await supabase.from("tasks").delete().eq("id", id);
    if (deleteError) setError(deleteError.message);
    else { setNotice("Task deleted."); await loadTasks(); }
  }

  const completed = tasks.filter((task) => task.is_completed).length;
  const active = tasks.length - completed;
  const visibleTasks = tasks.filter((task) => filter === "all" || (filter === "active" ? !task.is_completed : task.is_completed));

  return (
    <main className="app-layout">
      <aside className="sidebar">
        <a className="brand" href="#"><span className="brand-mark">t.</span><span>taskflow</span></a>
        <div className="side-caption">WORKSPACE</div>
        <a className="side-link selected" href="#overview"><span>▦</span> Overview</a>
        <a className="side-link" href="#task-editor"><span>＋</span> Add a task</a>
        <a className="side-link" href="#your-tasks"><span>☷</span> My tasks <small>{tasks.length}</small></a>
        <div className="sidebar-bottom">
          <div className="side-help-icon">✦</div>
          <strong>One step at a time.</strong>
          <p>Keep your ideas clear and your progress moving.</p>
          <span className="sidebar-tag">STUDENT EDITION</span>
        </div>
        <div className="sidebar-footer"><span className="avatar">S</span><span><b>Student workspace</b><small>Personal dashboard</small></span><span className="more">···</span></div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div><span className="breadcrumb">Workspace <span>/</span> Overview</span><div className="page-date">Your productivity space</div></div>
          <div className="topbar-right"><span className="live-indicator"><i /> {isSupabaseConfigured ? "SYNC ENABLED" : "SETUP REQUIRED"}</span><span className="top-avatar">S</span></div>
        </header>

        <section className="dashboard" id="overview">
          <div className="welcome-row">
            <div><div className="overline">MONDAY MOTIVATION, EVERY DAY</div><h1>Good things happen<br /><span>one task at a time.</span></h1><p>Plan your day, focus on what matters, and keep moving forward.</p></div>
            <div className="welcome-art" aria-hidden="true"><div className="art-orbit orbit-one" /><div className="art-orbit orbit-two" /><div className="art-star">✦</div><div className="art-note">FOCUS<br /><b>ON YOU</b></div></div>
          </div>

          {!isSupabaseConfigured && <section className="setup-banner"><span className="setup-symbol">!</span><div><strong>Connect your Supabase project</strong><p>Add your Project URL and anon key, then run <code>supabase/schema.sql</code> to enable live task storage.</p></div></section>}

          <div className="section-title-row"><div><span className="section-kicker">AT A GLANCE</span><h2>Your overview</h2></div><span className="today-chip">✧ Your workspace</span></div>
          <div className="stats-grid">
            <article className="stat-card stat-total"><div className="stat-top"><span>Total tasks</span><span className="stat-icon">▤</span></div><strong>{tasks.length.toString().padStart(2, "0")}</strong><small>All your tasks in one place</small><div className="stat-line"><i style={{ width: tasks.length ? "100%" : "4%" }} /></div></article>
            <article className="stat-card stat-done"><div className="stat-top"><span>Completed</span><span className="stat-icon">✓</span></div><strong>{completed.toString().padStart(2, "0")}</strong><small>Things you have finished</small><div className="stat-line"><i style={{ width: tasks.length ? `${completed / tasks.length * 100}%` : "4%" }} /></div></article>
            <article className="stat-card stat-active"><div className="stat-top"><span>In progress</span><span className="stat-icon">◷</span></div><strong>{active.toString().padStart(2, "0")}</strong><small>Still on your list</small><div className="stat-line"><i style={{ width: tasks.length ? `${active / tasks.length * 100}%` : "4%" }} /></div></article>
          </div>

          <div className="content-grid">
            <form className="editor-card" id="task-editor" onSubmit={handleSubmit}>
              <div className="card-heading"><div><span className="section-kicker">MAKE IT HAPPEN</span><h2>{editingId === null ? "Create a task" : "Edit your task"}</h2></div><span className="editor-mark">✎</span></div>
              <label htmlFor="title">What do you need to do?</label>
              <input id="title" value={title} onChange={(event) => setTitle(event.target.value)} placeholder="e.g. Finish my math homework" maxLength={120} required />
              <label htmlFor="description">Add a note <span>OPTIONAL</span></label>
              <textarea id="description" value={description} onChange={(event) => setDescription(event.target.value)} placeholder="A little more detail can help..." rows={4} maxLength={1000} />
              <button className="primary-button" type="submit" disabled={saving || !isSupabaseConfigured}>{saving ? "Saving..." : editingId === null ? "＋  Create task" : "Save changes  →"}</button>
              {editingId !== null && <button className="cancel-button" type="button" onClick={() => { setEditingId(null); setTitle(""); setDescription(""); }}>Cancel editing</button>}
            </form>

            <section className="tasks-card" id="your-tasks">
              <div className="card-heading tasks-heading"><div><span className="section-kicker">YOUR PERSONAL LIST</span><h2>My tasks <span className="task-count">{tasks.length}</span></h2></div><button className="refresh-button" onClick={() => void loadTasks()} disabled={!isSupabaseConfigured || loading}>↻</button></div>
              <div className="filter-tabs">
                <button className={filter === "all" ? "active" : ""} onClick={() => setFilter("all")} type="button">All <span>{tasks.length}</span></button>
                <button className={filter === "active" ? "active" : ""} onClick={() => setFilter("active")} type="button">To do <span>{active}</span></button>
                <button className={filter === "done" ? "active" : ""} onClick={() => setFilter("done")} type="button">Done <span>{completed}</span></button>
              </div>
              {error && <p className="message error" role="alert">{error}</p>}
              {notice && <p className="message success" role="status">{notice}</p>}
              {loading ? <div className="empty-state"><span className="loading-mark">◌</span><b>Loading your workspace</b><p>Your tasks will appear here.</p></div> :
                visibleTasks.length === 0 ? <div className="empty-state"><span className="empty-illustration">✦</span><b>{tasks.length ? "Nothing in this view" : "A fresh start"}</b><p>{tasks.length ? "Try another filter to see your tasks." : "Add a task and make today count."}</p></div> :
                <div className="tasks">{visibleTasks.map((task) => <article className={`task-item ${task.is_completed ? "is-completed" : ""}`} key={task.id}>
                  <button className="check-button" type="button" aria-label={task.is_completed ? "Mark as incomplete" : "Mark as complete"} onClick={() => void toggleTask(task)}>{task.is_completed ? "✓" : ""}</button>
                  <div className="task-copy"><h3>{task.title}</h3>{task.description && <p>{task.description}</p>}<span className="task-date">{new Date(task.created_at).toLocaleDateString()}</span></div>
                  <div className="task-actions"><button type="button" onClick={() => beginEdit(task)} aria-label="Edit task">✎</button><button className="delete-button" type="button" onClick={() => void deleteTask(task.id)} aria-label="Delete task">×</button></div>
                </article>)}</div>}
            </section>
          </div>
          <footer><span>MADE FOR YOUR NEXT BIG THING</span><span>BUILT WITH NEXT.JS + SUPABASE</span></footer>
        </section>
      </div>
    </main>
  );
}
