import nodemailer from "nodemailer";

export function mailConfigured() {
  return Boolean(process.env.SMTP_HOST && process.env.SMTP_PORT && process.env.CONTACT_TO_EMAIL);
}

/**
 * Sends the contact form notification. Optional: when SMTP is not configured
 * the message still lands in the admin inbox.
 */
export async function sendContactNotification(input: {
  name: string;
  email: string;
  courseTitle?: string | null;
  message: string;
}) {
  if (!mailConfigured()) return false;

  const transport = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT ?? 587),
    secure: process.env.SMTP_SECURE === "true",
    auth: process.env.SMTP_USER
      ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS ?? "" }
      : undefined,
  });

  const lines = [
    `From: ${input.name} <${input.email}>`,
    input.courseTitle ? `Course: ${input.courseTitle}` : "Course: (not specified)",
    "",
    input.message,
  ];

  await transport.sendMail({
    from: process.env.SMTP_FROM ?? process.env.SMTP_USER ?? "no-reply@localhost",
    to: process.env.CONTACT_TO_EMAIL,
    replyTo: input.email,
    subject: `New message from ${input.name}`,
    text: lines.join("\n"),
  });

  return true;
}
