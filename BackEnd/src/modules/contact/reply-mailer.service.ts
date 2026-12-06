import { randomUUID } from 'crypto';
import { Inject, Injectable, Logger, Optional } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ImapFlow } from 'imapflow';
import { createTransport, SendMailOptions, Transporter } from 'nodemailer';
import MailComposer from 'nodemailer/lib/mail-composer';
import { ContactMessage } from './entities/contact-message.entity';

export interface ReplyMailConfig {
  host: string;
  port: number;
  secure: boolean;
  user: string;
  pass: string;
  from: string;
  imapHost: string;
  imapPort: number;
}

export interface ReplyDraft {
  subject: string;
  body: string;
  includeOriginal: boolean;
}

export interface SentReply {
  messageId: string;
  fromEmail: string;
  subject: string;
  savedToSent: boolean;
}

/** Files a finished message in the mailbox's Sent folder. */
export type SentArchiver = (raw: Buffer) => Promise<void>;

/** Lets tests supply a transport / archiver instead of real SMTP and IMAP. */
export const REPLY_MAIL_TRANSPORT = Symbol('REPLY_MAIL_TRANSPORT');
export const REPLY_SENT_ARCHIVER = Symbol('REPLY_SENT_ARCHIVER');

/** One line, no control characters, bounded — safe for a mail header. */
export function headerSafe(value: string, max = 200): string {
  // eslint-disable-next-line no-control-regex
  return value.replace(/[\u0000-\u001f\u007f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);
}

/** True when the text has more Arabic letters than Latin ones. */
export function isMostlyArabic(text: string): boolean {
  const arabic = (text.match(/[؀-ۿݐ-ݿﭐ-﷿ﹰ-﻿]/g) ?? []).length;
  const latin = (text.match(/[A-Za-z]/g) ?? []).length;
  return arabic > latin;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** Escaped text as HTML paragraphs, with email addresses made clickable. */
function toHtmlParagraphs(text: string): string {
  return text
    .trim()
    .split(/\n{2,}/)
    .map((para) =>
      escapeHtml(para)
        .replace(/([A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,})/g, '<a href="mailto:$1" style="color:#8a6d3b">$1</a>')
        .replace(/\n/g, '<br>'),
    )
    .map((para) => `<p style="margin:0 0 14px">${para}</p>`)
    .join('');
}

/** Bare address from "Name <address>" or "address". */
function addressOf(from: string): string {
  const match = from.match(/<([^>]+)>/);
  return (match ? match[1] : from).trim().toLowerCase();
}

const SIGNATURE_LINES = [
  'MSP DESIGNS | إم إس بي ديزاينز',
  'منصور السبعان للاستشارات الهندسية',
  'Riyadh, Saudi Arabia · www.msp.sa',
];

/**
 * Sends replies to website messages from the office mailbox (info@msp.sa by
 * default) and files a copy in that mailbox's Sent folder, so the reply also
 * shows in webmail. Off until REPLY_SMTP_USER and REPLY_SMTP_PASS are set.
 * The recipient is always the address the enquirer gave — never one supplied
 * by the request — so the endpoint cannot be used to mail anyone else.
 */
@Injectable()
export class ReplyMailer {
  private readonly logger = new Logger(ReplyMailer.name);
  private readonly mail: ReplyMailConfig;
  private transport?: Pick<Transporter, 'sendMail'>;
  private readonly archive?: SentArchiver;

  constructor(
    config: ConfigService,
    @Optional() @Inject(REPLY_MAIL_TRANSPORT) transport?: Pick<Transporter, 'sendMail'>,
    @Optional() @Inject(REPLY_SENT_ARCHIVER) archiver?: SentArchiver,
  ) {
    this.mail = config.get<ReplyMailConfig>('reply') ?? {
      host: '', port: 465, secure: true, user: '', pass: '', from: '', imapHost: '', imapPort: 993,
    };
    if (!this.enabled) {
      this.logger.log('Admin replies are off (set REPLY_SMTP_USER and REPLY_SMTP_PASS for the info@msp.sa mailbox).');
      return;
    }
    this.transport =
      transport ??
      createTransport({
        host: this.mail.host,
        port: this.mail.port,
        secure: this.mail.secure,
        auth: { user: this.mail.user, pass: this.mail.pass },
        connectionTimeout: 15000,
        greetingTimeout: 15000,
        socketTimeout: 30000,
      });
    const imapOn = !!this.mail.imapHost && this.mail.imapHost.toLowerCase() !== 'off';
    this.archive = archiver ?? (imapOn ? (raw) => this.appendToSent(raw) : undefined);
  }

  get enabled(): boolean {
    const m = this.mail;
    return !!(m.host && m.user && m.pass && m.from);
  }

  /** The address replies come from, e.g. "MSP Designs <info@msp.sa>". */
  get from(): string {
    return this.mail.from;
  }

  /** The email for one reply (exposed for tests). */
  compose(msg: ContactMessage, draft: ReplyDraft, messageId: string): SendMailOptions {
    const arabic = isMostlyArabic(draft.body);
    const dir = arabic ? 'rtl' : 'ltr';
    const align = arabic ? 'right' : 'left';
    const subject =
      headerSafe(draft.subject) || headerSafe(`Re: ${msg.subject || 'Your message to MSP Designs'}`);
    const body = draft.body.replace(/\r\n?/g, '\n').trim();

    const received = new Date(msg.createdAt ?? Date.now()).toLocaleString(arabic ? 'ar-SA-u-nu-latn' : 'en-GB', {
      timeZone: 'Asia/Riyadh',
      dateStyle: 'medium',
      timeStyle: 'short',
    });
    const quoteHead = arabic
      ? `في ${received}، كتب ${headerSafe(msg.name, 120)} <${msg.email}> عبر www.msp.sa:`
      : `On ${received}, ${headerSafe(msg.name, 120)} <${msg.email}> wrote via www.msp.sa:`;
    const original = [msg.subject, msg.message].filter(Boolean).join('\n\n').replace(/\r\n?/g, '\n').trim();

    const text = [
      body,
      '',
      '—',
      ...SIGNATURE_LINES,
      ...(draft.includeOriginal
        ? ['', quoteHead, ...original.split('\n').map((line) => `> ${line}`)]
        : []),
    ].join('\n');

    const quoteBorder = arabic ? 'border-right' : 'border-left';
    const quotePad = arabic ? 'padding-right' : 'padding-left';
    const html = `<!doctype html><html><body style="margin:0;padding:0">
<div dir="${dir}" style="font-family:Arial,'Segoe UI',Tahoma,sans-serif;font-size:15px;line-height:1.65;color:#1a1a1a;text-align:${align};max-width:640px">
${toHtmlParagraphs(body)}
<div dir="ltr" style="margin-top:22px;padding-top:12px;border-top:1px solid #e2ddd3;font-size:13px;line-height:1.5;color:#555;text-align:${align}">
<div style="font-weight:bold;letter-spacing:0.06em;color:#1a1a1a">MSP DESIGNS <span style="font-weight:normal;color:#999">|</span> <span dir="rtl">إم إس بي ديزاينز</span></div>
<div dir="rtl" style="text-align:${align}">منصور السبعان للاستشارات الهندسية</div>
<div>Riyadh, Saudi Arabia · <a href="https://www.msp.sa" style="color:#8a6d3b">www.msp.sa</a></div>
</div>
${
  draft.includeOriginal
    ? `<div style="margin-top:24px;font-size:13px;color:#666">${escapeHtml(quoteHead)}</div>
<blockquote style="margin:8px 0 0;${quotePad}:12px;${quoteBorder}:3px solid #e2ddd3;color:#666;font-size:13px">${toHtmlParagraphs(original)}</blockquote>`
    : ''
}
</div></body></html>`;

    return {
      messageId,
      date: new Date(),
      from: this.mail.from,
      to: { name: headerSafe(msg.name, 80), address: msg.email },
      replyTo: this.mail.from,
      subject,
      text,
      html,
    };
  }

  /**
   * Sends the reply. Throws when the mail server refuses it, so the caller can
   * report the failure and leave the message un-replied. The Sent-folder copy
   * is best effort: the reply has already gone out when it is attempted.
   */
  async send(msg: ContactMessage, draft: ReplyDraft): Promise<SentReply> {
    if (!this.transport) throw new Error('Replies are not configured');
    const domain = addressOf(this.mail.from).split('@')[1] || 'msp.sa';
    const messageId = `<${randomUUID()}@${domain}>`;
    const mail = this.compose(msg, draft, messageId);
    await this.transport.sendMail(mail);

    let savedToSent = false;
    if (this.archive) {
      try {
        const raw = await new MailComposer(mail).compile().build();
        await this.archive(raw);
        savedToSent = true;
      } catch (err) {
        this.logger.warn(`Reply ${messageId} sent, but filing it in Sent failed: ${(err as Error).message}`);
      }
    }
    return { messageId, fromEmail: addressOf(this.mail.from), subject: String(mail.subject), savedToSent };
  }

  /** Appends the finished message to the mailbox's Sent folder, marked read. */
  private async appendToSent(raw: Buffer): Promise<void> {
    const client = new ImapFlow({
      host: this.mail.imapHost,
      port: this.mail.imapPort,
      secure: true,
      auth: { user: this.mail.user, pass: this.mail.pass },
      logger: false,
      connectionTimeout: 15000,
      greetingTimeout: 15000,
      socketTimeout: 30000,
    });
    await client.connect();
    try {
      const boxes = await client.list();
      const sent =
        boxes.find((b) => b.specialUse === '\\Sent') ??
        boxes.find((b) => /^sent( items| messages)?$/i.test(b.name));
      await client.append(sent?.path ?? 'Sent', raw, ['\\Seen']);
    } finally {
      await client.logout().catch(() => client.close());
    }
  }
}
