import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { BellRing, BellOff, Send } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useStore } from "@/lib/store";
import { getWebPushPublicKey, savePushSubscription, sendTestPush } from "@/lib/push.functions";
import { currentPushSubscription, disconnectDevicePush, publicKeyBytes, PUSH_WORKER } from "@/lib/push-client";

export function PushSettings() {
  const { setData, flush } = useStore();
  const getKey = useServerFn(getWebPushPublicKey);
  const save = useServerFn(savePushSubscription);
  const test = useServerFn(sendTestPush);
  const [supported, setSupported] = useState(false);
  const [enabled, setEnabled] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    setSupported("serviceWorker" in navigator && "PushManager" in window && "Notification" in window);
    void currentPushSubscription().then((s) => setEnabled(!!s)).catch(() => {});
  }, []);
  const enable = async () => {
    setBusy(true); setError("");
    try {
      const permission = await Notification.requestPermission();
      if (permission !== "granted") throw new Error("Permita notificações nas configurações deste dispositivo.");
      const { publicKey } = await getKey();
      await navigator.serviceWorker.register(PUSH_WORKER, { scope: "/" });
      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.getSubscription() ?? await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: publicKeyBytes(publicKey) });
      await save({ data: subscription.toJSON() });
      setData((d) => ({ ...d, prefs: { ...d.prefs, notifications: true } }));
      await flush(); setEnabled(true);
      toast.success("Avisos com o aplicativo fechado ativados neste dispositivo");
    } catch { const message = "Não foi possível ativar. Use uma janela normal, permita notificações e confira sua conexão. No iPhone, abra o aplicativo instalado."; setError(message); toast.error(message); }
    finally { setBusy(false); }
  };
  return <section className="space-y-3 border-y py-4" aria-labelledby="push-title">
    <h3 id="push-title" className="font-semibold">Avisos com o aplicativo fechado</h3>
    <p className="text-sm text-muted-foreground">{enabled ? "Este dispositivo está autorizado a receber os avisos dos hábitos." : "Autorize este dispositivo para receber os avisos dos hábitos nos horários programados."} No iPhone, abra o IAgenda instalado na tela inicial. Os avisos dependem de internet e das permissões do aparelho.</p>
    <div className="flex flex-wrap gap-2">
      {enabled ? <>
        <Button type="button" variant="outline" disabled={busy} onClick={async () => {
          setBusy(true);
          try { const subscription = await currentPushSubscription(); if (!subscription) throw new Error("Reative os avisos neste dispositivo."); await test({ data: { endpoint: subscription.endpoint } }); toast.success("Aviso de teste enviado"); }
          catch (error) { toast.error(error instanceof Error ? error.message : "Não foi possível enviar o teste."); }
          finally { setBusy(false); }
        }}><Send className="size-4" />Enviar aviso de teste</Button>
        <Button type="button" variant="ghost" disabled={busy} onClick={async () => { setBusy(true); try { await disconnectDevicePush(); setEnabled(false); toast.success("Avisos desativados neste dispositivo"); } catch { toast.error("Não foi possível desativar os avisos."); } finally { setBusy(false); } }}><BellOff className="size-4" />Desativar neste dispositivo</Button>
      </> : <Button type="button" variant="outline" disabled={busy || !supported} onClick={() => void enable()}><BellRing className="size-4" />{busy ? "Ativando…" : "Ativar neste dispositivo"}</Button>}
    </div>
    {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    {!supported && <p className="text-xs text-muted-foreground">Este navegador não disponibiliza avisos em segundo plano. Use um navegador compatível ou o aplicativo instalado.</p>}
  </section>;
}