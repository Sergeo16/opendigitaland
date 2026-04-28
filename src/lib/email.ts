import nodemailer from 'nodemailer';

type SendEmailParams = {
  to: string;
  subject: string;
  html?: string;
  text?: string;
};

function buildTransport() {
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT || 587);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!host || !user || !pass) {
    return null;
  }

  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });
}

export async function sendEmail({ to, subject, html, text }: SendEmailParams) {
  const transport = buildTransport();

  if (!transport) {
    console.warn('[EMAIL] Transport SMTP non configuré. Email non envoyé.', { to, subject });
    return { sent: false, reason: 'smtp_not_configured' };
  }

  const from = process.env.MAIL_FROM || 'no-reply@opendigitalland.com';

  const info = await transport.sendMail({
    from,
    to,
    subject,
    text: text || '',
    html: html || text || '',
  });

  return { sent: true, id: info.messageId };
}

