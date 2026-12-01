import { Button } from "@/components/ui/button";
import { ACTIVITY_GROUPS, MOODS } from "@/lib/mood";
import { cn } from "@/lib/utils";

export function MoodPicker({ mood, activities, onMood, onActivities }: { mood: number | null; activities: string[]; onMood: (value: number | null) => void; onActivities: (values: string[]) => void }) {
  return <div className="space-y-5">
    <fieldset><legend className="mb-3 font-medium">Como você se sentiu?</legend><div className="grid grid-cols-5 gap-1.5">
      {MOODS.map((m) => <Button key={m.value} variant="ghost" type="button" aria-pressed={mood === m.value} onClick={() => onMood(mood === m.value ? null : m.value)} className={cn("h-auto min-h-20 min-w-0 flex-col gap-2 rounded-2xl px-1 text-xs", mood === m.value ? `${m.background} ring-2 ring-ring` : "bg-muted/50", m.color)}><m.icon className="size-7" />{m.label}</Button>)}
    </div></fieldset>
    <fieldset className="space-y-3"><legend className="mb-2 font-medium">Atividades do dia</legend>{ACTIVITY_GROUPS.map((g) => <div key={g.label}><p className="mb-2 text-xs font-semibold text-muted-foreground">{g.label}</p><div className="flex flex-wrap gap-2">{g.items.map((a) => <Button key={a.id} variant="outline" size="sm" type="button" aria-pressed={activities.includes(a.id)} onClick={() => onActivities(activities.includes(a.id) ? activities.filter((id) => id !== a.id) : [...activities, a.id])} className={cn("min-h-11 rounded-xl", activities.includes(a.id) && "border-primary bg-primary-soft text-sidebar-accent-foreground")}><a.icon className="size-4" />{a.label}</Button>)}</div></div>)}</fieldset>
  </div>;
}