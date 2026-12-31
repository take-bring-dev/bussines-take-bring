import nodemailer from "nodemailer";
import { normalizeLocale, type AppLocale } from "@/i18n/config";

type MailResult = { ok: true } | { ok: false; error: string };

type RejectMailInput = {
  to: string;
  name: string;
  reason: string;
  language?: string | null;
};

type ApproveMailInput = {
  to: string;
  name: string;
  language?: string | null;
  homePath?: string;
};

type DriverInviteMailInput = {
  to: string;
  name: string;
  companyName: string;
  password: string;
  language?: string | null;
};

function appOrigin() {
  return (process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3001").replace(
    /\/$/,
    "",
  );
}

function smtpReady() {
  return Boolean(
    process.env.SMTP_HOST?.trim() &&
      process.env.SMTP_USER?.trim() &&
      process.env.SMTP_PASS?.trim(),
  );
}

function rejectCopy(locale: AppLocale, name: string, reason: string, link: string) {
  if (locale === "de") {
    return {
      subject: "Ihre Take & Bring Dokumente brauchen eine Korrektur",
      text: [
        `Hallo ${name},`,
        "",
        "Take & Bring hat Ihre Dokumente abgelehnt.",
        `Grund: ${reason}`,
        "",
        "Melden Sie sich mit derselben E-Mail und demselben Passwort an, korrigieren Sie die Dokumente und senden Sie sie erneut.",
        link,
      ].join("\n"),
    };
  }
  if (locale === "ro") {
    return {
      subject: "Documentele Take & Bring trebuie actualizate",
      text: [
        `Bună ${name},`,
        "",
        "Take & Bring a respins documentele dvs.",
        `Motiv: ${reason}`,
        "",
        "Autentificați-vă cu același email și aceeași parolă, actualizați documentele și trimiteți-le din nou.",
        link,
      ].join("\n"),
    };
  }
  return {
    subject: "Your Take & Bring documents need an update",
    text: [
      `Hello ${name},`,
      "",
      "Take & Bring rejected your documents.",
      `Reason: ${reason}`,
      "",
      "Sign in with the same email and password, update the documents, and send them again.",
      link,
    ].join("\n"),
  };
}

function approveCopy(locale: AppLocale, name: string, link: string) {
  if (locale === "de") {
    return {
      subject: "Ihre Take & Bring Dokumente sind freigegeben",
      text: [
        `Hallo ${name},`,
        "",
        "Take & Bring hat Ihre Dokumente freigegeben. Sie können die App jetzt nutzen.",
        "",
        link,
      ].join("\n"),
    };
  }
  if (locale === "ro") {
    return {
      subject: "Documentele Take & Bring au fost aprobate",
      text: [
        `Bună ${name},`,
        "",
        "Take & Bring a aprobat documentele dvs. Puteți folosi aplicația acum.",
        "",
        link,
      ].join("\n"),
    };
  }
  return {
    subject: "Your Take & Bring documents are approved",
    text: [
      `Hello ${name},`,
      "",
      "Take & Bring approved your documents. You can use the app now.",
      "",
      link,
    ].join("\n"),
  };
}

function driverInviteCopy(
  locale: AppLocale,
  name: string,
  companyName: string,
  email: string,
  password: string,
  link: string,
) {
  if (locale === "de") {
    return {
      subject: "Ihr Take & Bring Fahrer-Login",
      text: [
        `Hallo ${name},`,
        "",
        `${companyName} hat Sie als Fahrer bei Take & Bring angelegt.`,
        "",
        `Login: ${link}`,
        `E-Mail: ${email}`,
        `Temporäres Passwort: ${password}`,
        "",
        "Melden Sie sich an und richten Sie danach GPS ein, bevor Sie Aufträge fahren.",
      ].join("\n"),
    };
  }
  if (locale === "ro") {
    return {
      subject: "Contul dvs. de șofer Take & Bring",
      text: [
        `Bună ${name},`,
        "",
        `${companyName} v-a adăugat ca șofer pe Take & Bring.`,
        "",
        `Autentificare: ${link}`,
        `Email: ${email}`,
        `Parolă temporară: ${password}`,
        "",
        "Conectați-vă, apoi configurați GPS înainte de curse.",
      ].join("\n"),
    };
  }
  return {
    subject: "Your Take & Bring driver login",
    text: [
      `Hello ${name},`,
      "",
      `${companyName} added you as a driver on Take & Bring.`,
      "",
      `Sign in: ${link}`,
      `Email: ${email}`,
      `Temporary password: ${password}`,
      "",
      "Sign in, then set up GPS before you take jobs.",
    ].join("\n"),
  };
}

async function sendMail(to: string, subject: string, text: string): Promise<MailResult> {
  if (!smtpReady()) {
    return { ok: false, error: "Mail is not configured." };
  }

  const port = Number(process.env.SMTP_PORT || "465");
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure: port === 465,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS?.replace(/\s+/g, ""),
    },
  });

  try {
    await transporter.sendMail({
      from: process.env.MAIL_FROM || process.env.SMTP_USER,
      to,
      subject,
      text,
    });
    return { ok: true };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Mail send failed.";
    return { ok: false, error: message };
  }
}

export async function sendKycRejectedEmail(input: RejectMailInput) {
  const locale = normalizeLocale(input.language);
  const link = `${appOrigin()}/login?next=/activation`;
  const copy = rejectCopy(locale, input.name, input.reason, link);
  return sendMail(input.to, copy.subject, copy.text);
}

export async function sendKycApprovedEmail(input: ApproveMailInput) {
  const locale = normalizeLocale(input.language);
  const next = input.homePath?.startsWith("/") ? input.homePath : "/login";
  const link = `${appOrigin()}/login?next=${encodeURIComponent(next)}`;
  const copy = approveCopy(locale, input.name, link);
  return sendMail(input.to, copy.subject, copy.text);
}

export async function sendDriverInviteEmail(input: DriverInviteMailInput) {
  const locale = normalizeLocale(input.language);
  const link = `${appOrigin()}/login`;
  const copy = driverInviteCopy(
    locale,
    input.name,
    input.companyName,
    input.to,
    input.password,
    link,
  );
  return sendMail(input.to, copy.subject, copy.text);
}
