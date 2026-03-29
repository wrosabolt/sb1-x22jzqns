import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.57.4";

async function hashPassword(password: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(password);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

async function verifyPassword(password: string, hash: string): Promise<boolean> {
  const passwordHash = await hashPassword(password);
  return passwordHash === hash;
}

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface VerifyAccessRequest {
  email: string;
  password: string;
}

interface Contact {
  id: string;
  email: string;
  [key: string]: unknown;
}

interface Enrollment {
  id: string;
  contact: {
    id: string;
    email: string;
    [key: string]: unknown;
  };
  course: {
    id: string;
    name: string;
    [key: string]: unknown;
  };
  [key: string]: unknown;
}

interface Course {
  id: string;
  name: string;
  [key: string]: unknown;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  const startTime = Date.now();
  let contactId: string | null = null;
  let hasSystemeContact = false;
  let hasCourseEnrollment = false;
  let hasAccess = false;
  let errorMessage: string | null = null;

  try {
    const systemeApiKey = "b27fik4bz63ezok2e5aiow4te2ui9c1mipeq3d26i2l3ijb3wukit0weefxzeyfy";
    const courseName = "Mini Course Magic";
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    console.log("Using API key:", systemeApiKey ? `${systemeApiKey.substring(0, 10)}...` : "none");

    const { email, password }: VerifyAccessRequest = await req.json();

    if (!email || !password) {
      return new Response(
        JSON.stringify({ error: "Email and password are required", hasAccess: false }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const normalizedEmail = email.toLowerCase().trim();
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const { data: existingLicense } = await supabase
      .from("user_licenses")
      .select("*")
      .eq("email", normalizedEmail)
      .eq("status", "active")
      .maybeSingle();

    if (existingLicense && existingLicense.password_hash) {
      const passwordMatch = await verifyPassword(password, existingLicense.password_hash);

      if (!passwordMatch) {
        errorMessage = "Invalid email or password";

        await supabase.from("login_attempts").insert({
          email: normalizedEmail,
          success: false,
          has_systeme_contact: true,
          has_course_enrollment: true,
          error_message: "Invalid password",
        });

        return new Response(
          JSON.stringify({
            hasAccess: false,
            message: errorMessage,
          }),
          {
            status: 200,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          }
        );
      }

      const licenseAge = Date.now() - new Date(existingLicense.updated_at || existingLicense.created_at).getTime();
      const oneDayMs = 24 * 60 * 60 * 1000;

      if (licenseAge < oneDayMs) {
        console.log(`Using cached license for ${normalizedEmail}, age: ${Math.round(licenseAge / 1000 / 60)} minutes`);

        await supabase.from("login_attempts").insert({
          email: normalizedEmail,
          success: true,
          has_systeme_contact: true,
          has_course_enrollment: true,
          error_message: "Password authenticated, cached license validated",
        });

        return new Response(
          JSON.stringify({
            hasAccess: true,
            contactId: existingLicense.customer_id,
            message: "Access verified",
            source: "cache",
            mustChangePassword: existingLicense.must_change_password || false,
          }),
          {
            status: 200,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          }
        );
      }
    }

    const systemeHeaders = {
      "X-API-Key": systemeApiKey,
      "Content-Type": "application/json",
    };

    const contactsResponse = await fetch(
      `https://api.systeme.io/api/contacts?email=${encodeURIComponent(normalizedEmail)}`,
      {
        headers: systemeHeaders,
      }
    );

    if (!contactsResponse.ok) {
      errorMessage = `Systeme.io API error: ${contactsResponse.status}`;
      throw new Error(errorMessage);
    }

    const contactsData = await contactsResponse.json();
    const contacts: Contact[] = contactsData.items || [];

    const matchingContact = contacts.length > 0 ? contacts[0] : null;

    if (!matchingContact) {
      hasSystemeContact = false;
      errorMessage = "This email is not registered in our system. Please check your email or purchase the course to get access.";

      await supabase.from("login_attempts").insert({
        email: normalizedEmail,
        success: false,
        has_systeme_contact: false,
        has_course_enrollment: false,
        error_message: "No contact found",
      });

      return new Response(
        JSON.stringify({
          hasAccess: false,
          message: errorMessage,
        }),
        {
          status: 200,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    hasSystemeContact = true;
    contactId = matchingContact.id;

    const coursesResponse = await fetch(
      "https://api.systeme.io/api/school/courses",
      {
        headers: systemeHeaders,
      }
    );

    if (coursesResponse.ok) {
      const coursesData = await coursesResponse.json();
      const courses: Course[] = coursesData.items || [];
      const targetCourse = courses.find(
        (c: Course) => c.name === courseName
      );

      if (targetCourse) {
        const enrollmentsResponse = await fetch(
          "https://api.systeme.io/api/school/enrollments",
          {
            headers: systemeHeaders,
          }
        );

        if (enrollmentsResponse.ok) {
          const enrollmentsData = await enrollmentsResponse.json();
          const enrollments: Enrollment[] = enrollmentsData.items || [];

          hasCourseEnrollment = enrollments.some(
            (e: Enrollment) =>
              String(e.contact.id) === String(contactId) && String(e.course.id) === String(targetCourse.id)
          );
          hasAccess = hasCourseEnrollment;
        }
      }
    }

    if (!hasAccess) {
      errorMessage = "You are not enrolled in Mini Course Magic. Please purchase the course to get access.";

      await supabase.from("login_attempts").insert({
        email: normalizedEmail,
        success: false,
        has_systeme_contact: hasSystemeContact,
        has_course_enrollment: false,
        error_message: "No enrollment found",
      });

      return new Response(
        JSON.stringify({
          hasAccess: false,
          message: errorMessage,
        }),
        {
          status: 200,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    if (existingLicense && existingLicense.password_hash) {
      const passwordMatch = await verifyPassword(password, existingLicense.password_hash);

      if (!passwordMatch) {
        errorMessage = "Invalid email or password";

        await supabase.from("login_attempts").insert({
          email: normalizedEmail,
          success: false,
          has_systeme_contact: hasSystemeContact,
          has_course_enrollment: hasCourseEnrollment,
          error_message: "Invalid password",
        });

        return new Response(
          JSON.stringify({
            hasAccess: false,
            message: errorMessage,
          }),
          {
            status: 200,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          }
        );
      }
    } else {
      const passwordHash = await hashPassword(password);

      const { error: licenseError } = await supabase
        .from("user_licenses")
        .upsert(
          {
            email: normalizedEmail,
            customer_id: contactId,
            order_id: `systeme-${contactId}`,
            product_id: "mini-course-magic",
            product_name: courseName || "Mini Course Magic",
            status: "active",
            password_hash: passwordHash,
            password_set_at: new Date().toISOString(),
            purchase_date: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          },
          {
            onConflict: "order_id",
            ignoreDuplicates: false,
          }
        );

      if (licenseError) {
        console.error("Error saving license:", licenseError);
      } else {
        console.log(`Created/updated license for ${normalizedEmail}`);
      }
    }

    await supabase.from("login_attempts").insert({
      email: normalizedEmail,
      success: true,
      has_systeme_contact: hasSystemeContact,
      has_course_enrollment: hasCourseEnrollment,
      error_message: "Login successful",
    });

    const responseTime = Date.now() - startTime;
    console.log(`Verification completed in ${responseTime}ms for ${normalizedEmail}: ${hasAccess ? 'GRANTED' : 'DENIED'}`);

    return new Response(
      JSON.stringify({
        hasAccess: true,
        contactId,
        message: "Access verified",
        source: "api",
        mustChangePassword: false,
      }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    console.error("Error verifying access:", error);

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    try {
      const body = await req.json();
      await supabase.from("login_attempts").insert({
        email: body.email?.toLowerCase()?.trim() || "unknown",
        success: false,
        has_systeme_contact: hasSystemeContact,
        has_course_enrollment: hasCourseEnrollment,
        error_message: error instanceof Error ? error.message : String(error),
      });
    } catch (logError) {
      console.error("Error logging failed attempt:", logError);
    }

    return new Response(
      JSON.stringify({
        error: error instanceof Error ? error.message : "Unknown error",
        hasAccess: false,
      }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
