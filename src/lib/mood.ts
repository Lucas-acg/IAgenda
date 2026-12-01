import { Bike, BookOpen, Briefcase, Coffee, Dumbbell, Heart, Leaf, Music, Smile, Users, Utensils, Moon, Frown, Meh, Laugh, HeartHandshake, GraduationCap, Gamepad2, Footprints, Pill, type LucideIcon } from "lucide-react";

export const MOODS = [
  { value: 5, label: "Radiante", icon: Laugh, color: "text-mood-5", background: "bg-mood-5/15", pixel: "bg-mood-5" },
  { value: 4, label: "Bem", icon: Smile, color: "text-mood-4", background: "bg-mood-4/15", pixel: "bg-mood-4" },
  { value: 3, label: "Neutro", icon: Meh, color: "text-mood-3", background: "bg-mood-3/15", pixel: "bg-mood-3" },
  { value: 2, label: "Mal", icon: Frown, color: "text-mood-2", background: "bg-mood-2/15", pixel: "bg-mood-2" },
  { value: 1, label: "Péssimo", icon: Frown, color: "text-mood-1", background: "bg-mood-1/15", pixel: "bg-mood-1" },
] as const;
export const ACTIVITY_GROUPS: { label: string; items: { id: string; label: string; icon: LucideIcon }[] }[] = [
  { label: "Saúde", items: [{ id: "exercise", label: "Exercitar", icon: Dumbbell }, { id: "walk", label: "Caminhar", icon: Footprints }, { id: "rest", label: "Descansar", icon: Moon }, { id: "healthy-food", label: "Comer bem", icon: Utensils }] },
  { label: "Social", items: [{ id: "friends", label: "Amigos", icon: Users }, { id: "family", label: "Família", icon: Heart }, { id: "partner", label: "Encontro", icon: HeartHandshake }] },
  { label: "Trabalho/Estudos", items: [{ id: "work", label: "Trabalhar", icon: Briefcase }, { id: "study", label: "Estudar", icon: GraduationCap }, { id: "read", label: "Ler", icon: BookOpen }] },
  { label: "Lazer", items: [{ id: "music", label: "Música", icon: Music }, { id: "games", label: "Jogar", icon: Gamepad2 }, { id: "outdoors", label: "Ar livre", icon: Bike }, { id: "coffee", label: "Café", icon: Coffee }] },
  { label: "Hábitos", items: [{ id: "meditate", label: "Meditar", icon: Leaf }, { id: "medication", label: "Medicação", icon: Pill }] },
];
export const ACTIVITIES = ACTIVITY_GROUPS.flatMap((g) => g.items);
export const moodLabel = (value: number) => MOODS.find((m) => m.value === Math.round(value))?.label ?? "Sem humor";
export const moodPixel = (value: number) => MOODS.find((m) => m.value === Math.round(value))?.pixel ?? "bg-pixel-0";

export interface MoodEntry { date: string; mood?: number | null | undefined; activities?: string[] | null | undefined }
export function dailyMood(entries: MoodEntry[], date: string): number | null {
  const values = entries.filter((e) => e.date === date && typeof e.mood === "number").map((e) => e.mood ?? 0);
  return values.length ? values.reduce((a, b) => a + b, 0) / values.length : null;
}
export function activityInsights(entries: MoodEntry[]) {
  const moodEntries = entries.filter((e) => typeof e.mood === "number");
  const average = (rows: MoodEntry[]) => rows.reduce((sum, e) => sum + (e.mood ?? 0), 0) / rows.length;
  return ACTIVITIES.map((a) => {
    const withActivity = moodEntries.filter((e) => e.activities?.includes(a.id));
    const without = moodEntries.filter((e) => !e.activities?.includes(a.id));
    return { ...a, count: entries.filter((e) => e.activities?.includes(a.id)).length,
      samples: withActivity.length, comparison: without.length,
      difference: withActivity.length >= 3 && without.length >= 3 ? average(withActivity) - average(without) : null };
  }).filter((a) => a.count > 0).sort((a, b) => b.count - a.count);
}