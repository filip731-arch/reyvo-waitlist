import { NextResponse } from "next/server";
import { z } from "zod";
import { getServiceSupabaseClient } from "@/lib/supabase";
import { sendWelcomeEmail } from "@/lib/email";

const bodySchema = z.object({
  email: z.string().email(),
});

export async function POST(request: Request) {
  try {
    const json = await request.json();
    const parsed = bodySchema.safeParse(json);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid email address." },
        { status: 400 },
      );
    }

    const { email } = parsed.data;

    const supabase = getServiceSupabaseClient();

    const { error } = await supabase
      .from("waitlist")
      .insert({ email })
      .select("id")
      .single();

    if (error) {
      // Unique constraint violation (email already exists)
      if ((error as { code?: string }).code === "23505") {
        return NextResponse.json(
          { message: "You're already on the waitlist." },
          { status: 200 },
        );
      }

      console.error("Supabase insert error", error);
      return NextResponse.json(
        { error: "Could not save email. Please try again." },
        { status: 500 },
      );
    }

    try {
      await sendWelcomeEmail(email);
    } catch (emailError) {
      console.error("Resend error", emailError);
      // Still consider the subscription successful even if email fails.
      return NextResponse.json(
        {
          message:
            "You're on the waitlist, but we couldn't send a welcome email.",
        },
        { status: 200 },
      );
    }

    return NextResponse.json(
      { message: "You're on the waitlist." },
      { status: 200 },
    );
  } catch (error) {
    console.error("Unexpected error", error);
    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 },
    );
  }
}

