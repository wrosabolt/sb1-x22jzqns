import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.57.4";
import { hashSync } from "npm:bcryptjs@2.4.3";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface SystemeWebhookPayload {
  event?: string;
  order_id?: string;
  customer_email?: string;
  customer_id?: string;
  product_id?: string;
  product_name?: string;
  amount?: number;
  currency?: string;
  [key: string]: unknown;
}

function generateTemporaryPassword(length: number = 12): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789!@#$%';
  let password = '';
  const array = new Uint8Array(length);
  crypto.getRandomValues(array);
  for (let i = 0; i < length; i++) {
    password += chars[array[i] % chars.length];
  }
  return password;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
  const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const supabase = createClient(supabaseUrl, supabaseServiceKey);

  let payload: SystemeWebhookPayload | null = null;

  try {
    payload = await req.json();

    const { error: logError } = await supabase
      .from("webhook_logs")
      .insert({
        event_type: payload.event || "unknown",
        payload: payload,
        processed: false,
      });

    if (logError) {
      console.error("Error logging webhook:", logError);
    }

    if (!payload.event) {
      throw new Error("Missing event type in webhook payload");
    }

    if (!payload.customer_email) {
      throw new Error("Missing customer_email in webhook payload");
    }

    const normalizedEmail = payload.customer_email.toLowerCase().trim();

    if (payload.event === "order.created" || payload.event === "payment.succeeded") {
      console.log(`Processing purchase event: ${payload.event} for ${normalizedEmail}`);

      const { data: existingLicense } = await supabase
        .from("user_licenses")
        .select("*")
        .eq("email", normalizedEmail)
        .maybeSingle();

      let tempPassword = null;
      let passwordHash = null;

      if (!existingLicense || !existingLicense.password_hash) {
        tempPassword = generateTemporaryPassword();
        passwordHash = hashSync(tempPassword, 10);
        console.log(`Generated temporary password for ${normalizedEmail}: ${tempPassword}`);
      }

      const { error: licenseError } = await supabase
        .from("user_licenses")
        .upsert(
          {
            email: normalizedEmail,
            customer_id: payload.customer_id || null,
            order_id: payload.order_id || `webhook-${Date.now()}`,
            product_id: payload.product_id || "mini-course-magic",
            product_name: payload.product_name || "Mini Course Magic",
            status: "active",
            ...(passwordHash && { password_hash: passwordHash }),
            ...(passwordHash && { password_set_at: new Date().toISOString() }),
            ...(tempPassword && { temp_password: tempPassword }),
            ...(tempPassword && { must_change_password: true }),
            purchase_date: new Date().toISOString(),
            webhook_data: payload,
            updated_at: new Date().toISOString(),
          },
          {
            onConflict: "email",
            ignoreDuplicates: false,
          }
        );

      if (licenseError) {
        if (licenseError.code === "23505") {
          console.log("Webhook already processed (duplicate order_id)");

          await supabase
            .from("webhook_logs")
            .update({
              processed: true,
              processed_at: new Date().toISOString(),
              error_message: "Duplicate order_id, skipped"
            })
            .eq("event_type", payload.event)
            .eq("payload", payload);

          return new Response(
            JSON.stringify({ message: "Webhook already processed" }),
            {
              status: 200,
              headers: { ...corsHeaders, "Content-Type": "application/json" },
            }
          );
        }

        throw licenseError;
      }

      await supabase
        .from("app_users")
        .upsert(
          {
            id: payload.customer_id,
            email: normalizedEmail,
            has_active_license: true,
            last_license_check: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          },
          {
            onConflict: "email",
            ignoreDuplicates: false,
          }
        );

      console.log(`Successfully granted access to ${normalizedEmail}`);

      if (tempPassword) {
        console.log(`IMPORTANT: Send this password to ${normalizedEmail}: ${tempPassword}`);
      }
    }

    if (payload.event === "subscription.cancelled" || payload.event === "subscription.expired") {
      console.log(`Processing cancellation event: ${payload.event} for ${normalizedEmail}`);

      const { error: updateError } = await supabase
        .from("user_licenses")
        .update({
          status: "cancelled",
          updated_at: new Date().toISOString()
        })
        .eq("email", normalizedEmail);

      if (updateError) {
        throw updateError;
      }

      await supabase
        .from("app_users")
        .update({
          has_active_license: false,
          last_license_check: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .eq("email", normalizedEmail);

      console.log(`Successfully revoked access for ${normalizedEmail}`);
    }

    await supabase
      .from("webhook_logs")
      .update({
        processed: true,
        processed_at: new Date().toISOString()
      })
      .eq("event_type", payload.event)
      .eq("payload", payload);

    return new Response(
      JSON.stringify({
        message: "Webhook processed successfully",
        event: payload.event,
        email: normalizedEmail
      }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    console.error("Error processing webhook:", error);

    try {
      await supabase
        .from("webhook_logs")
        .update({
          processed: false,
          error_message: error instanceof Error ? error.message : String(error),
        })
        .eq("event_type", payload?.event || "unknown")
        .eq("payload", payload || {});
    } catch (logError) {
      console.error("Error updating webhook log:", logError);
    }

    return new Response(
      JSON.stringify({
        error: error instanceof Error ? error.message : "Unknown error",
        event: payload?.event,
      }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
