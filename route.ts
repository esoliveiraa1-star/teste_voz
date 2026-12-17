import OpenAI from "openai";
import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export async function POST(request: Request) {
  try {
    const token = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
    if (!token) return NextResponse.json({ error: "Faça login para continuar." }, { status: 401 });

    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );
    const { data: auth, error: authError } = await supabase.auth.getUser(token);
    if (authError || !auth.user) return NextResponse.json({ error: "Sessão inválida. Entre novamente." }, { status: 401 });

    const { text } = await request.json();
    if (typeof text !== "string" || !text.trim()) {
      return NextResponse.json({ error: "Informe o conteúdo da demanda." }, { status: 400 });
    }
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: `Interprete a fala do usuário e transforme em uma demanda de planner. Responda SOMENTE JSON com as chaves title, details, category, priority, status, due_date. title curto; details pode ser null; category deve ser uma destas: Pessoal, Projetos, Trabalho, Financeiro, Estudos, Outros; priority: Baixa, Média ou Alta; status sempre Pendente; due_date no formato YYYY-MM-DD ou null. Não invente datas, responsáveis ou prazos. Resolva datas relativas usando a data atual ${new Date().toISOString().slice(0,10)}. Se a pessoa disser "sexta", calcule a próxima sexta-feira. Se não houver prazo, null. Preserve o sentido original.` },
        { role: "user", content: text }
      ]
    });
    const raw = completion.choices[0]?.message?.content || "{}";
    const task = JSON.parse(raw);
    if (!task.title) throw new Error("A IA não conseguiu identificar o título da demanda.");
    return NextResponse.json({ task });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Não foi possível interpretar a demanda." }, { status: 500 });
  }
}
