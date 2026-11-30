import { createFileRoute } from "@tanstack/react-router";
import { authenticateCronRequest } from "@/integrations/supabase/cron-auth";

export const Route = createFileRoute("/api/public/jobs/habit-notifications")({
  server: { handlers: { POST: async ({ request }) => {
    const denied = await authenticateCronRequest(request);
    if (denied) return denied;
    const { backgroundContext } = await import("@/lib/whatsapp/background.server");
    const { sendDueHabitPushes } = await import("@/lib/push-send.server");
    const context = backgroundContext.getStore();
    if (context) {
      context.waitUntil(sendDueHabitPushes().catch(() => { console.error("IAgenda: falha no envio dos avisos dos hábitos."); }));
      return Response.json({ accepted: true });
    }
    return Response.json(await sendDueHabitPushes());
  } } },
});