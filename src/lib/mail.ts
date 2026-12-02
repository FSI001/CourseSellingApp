import nodemailer from "nodemailer";

export function mailConfigured() {
  return Boolean(process.env.SMTP_HOST && process.env.SMTP_PORT && process.env.CONTACT_TO_EMAIL);
}

type MailPayload = {
  subject: string;
  text: string;
};

async function sendMail({ subject, text }: MailPayload) {
  const transport = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT ?? 587),
    secure: process.env.SMTP_SECURE === "true",
    auth: process.env.SMTP_USER
      ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS ?? "" }
      : undefined,
  });

  await transport.sendMail({
    from: process.env.SMTP_FROM ?? process.env.SMTP_USER ?? "no-reply@localhost",
    to: process.env.CONTACT_TO_EMAIL,
    replyTo: process.env.SMTP_USER ?? undefined,
    subject,
    text,
  });

  return true;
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
  /** Marks a purchase inquiry raised through a signed-in student as an enrollment request. */
  enrollmentRequest?: boolean;
}) {
  if (!mailConfigured()) return false;

  const subject = input.enrollmentRequest
    ? `Enrollment request from ${input.name}`
    : `New message from ${input.name}`;
  const lines = [
    `From: ${input.name} <${input.email}>`,
    input.courseTitle ? `Course: ${input.courseTitle}` : "Course: (not specified)",
    input.enrollmentRequest ? "Type: enrollment request" : "",
    "",
    input.message,
  ].filter((line) => line !== "");

  return sendMail({ subject, text: lines.join("\n") });
}

/**
 * Notifies the admin about a new student account. Optional: same SMTP gate as
 * the contact notification.
 */
export async function sendSignupNotification(input: { name: string; email: string }) {
  if (!mailConfigured()) return false;

  const subject = `New student account: ${input.name}`;
  const text = [
    `New student signed up: ${input.name} <${input.email}>`,
    "",
    "The admin is notified here because SMTP is configured. The student is signed in and can request enrollment from the course page.",
  ].join("\n");

  return sendMail({ subject, text });
}
