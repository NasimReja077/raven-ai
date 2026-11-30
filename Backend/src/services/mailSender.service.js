// src/services/mailSender.service.js
// The only file that talks to SMTP. Used by the RabbitMQ worker (normal path)
// and by the direct-send fallback when the queue is unavailable.
import { defaultEmailOptions, transporter } from "../config/mailer.config.js";
import { renderEmail } from "../templates/emailTemplates.js";

// Raw sender. Always throws on failure so the worker can retry.
export const sendEmail = async (to, subject, html, text) => {
  const info = await transporter.sendMail({ ...defaultEmailOptions, to, subject, html, text });
  console.log(`✅ Email sent to ${to} | ${info.messageId}`);
  return { success: true, messageId: info.messageId };
};

// job = { type, to, data } — render the template and send.
export const deliverEmail = async ({ type, to, data }) => {
  const { subject, html, text } = renderEmail(type, data);
  return sendEmail(to, subject, html, text);
};
