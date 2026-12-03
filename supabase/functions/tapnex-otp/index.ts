import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.89.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json",
};

const json = (body: Record<string, unknown>, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: corsHeaders });

const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
const serviceKey =
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ??
  (Deno.env.get("SUPABASE_SECRET_KEYS")
    ? JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS")!)["default"]
    : undefined);

if (!supabaseUrl || !serviceKey) {
  throw new Error("Supabase server credentials are not configured.");
}

const admin = createClient(supabaseUrl, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

type Channel = "email" | "sms" | "whatsapp";
type Purpose = "signup" | "phone_verification";

function normalizeDestination(channel: Channel, value: unknown): string {
  const raw = String(value ?? "").trim();
  if (channel === "email") {
    const email = raw.toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
      throw new Error("Enter a valid email address.");
    }
    return email;
  }
  if (!/^\+[1-9]\d{7,14}$/.test(raw)) {
    throw new Error("Enter a valid international phone number.");
  }
  return raw;
}

function makeCode(): string {
  const random = new Uint32Array(1);
  crypto.getRandomValues(random);
  return String(random[0] % 1_000_000).padStart(6, "0");
}

function constantTimeEqual(a: string, b: string) {
  if (a.length !== b.length) return false;
  let difference = 0;
  for (let i = 0; i < a.length; i++) difference |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return difference === 0;
}

async function codeHash(id: string, destination: string, channel: Channel, purpose: Purpose, code: string) {
  const pepper = Deno.env.get("OTP_HMAC_SECRET");
  if (!pepper || pepper.length < 32) {
    throw new Error("OTP_HMAC_SECRET is not configured with at least 32 characters.");
  }
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(pepper),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const payload = [id, destination, channel, purpose, code].join("|");
  const signature = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(payload));
  return Array.from(new Uint8Array(signature), (b) => b.toString(16).padStart(2, "0")).join("");
}

async function sendEmail(to: string, code: string) {
  const apiKey = Deno.env.get("RESEND_API_KEY");
  const from = Deno.env.get("OTP_EMAIL_FROM");
  if (!apiKey || !from) throw new Error("Email delivery is not configured.");
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from,
      to: [to],
      subject: "Your TAPNEX verification code",
      text: `Your TAPNEX verification code is ${code}. It expires in 5 minutes. Do not share it with anyone.`,
      html: `<div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;padding:28px;color:#171b2c"><h1 style="letter-spacing:2px">TAPNEX</h1><p>Your verification code is:</p><div style="font-size:32px;font-weight:800;letter-spacing:8px;padding:18px 0">${code}</div><p>This code expires in 5 minutes. Never share it with anyone.</p></div>`,
    }),
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error("Email provider rejected the message.");
  return { provider: "resend", messageId: result.id ?? null };
}

async function sendTwilio(to: string, code: string, channel: "sms" | "whatsapp") {
  const sid = Deno.env.get("TWILIO_ACCOUNT_SID");
  const token = Deno.env.get("TWILIO_AUTH_TOKEN");
  if (!sid || !token) throw new Error("Twilio delivery is not configured.");
  const form = new URLSearchParams();
  form.set("To", channel === "whatsapp" ? `whatsapp:${to}` : to);
  if (channel === "sms") {
    const serviceSid = Deno.env.get("TWILIO_MESSAGING_SERVICE_SID");
    const from = Deno.env.get("TWILIO_FROM_NUMBER");
    if (serviceSid) form.set("MessagingServiceSid", serviceSid);
    else if (from) form.set("From", from);
    else throw new Error("Twilio SMS has no configured sender or Messaging Service.");
    form.set("Body", `Your TAPNEX verification code is ${code}. It expires in 5 minutes. Do not share it.`);
  } else {
    const from = Deno.env.get("TWILIO_WHATSAPP_FROM");
    const contentSid = Deno.env.get("TWILIO_WHATSAPP_CONTENT_SID");
    if (!from || !contentSid) throw new Error("WhatsApp requires an approved Twilio sender and approved authentication template.");
    form.set("From", from.startsWith("whatsapp:") ? from : `whatsapp:${from}`);
    form.set("ContentSid", contentSid);
    form.set("ContentVariables", JSON.stringify({ "1": code }));
  }
  const response = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${btoa(`${sid}:${token}`)}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: form,
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error("Twilio rejected the message. Check sender configuration and destination support.");
  return { provider: "twilio", messageId: result.sid ?? null };
}

async function deliver(channel: Channel, destination: string, code: string) {
  if (channel === "email") return await sendEmail(destination, code);
  return await sendTwilio(destination, code, channel);
}

async function authenticatedUser(req: Request) {
  const auth = req.headers.get("Authorization") ?? "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7) : "";
  if (!token) return null;
  const { data, error } = await admin.auth.getUser(token);
  if (error || !data.user) return null;
  return data.user;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed." }, 405);

  try {
    const body = await req.json();
    const action = String(body.action ?? "");
    const channel = String(body.channel ?? "") as Channel;
    const purpose = String(body.purpose ?? "") as Purpose;
    if (!["email", "sms", "whatsapp"].includes(channel)) return json({ error: "Unsupported delivery channel." }, 400);
    if (!["signup", "phone_verification"].includes(purpose)) return json({ error: "Unsupported verification purpose." }, 400);
    if ((purpose === "signup" && channel !== "email") || (purpose === "phone_verification" && channel === "email")) {
      return json({ error: "That channel cannot be used for this verification step." }, 400);
    }

    const destination = normalizeDestination(channel, body.destination);
    const user = purpose === "phone_verification" ? await authenticatedUser(req) : null;
    if (purpose === "phone_verification" && !user) return json({ error: "Sign in before verifying a phone number." }, 401);
    if (purpose === "signup" && req.headers.has("Authorization")) {
      // Signup OTPs are intentionally issued before a user session exists.
    }

    if (action === "send") {
      const hourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString();
      const requestIp = req.headers.get("cf-connecting-ip");
      if (requestIp) {
        const { count: ipCount } = await admin.from("tapnex_otp_challenges")
          .select("id", { count: "exact", head: true })
          .eq("request_ip", requestIp)
          .gte("created_at", hourAgo);
        if ((ipCount ?? 0) >= 20) return json({ error: "Too many verification requests from this network. Try again later." }, 429);
      }
      const { data: recent } = await admin.from("tapnex_otp_challenges")
        .select("created_at")
        .eq("destination", destination)
        .eq("channel", channel)
        .eq("purpose", purpose)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();
      if (recent?.created_at) {
        const elapsed = Date.now() - new Date(recent.created_at).getTime();
        if (elapsed < 60_000) return json({ error: "Please wait before requesting another code.", retry_after: Math.ceil((60_000 - elapsed) / 1000) }, 429);
      }
      const { count } = await admin.from("tapnex_otp_challenges")
        .select("id", { count: "exact", head: true })
        .eq("destination", destination)
        .eq("channel", channel)
        .eq("purpose", purpose)
        .gte("created_at", hourAgo);
      if ((count ?? 0) >= 5) return json({ error: "Too many code requests. Try again later." }, 429);

      const now = new Date().toISOString();
      await admin.from("tapnex_otp_challenges")
        .update({ consumed_at: now })
        .eq("destination", destination)
        .eq("channel", channel)
        .eq("purpose", purpose)
        .is("consumed_at", null);

      const id = crypto.randomUUID();
      const code = makeCode();
      const hash = await codeHash(id, destination, channel, purpose, code);
      const expiresAt = new Date(Date.now() + 5 * 60 * 1000).toISOString();
      const { error: insertError } = await admin.from("tapnex_otp_challenges").insert({
        id, destination, channel, purpose, user_id: user?.id ?? null,
        code_hash: hash, expires_at: expiresAt, request_ip: requestIp,
      });
      if (insertError) throw new Error("Unable to create a verification challenge.");
      try {
        const delivery = await deliver(channel, destination, code);
        await admin.from("tapnex_otp_challenges").update({
          delivery_provider: delivery.provider,
          delivery_message_id: delivery.messageId,
        }).eq("id", id);
        return json({ ok: true, expires_in: 300, resend_after: 60 });
      } catch (deliveryError) {
        await admin.from("tapnex_otp_challenges").update({ consumed_at: new Date().toISOString() }).eq("id", id);
        throw deliveryError;
      }
    }

    if (action === "verify") {
      const code = String(body.code ?? "").trim();
      if (!/^\d{6}$/.test(code)) return json({ error: "Enter the six-digit code." }, 400);
      const query = admin.from("tapnex_otp_challenges").select("id,code_hash,expires_at,attempt_count,user_id")
        .eq("destination", destination).eq("channel", channel).eq("purpose", purpose)
        .is("consumed_at", null).gt("expires_at", new Date().toISOString())
        .lt("attempt_count", 5).order("created_at", { ascending: false }).limit(1);
      const { data: challenge, error: lookupError } = await query.maybeSingle();
      if (lookupError || !challenge) return json({ error: "That code is invalid or has expired. Request a new one." }, 400);
      if (purpose === "phone_verification" && (challenge.user_id !== user!.id)) return json({ error: "This code belongs to a different account." }, 403);

      const candidate = await codeHash(challenge.id, destination, channel, purpose, code);
      if (!constantTimeEqual(candidate, challenge.code_hash)) {
        const { data: nextAttempts, error: attemptError } = await admin.rpc("tapnex_increment_otp_attempt", {
          p_challenge_id: challenge.id,
        });
        if (attemptError) return json({ error: "Unable to record the verification attempt." }, 500);
        return json({ error: (nextAttempts ?? 5) >= 5 ? "Too many incorrect codes. Request a new one." : "That code is incorrect." }, 400);
      }

      const { data: consumed, error: consumeError } = await admin.from("tapnex_otp_challenges")
        .update({ consumed_at: new Date().toISOString() })
        .eq("id", challenge.id).eq("code_hash", candidate).is("consumed_at", null)
        .gt("expires_at", new Date().toISOString()).lt("attempt_count", 5)
        .select("id").maybeSingle();
      if (consumeError || !consumed) return json({ error: "That code has already been used or has expired." }, 400);

      if (purpose === "signup") {
        const email = destination;
        const password = String(body.password ?? "");
        const fullName = String(body.full_name ?? "").trim();
        if (password.length < 8 || password.length > 128 || !fullName) {
          return json({ error: "Enter your full name and a password of at least 8 characters." }, 400);
        }
        const phoneNumber = body.phone_number ? String(body.phone_number) : null;
        const phoneCountry = body.phone_country ? String(body.phone_country) : null;
        const userMetadata = { full_name: fullName, phone_number: phoneNumber, phone_country: phoneCountry };
        const { data, error } = await admin.auth.admin.createUser({
          email,
          password,
          email_confirm: true,
          user_metadata: userMetadata,
        });
        if (data.user && !error) {
          return json({ ok: true, user_id: data.user.id, email: data.user.email });
        }

        // A prior failed Supabase signup may have left an unconfirmed auth user.
        // The newly verified TAPNEX email challenge proves control of that address.
        const { data: listed, error: listError } = await admin.auth.admin.listUsers({ page: 1, perPage: 1000 });
        const existing = !listError ? listed.users.find((candidate) => candidate.email?.toLowerCase() === email) : null;
        if (existing && !existing.email_confirmed_at) {
          const { data: updated, error: updateError } = await admin.auth.admin.updateUserById(existing.id, {
            password,
            email_confirm: true,
            user_metadata: { ...existing.user_metadata, full_name: fullName, ...(phoneNumber ? { phone_number: phoneNumber } : {}), ...(phoneCountry ? { phone_country: phoneCountry } : {}) },
          });
          if (!updateError && updated.user) {
            return json({ ok: true, user_id: updated.user.id, email: updated.user.email, recovered_pending_signup: true });
          }
        }
        return json({ error: "Unable to create this account. The email may already be registered." }, 409);
      }

      const { error: updateError } = await admin.auth.admin.updateUserById(user!.id, {
        phone: destination,
        phone_confirm: true,
        user_metadata: { ...user!.user_metadata, phone_number: destination, phone_country: String(body.phone_country ?? user!.user_metadata.phone_country ?? "NG") },
      });
      if (updateError) return json({ error: "The code was verified, but the phone number could not be saved. Contact support." }, 500);
      await admin.from("profiles").update({
        phone_e164: destination,
        country_code: String(body.phone_country ?? "NG"),
      }).eq("id", user!.id);
      return json({ ok: true });
    }

    return json({ error: "Unsupported action." }, 400);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unexpected verification error.";
    return json({ error: message }, 500);
  }
});
