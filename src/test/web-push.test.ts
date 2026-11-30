// @vitest-environment node
import { webcrypto } from "node:crypto";
import { afterEach, expect, it, vi } from "vitest";
import { trustedPushEndpoint, pushSubscriptionSchema } from "@/lib/push-validation";
import { webPushKeys } from "@/lib/push-keys.server";
import { deliverPush } from "@/lib/push-send.server";

afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); });
it("somente permite serviços de push conhecidos, nunca endereços internos ou redirecionamentos", () => {
  expect(trustedPushEndpoint("https://fcm.googleapis.com/fcm/send/device")).toBe(true);
  expect(trustedPushEndpoint("https://web.push.apple.com/device")).toBe(true);
  expect(trustedPushEndpoint("https://updates.push.services.mozilla.com/wpush/v2/device")).toBe(true);
  for (const endpoint of ["http://fcm.googleapis.com/device", "https://127.0.0.1/device", "https://fcm.googleapis.com.evil.example/device", "https://fcm.googleapis.com:8443/device", "https://user:pass@fcm.googleapis.com/device"]) expect(trustedPushEndpoint(endpoint)).toBe(false);
});
it("valida as chaves de cada dispositivo", () => {
  expect(pushSubscriptionSchema.safeParse({ endpoint: "https://fcm.googleapis.com/device", keys: { p256dh: "short", auth: "short" } }).success).toBe(false);
});
it("gera assinatura e envio criptografado compatíveis com serviços de push", async () => {
  vi.stubGlobal("crypto", webcrypto);
  vi.stubEnv("WEB_PUSH_KEY_SEED", "synthetic-test-seed-not-a-secret-from-the-project");
  const key = await webPushKeys();
  expect(atob(key.publicKey.replace(/-/g, "+").replace(/_/g, "/")).length).toBe(65);
  const pair = await crypto.subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"]);
  const publicBytes = new Uint8Array(await crypto.subtle.exportKey("raw", pair.publicKey));
  const encode = (b: Uint8Array) => btoa(String.fromCharCode(...b)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  const subscription = { endpoint: "https://fcm.googleapis.com/fcm/send/test", p256dh: encode(publicBytes), auth: encode(crypto.getRandomValues(new Uint8Array(16))) };
  const mockFetch = vi.fn(async (_url: string, options: RequestInit) => {
    expect(options.redirect).toBe("error");
    expect(new Headers(options.headers).get("content-encoding")).toBe("aes128gcm");
    expect(new Headers(options.headers).get("authorization")).toMatch(/^vapid /);
    expect(options.body).toBeInstanceOf(Uint8Array);
    return new Response(null, { status: 201 });
  });
  vi.stubGlobal("fetch", mockFetch);
  expect(await deliverPush(subscription, { title: "Hábito privado", body: "Hora de meditar", tag: "routine-test", url: "/" })).toBe(201);
  expect(mockFetch).toHaveBeenCalledOnce();
});