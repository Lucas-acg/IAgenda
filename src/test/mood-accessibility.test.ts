import { describe, expect, it } from "vitest";
import { normalizeAppearance } from "@/lib/appearance";
import { entrySchema, validateBackup } from "@/lib/backup";
import { activityInsights, dailyMood } from "@/lib/mood";
import { personalizedManifest } from "@/lib/pwa-brand";
import { defaultData } from "@/lib/store";

describe("Humor e atividades preservados", () => {
  const entry = { id: "m1", type: "outro", date: "2026-12-01", time: "10:00", note: "" };
  it("aceita somente cinco níveis de humor de 1 a 5", () => {
    for (const mood of [1, 2, 3, 4, 5]) expect(entrySchema.safeParse({ ...entry, mood }).success).toBe(true);
    for (const mood of [0, 6, 2.5]) expect(entrySchema.safeParse({ ...entry, mood }).success).toBe(false);
  });
  it("preserva registros antigos sem inferir um humor", () => {
    const restored = validateBackup({ ...defaultData(), entries: [entry] });
    expect(restored.entries[0]?.mood).toBeUndefined();
    expect(restored.entries[0]?.activities).toEqual([]);
    expect(restored.entries[0]?.date).toBe("2026-12-01");
  });
  it("mantém humor e atividades no backup e elimina duplicidade de seleção", () => {
    const restored = validateBackup({ ...defaultData(), entries: [{ ...entry, mood: 5, activities: ["walk", "read", "walk"] }] });
    expect(restored.entries[0]?.mood).toBe(5);
    expect(restored.entries[0]?.activities).toEqual(["walk", "read"]);
  });
  it("calcula a média diária somente dos humores registrados", () => {
    expect(dailyMood([{ date: entry.date, mood: 5 }, { date: entry.date, mood: 1 }, { date: entry.date }, { date: "2026-11-30", mood: 2 }], entry.date)).toBe(3);
    expect(dailyMood([], entry.date)).toBeNull();
  });
  it("calcula a diferença entre grupos sem confundir frequência com humor", () => {
    const rows = [...Array.from({ length: 3 }, () => ({ date: entry.date, mood: 5, activities: ["walk"] })), ...Array.from({ length: 3 }, () => ({ date: entry.date, mood: 1, activities: [] })), { date: entry.date, activities: ["walk"] }];
    expect(activityInsights(rows).find((a) => a.id === "walk")).toMatchObject({ count: 4, samples: 3, comparison: 3, difference: 4 });
  });
  it("não mostra associação sem três amostras em cada grupo", () => {
    const rows = [{ date: entry.date, mood: 5, activities: ["walk"] }, ...Array.from({ length: 3 }, () => ({ date: entry.date, mood: 1, activities: [] }))];
    expect(activityInsights(rows)[0]?.difference).toBeNull();
  });
});

describe("Acessibilidade e recursos personalizados", () => {
  it("preserva as opções antigas ao acrescentar acessibilidade", () => {
    expect(normalizeAppearance({ largeText: true, animations: false })).toMatchObject({ largeText: true, animations: false, highContrast: false, readableText: false, strongFocus: false });
  });
  it("preserva as três novas preferências na restauração", () => {
    const restored = validateBackup({ ...defaultData(), prefs: { ...defaultData().prefs, highContrast: true, readableText: true, strongFocus: true } });
    expect(restored.prefs).toMatchObject({ highContrast: true, readableText: true, strongFocus: true });
  });
  it("mantém identidade e endereço estáveis ao alterar a cor", () => {
    const first = personalizedManifest("https://ia-genda.lovable.app", "#007d6b", [{ size: 192, src: "data:image/png;base64,a" }, { size: 512, src: "data:image/png;base64,b" }]);
    const next = personalizedManifest("https://ia-genda.lovable.app", "#b64466", []);
    expect(first.id).toBe("https://ia-genda.lovable.app/");
    expect(next.id).toBe(first.id);
    expect(next.start_url).toBe(first.start_url);
    expect(next.scope).toBe(first.scope);
    expect(next.theme_color).toBe("#b64466");
    expect(first.icons.map((i) => i.sizes)).toEqual(["192x192", "512x512"]);
  });
});