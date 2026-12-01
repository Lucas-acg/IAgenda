import { addDays, format } from "date-fns";
import { ResponsiveContainer, LineChart, Line, CartesianGrid, XAxis, YAxis, Tooltip } from "recharts";
import { Heart, TrendingUp, TrendingDown } from "lucide-react";
import { Section } from "./shared";
import { activityInsights, dailyMood, moodLabel, MOODS, type MoodEntry } from "@/lib/mood";
import { useStore, toISODate } from "@/lib/store";
import { cn } from "@/lib/utils";

export function MoodStatistics({ entries, period, from }: { entries: MoodEntry[]; period: number; from: Date }) {
  const { data } = useStore();
  const moodEntries = entries.filter((e) => typeof e.mood === "number");
  const average = moodEntries.length ? moodEntries.reduce((s, e) => s + (e.mood ?? 0), 0) / moodEntries.length : null;
  const insights = activityInsights(entries);
  const correlations = insights.filter((a) => a.difference !== null).sort((a, b) => (b.difference ?? 0) - (a.difference ?? 0));
  const points = Array.from({ length: period }, (_, i) => { const date = addDays(from, i); return { date: toISODate(date), label: format(date, "d/MM"), mood: dailyMood(entries, toISODate(date)) }; });
  const maxCount = Math.max(1, ...insights.map((a) => a.count));
  return <section className="mood-overview mb-8 border-y py-6" aria-labelledby="mood-heading">
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><div><p className="mb-1 flex items-center gap-2 text-sm font-medium text-primary"><Heart className="size-4" />Bem-estar</p><h2 id="mood-heading" className="font-display text-2xl font-semibold">Seu humor, dia a dia</h2></div><div className="text-right"><p className="font-display text-2xl font-bold">{average === null ? "–" : `${average.toFixed(1)} / 5`}</p><p className="text-sm text-muted-foreground">{average === null ? "Sem registros de humor" : `${moodLabel(average)} · ${moodEntries.length} registros`}</p></div></div>
    <div className="grid min-w-0 gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
      <div className="min-w-0">
        <h3 className="mb-3 font-semibold">Variação de humor</h3>
        {moodEntries.length ? <>
          <div className="h-64 w-full min-w-0" aria-label="Variação de humor no período">
            <ResponsiveContainer width="100%" height="100%" minWidth={0}><LineChart data={points} accessibilityLayer margin={{ top: 16, right: 16, bottom: 8, left: 0 }}>
              <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 5" />
              <XAxis dataKey="label" minTickGap={40} tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis domain={[1, 5]} ticks={[1, 2, 3, 4, 5]} width={28} tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip content={({ active, payload }) => { const point = payload?.[0]?.payload as { label?: string; mood?: number } | undefined; return active && typeof point?.mood === "number" ? <div className="rounded-xl border bg-popover px-3 py-2 text-sm text-popover-foreground shadow-soft"><p className="font-semibold">{point.label}</p><p>{moodLabel(point.mood)} · {point.mood.toFixed(1)}/5</p></div> : null; }} />
              <Line type="monotone" dataKey="mood" stroke="var(--primary-readable)" strokeWidth={3} dot={{ r: period > 90 ? 2 : 4, fill: "var(--primary-readable)", stroke: "var(--card)", strokeWidth: 2 }} activeDot={{ r: 6 }} connectNulls={false} isAnimationActive={false} />
            </LineChart></ResponsiveContainer>
          </div>
          <div className="mt-3 flex flex-wrap justify-center gap-x-4 gap-y-2">{MOODS.map((m) => <span key={m.value} className="flex items-center gap-1.5 text-xs text-muted-foreground"><m.icon className={cn("size-4", m.color)} />{m.label}</span>)}</div>
        </> : <div className="grid min-h-64 place-items-center rounded-2xl border border-dashed text-sm text-muted-foreground">Nenhum humor registrado no período.</div>}
      </div>
      <Section title="Distribuição de humor"><div className="space-y-3">{MOODS.map((m) => { const count = moodEntries.filter((e) => e.mood === m.value).length; return <div key={m.value} className="flex items-center gap-3"><m.icon className={cn("size-5 shrink-0", m.color)} /><div className="min-w-0 flex-1"><div className="mb-1 flex justify-between text-sm"><span>{m.label}</span><span className="text-muted-foreground">{count}</span></div><div className="h-2 overflow-hidden rounded-full bg-muted"><div className={cn("h-full rounded-full transition-[width]", m.pixel)} style={{ width: `${moodEntries.length ? count / moodEntries.length * 100 : 0}%` }} /></div></div></div>; })}</div></Section>
    </div>
    <div className="mt-7 grid gap-7 lg:grid-cols-2">
      <Section title="Atividades mais frequentes">{insights.length ? <ul className="space-y-3">{insights.slice(0, 8).map((a) => <li key={a.id} className="flex items-center gap-3"><span className="grid size-9 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary"><a.icon className="size-4" /></span><div className="min-w-0 flex-1"><div className="mb-1 flex justify-between gap-3 text-sm"><span>{a.label}</span><b>{a.count}</b></div><div className="h-1.5 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-primary transition-[width]" style={{ width: `${a.count / maxCount * 100}%` }} /></div></div></li>)}</ul> : <p className="text-sm text-muted-foreground">Nenhuma atividade registrada no período.</p>}</Section>
      <Section title="Humor e atividades">{correlations.length ? <ul className="divide-y">{correlations.map((a) => { const diff = a.difference ?? 0; const Icon = diff >= 0 ? TrendingUp : TrendingDown; return <li key={a.id} className="flex items-center justify-between gap-3 py-3"><div><p className="font-medium">{a.label}</p><p className="text-xs text-muted-foreground">{a.samples} com · {a.comparison} sem atividade</p></div><span className={cn("flex items-center gap-1 font-semibold", diff >= 0 ? "text-done" : "text-late")}><Icon className="size-4" />{diff > 0 ? "+" : ""}{diff.toFixed(1)}</span></li>; })}</ul> : <p className="text-sm text-muted-foreground">Dados insuficientes: são necessários ao menos 3 registros de humor com e 3 sem cada atividade.</p>}<p className="mt-3 text-xs text-muted-foreground">Diferença na média de humor (escala 1–5). Associação não significa causa.</p></Section>
    </div>
    {!data.prefs.animations && <span className="sr-only">Movimento reduzido</span>}
  </section>;
}