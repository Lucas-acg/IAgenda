import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useStore, type Prefs } from "@/lib/store";

export function AccessibilitySettings() {
  const { data, setData } = useStore();
  const set = (patch: Partial<Prefs>) => setData((d) => ({ ...d, prefs: { ...d.prefs, ...patch } }));
  const options = [
    { key: "largeText", label: "Texto ampliado", checked: data.prefs.largeText, change: (v: boolean) => set({ largeText: v }) },
    { key: "animations", label: "Reduzir animações", checked: !data.prefs.animations, change: (v: boolean) => set({ animations: !v }) },
    { key: "highContrast", label: "Modo alto contraste", checked: data.prefs.highContrast, change: (v: boolean) => set({ highContrast: v }) },
    { key: "readableText", label: "Legibilidade ampliada", checked: data.prefs.readableText, change: (v: boolean) => set({ readableText: v }) },
    { key: "strongFocus", label: "Indicadores visuais de foco", checked: data.prefs.strongFocus, change: (v: boolean) => set({ strongFocus: v }) },
  ];
  return <div className="divide-y border-y">{options.map((o) => <div key={o.key} className="flex min-h-16 items-center justify-between gap-4 py-4"><Label htmlFor={`a11y-${o.key}`} className="leading-relaxed">{o.label}</Label><Switch id={`a11y-${o.key}`} className="shrink-0" checked={o.checked} onCheckedChange={o.change} /></div>)}</div>;
}