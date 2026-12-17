"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase";

type Task = {
  id: string; title: string; details: string | null; category: string;
  priority: string; status: string; due_date: string | null; created_at: string;
};

const categories = ["Pessoal", "Projetos", "Trabalho", "Financeiro", "Estudos", "Outros"];

export default function Home() {
  const supabase = createClient();
  const [session, setSession] = useState<any>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [listening, setListening] = useState(false);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("Todas");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authMode, setAuthMode] = useState<"login"|"signup">("login");

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, s) => setSession(s));
    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => { if (session) loadTasks(); }, [session]);

  async function loadTasks() {
    const { data, error } = await supabase.from("tasks").select("*").order("created_at", { ascending: false });
    if (error) setError(error.message); else setTasks((data || []) as Task[]);
  }

  async function authenticate(e: React.FormEvent) {
    e.preventDefault(); setError("");
    const result = authMode === "login"
      ? await supabase.auth.signInWithPassword({ email, password })
      : await supabase.auth.signUp({ email, password });
    if (result.error) setError(result.error.message);
    else if (authMode === "signup" && !result.data.session) setError("Confira seu e-mail para confirmar o cadastro.");
  }

  function startVoice() {
    const w = window as any;
    const SpeechRecognition = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!SpeechRecognition) { setError("Seu navegador não oferece reconhecimento de voz. Você pode digitar a demanda."); return; }
    const recognition = new SpeechRecognition();
    recognition.lang = "pt-BR";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.onstart = () => setListening(true);
    recognition.onend = () => setListening(false);
    recognition.onerror = () => { setListening(false); setError("Não consegui captar o áudio. Tente novamente ou digite."); };
    recognition.onresult = (event: any) => setText((old) => (old ? old + " " : "") + event.results[0][0].transcript);
    recognition.start();
  }

  async function createTask(e: React.FormEvent) {
    e.preventDefault();
    if (!text.trim()) return;
    setBusy(true); setError("");
    try {
      const response = await fetch("/api/interpret", {
        method: "POST", headers: { "Content-Type": "application/json", "Authorization": `Bearer ${session.access_token}` },
        body: JSON.stringify({ text })
      });
      const parsed = await response.json();
      if (!response.ok) throw new Error(parsed.error || "Falha ao interpretar a demanda.");
      const { error: insertError } = await supabase.from("tasks").insert({
        ...parsed.task, user_id: session.user.id
      });
      if (insertError) throw insertError;
      setText(""); await loadTasks();
    } catch (err: any) { setError(err.message || "Erro inesperado."); }
    finally { setBusy(false); }
  }

  async function updateStatus(id: string, status: string) {
    const { error } = await supabase.from("tasks").update({ status }).eq("id", id);
    if (error) setError(error.message); else loadTasks();
  }

  async function removeTask(id: string) {
    if (!confirm("Excluir esta demanda?")) return;
    const { error } = await supabase.from("tasks").delete().eq("id", id);
    if (error) setError(error.message); else loadTasks();
  }

  if (!session) return <main className="auth-wrap"><section className="auth-card">
    <div className="brand-mark">✦</div><p className="eyebrow">SEU ASSISTENTE PESSOAL</p>
    <h1>Planner<span> Inteligente</span></h1><p className="muted">Organize suas demandas conversando.</p>
    <form onSubmit={authenticate} className="stack">
      <label>E-mail<input type="email" value={email} onChange={e=>setEmail(e.target.value)} required /></label>
      <label>Senha<input type="password" value={password} onChange={e=>setPassword(e.target.value)} minLength={8} required /></label>
      <button className="primary">{authMode === "login" ? "Entrar" : "Criar minha conta"}</button>
    </form>
    <button className="link-btn" onClick={()=>setAuthMode(authMode==="login"?"signup":"login")}>{authMode==="login"?"Primeiro acesso? Criar conta":"Já tenho conta. Entrar"}</button>
    {error && <p className="error">{error}</p>}
  </section></main>;

  const open = tasks.filter(t => t.status !== "Concluída");
  const overdue = open.filter(t => t.due_date && t.due_date < new Date().toISOString().slice(0,10));
  const shown = tasks.filter(t => filter === "Todas" || t.status === filter);

  return <main className="shell">
    <header className="topbar"><div className="brand"><span className="brand-mark small">✦</span><strong>Planner<span> Inteligente</span></strong></div>
      <button className="ghost" onClick={()=>supabase.auth.signOut()}>Sair ↗</button></header>
    <section className="welcome"><div><p className="eyebrow">PAINEL PESSOAL</p><h1>Vamos organizar o dia.</h1><p className="muted">Registre por voz. A IA organiza para você.</p></div><div className="today">{new Date().toLocaleDateString("pt-BR",{weekday:"long",day:"2-digit",month:"long"})}</div></section>
    <section className="stats">
      <article><span>Demandas abertas</span><b>{open.length}</b></article>
      <article><span>Atrasadas</span><b className="red">{overdue.length}</b></article>
      <article><span>Concluídas</span><b className="green">{tasks.filter(t=>t.status==="Concluída").length}</b></article>
    </section>
    <section className="capture">
      <div><p className="eyebrow">CAPTURA INTELIGENTE</p><h2>O que você precisa resolver?</h2><p className="muted">Fale naturalmente. Ex.: “Cobrar a Philips sobre o Tasy até sexta-feira”.</p></div>
      <form onSubmit={createTask}>
        <textarea value={text} onChange={e=>setText(e.target.value)} placeholder="Descreva ou dite sua demanda..." rows={3}/>
        <div className="capture-actions"><button type="button" className={listening?"recording":"secondary"} onClick={startVoice}>{listening?"● Ouvindo...":"🎙 Falar demanda"}</button><button className="primary" disabled={busy || !text.trim()}>{busy?"Organizando...":"Adicionar demanda ↗"}</button></div>
      </form>
      {error && <p className="error">{error}</p>}
    </section>
    <section className="tasks-section"><div className="section-head"><div><p className="eyebrow">ACOMPANHAMENTO</p><h2>Minhas demandas</h2></div>
      <select value={filter} onChange={e=>setFilter(e.target.value)}><option>Todas</option><option>Pendente</option><option>Em andamento</option><option>Aguardando terceiros</option><option>Concluída</option></select></div>
      {shown.length===0 ? <div className="empty"><div>✦</div><h3>Nenhuma demanda por aqui</h3><p className="muted">Use o microfone para registrar sua primeira tarefa.</p></div> :
      <div className="task-list">{shown.map(task=><article className="task" key={task.id}>
        <div className="task-main"><div className="task-title">{task.title}</div>{task.details&&<p>{task.details}</p>}<div className="meta"><span>{task.category}</span><span>Prioridade: {task.priority}</span>{task.due_date&&<span>Prazo: {new Date(task.due_date+"T12:00:00").toLocaleDateString("pt-BR")}</span>}</div></div>
        <div className="task-controls"><select value={task.status} onChange={e=>updateStatus(task.id,e.target.value)}><option>Pendente</option><option>Em andamento</option><option>Aguardando terceiros</option><option>Concluída</option></select><button className="delete" onClick={()=>removeTask(task.id)} aria-label="Excluir">×</button></div>
      </article>)}</div>}
    </section>
    <footer>Planner Inteligente · Seus dados ficam na sua conta privada.</footer>
  </main>;
}
