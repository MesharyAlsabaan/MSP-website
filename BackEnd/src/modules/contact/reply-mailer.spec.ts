import { BadGatewayException, NotFoundException, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createTransport } from 'nodemailer';
import { ContactService } from './contact.service';
import { ContactMessage } from './entities/contact-message.entity';
import { isMostlyArabic, ReplyMailConfig, ReplyMailer } from './reply-mailer.service';

const REPLY: ReplyMailConfig = {
  host: 'smtp.example.test',
  port: 465,
  secure: true,
  user: 'info@msp.sa',
  pass: 'not-a-real-password',
  from: 'MSP Designs <info@msp.sa>',
  imapHost: 'off',
  imapPort: 993,
};
const config = (reply: unknown) =>
  ({ get: (k: string) => (k === 'reply' ? reply : undefined) }) as unknown as ConfigService;

const message = (over: Partial<ContactMessage> = {}): ContactMessage =>
  ({
    id: '6f1c0d3e-1111-4a2b-9c3d-000000000001',
    name: 'Safa Abubaker',
    email: 'marketing-ksa@nazart.co',
    phone: '+966532488409',
    subject: 'Enquiry: Project Management',
    message: 'We would like to introduce NAZART.',
    read: false,
    createdAt: new Date('2026-11-18T09:47:12Z'),
    updatedAt: new Date('2026-11-18T09:47:12Z'),
    ...over,
  }) as ContactMessage;

const draft = { subject: 'Re: Enquiry: Project Management', body: 'Dear Safa,\n\nPlease write to supply@msp.sa.', includeOriginal: true };

describe('ReplyMailer', () => {
  it('stays off — and never touches a transport — until the mailbox login is set', async () => {
    const sendMail = jest.fn();
    for (const missing of ['user', 'pass']) {
      const m = new ReplyMailer(config({ ...REPLY, [missing]: '' }), { sendMail });
      expect(m.enabled).toBe(false);
      await expect(m.send(message(), draft)).rejects.toThrow('not configured');
    }
    expect(sendMail).not.toHaveBeenCalled();
  });

  it('sends from info@msp.sa to the enquirer, with signature and the original quoted', async () => {
    const sendMail = jest.fn().mockResolvedValue({});
    const m = new ReplyMailer(config(REPLY), { sendMail });
    const sent = await m.send(message(), draft);
    const mail = sendMail.mock.calls[0][0];
    expect(mail.from).toBe('MSP Designs <info@msp.sa>');
    expect(mail.replyTo).toBe('MSP Designs <info@msp.sa>');
    expect(mail.to).toEqual({ name: 'Safa Abubaker', address: 'marketing-ksa@nazart.co' });
    expect(mail.subject).toBe('Re: Enquiry: Project Management');
    expect(mail.text).toContain('Please write to supply@msp.sa.');
    expect(mail.text).toContain('MSP DESIGNS | إم إس بي ديزاينز');
    expect(mail.text).toContain('> We would like to introduce NAZART.');
    expect(mail.html).toContain('dir="ltr"');
    expect(mail.html).toContain('<a href="mailto:supply@msp.sa"');
    expect(sent).toMatchObject({ fromEmail: 'info@msp.sa', subject: 'Re: Enquiry: Project Management' });
    expect(sent.messageId).toMatch(/^<[0-9a-f-]+@msp\.sa>$/);
  });

  it('leaves the original out when asked, and falls back to a default subject', () => {
    const m = new ReplyMailer(config(REPLY), { sendMail: jest.fn() });
    const mail = m.compose(message(), { subject: '  ', body: 'Thanks', includeOriginal: false }, '<x@msp.sa>');
    expect(mail.subject).toBe('Re: Enquiry: Project Management');
    expect(String(mail.text)).not.toContain('NAZART');
    expect(String(mail.html)).not.toContain('NAZART');
  });

  it('lays an Arabic reply out right-to-left', () => {
    const m = new ReplyMailer(config(REPLY), { sendMail: jest.fn() });
    const mail = m.compose(message(), { ...draft, body: 'السلام عليكم، نأمل التواصل عبر supply@msp.sa' }, '<x@msp.sa>');
    expect(mail.html).toContain('dir="rtl"');
    expect(String(mail.text)).toContain('عبر www.msp.sa:');
    expect(isMostlyArabic('Hello')).toBe(false);
  });

  it('escapes HTML typed in the reply or the original message', () => {
    const m = new ReplyMailer(config(REPLY), { sendMail: jest.fn() });
    const mail = m.compose(message({ message: '<img src=x onerror=alert(1)>' }), { ...draft, body: '<script>x</script>' }, '<x@msp.sa>');
    expect(mail.html).not.toContain('<script>');
    expect(mail.html).not.toContain('<img');
    expect(mail.html).toContain('&lt;script&gt;');
  });

  it('cannot be used to inject mail headers (checked on the real message nodemailer builds)', async () => {
    const real = createTransport({ streamTransport: true, buffer: true, newline: 'unix' });
    const m = new ReplyMailer(config(REPLY), real);
    const mail = m.compose(
      message({ name: 'Eve\r\nBcc: victim@example.com' }),
      { ...draft, subject: 'Re: hi\nBcc: other@example.com' },
      '<x@msp.sa>',
    );
    const info = (await real.sendMail(mail)) as unknown as { message: Buffer };
    const headers = info.message.toString().split('\n\n')[0];
    expect(headers).not.toMatch(/^bcc:/im);
    expect(headers).toMatch(/^From: MSP Designs <info@msp\.sa>$/m);
  });

  it('files a copy in Sent, and still reports success when that copy fails', async () => {
    const sendMail = jest.fn().mockResolvedValue({});
    const archive = jest.fn().mockResolvedValue(undefined);
    const ok = await new ReplyMailer(config(REPLY), { sendMail }, archive).send(message(), draft);
    expect(ok.savedToSent).toBe(true);
    const raw = archive.mock.calls[0][0].toString();
    expect(raw).toContain(`Message-ID: ${ok.messageId}`);
    expect(raw).toMatch(/^To: Safa Abubaker <marketing-ksa@nazart\.co>/m);

    const failing = jest.fn().mockRejectedValue(new Error('IMAP down'));
    const partial = await new ReplyMailer(config(REPLY), { sendMail }, failing).send(message(), draft);
    expect(partial.savedToSent).toBe(false);
  });
});

describe('ContactService.reply', () => {
  const setup = (mailer: Partial<ReplyMailer>, msg: ContactMessage | null = message()) => {
    const messages = { findOne: jest.fn().mockResolvedValue(msg), save: jest.fn(async (m: object) => m) };
    const replies = { create: (r: object) => r, save: jest.fn(async (r: object) => ({ ...r, id: 'r1' })) };
    const svc = new ContactService(messages as never, {} as never, {} as never, replies as never, mailer as never);
    return { svc, messages, replies };
  };

  it('refuses clearly when replies are not set up', async () => {
    const { svc } = setup({ enabled: false });
    await expect(svc.reply('id', { body: 'Hi there' }, 'admin@msp.sa')).rejects.toBeInstanceOf(ServiceUnavailableException);
  });

  it('404s for a message that does not exist', async () => {
    const { svc } = setup({ enabled: true }, null);
    await expect(svc.reply('id', { body: 'Hi there' }, 'admin@msp.sa')).rejects.toBeInstanceOf(NotFoundException);
  });

  it('records nothing and keeps the message unread when the mail server refuses', async () => {
    const { svc, messages, replies } = setup({ enabled: true, send: jest.fn().mockRejectedValue(new Error('535 auth failed')) });
    await expect(svc.reply('id', { body: 'Hi there' }, 'admin@msp.sa')).rejects.toBeInstanceOf(BadGatewayException);
    expect(replies.save).not.toHaveBeenCalled();
    expect(messages.save).not.toHaveBeenCalled();
  });

  it('records the reply to the enquirer and marks the message read', async () => {
    const send = jest.fn().mockResolvedValue({ messageId: '<m@msp.sa>', fromEmail: 'info@msp.sa', subject: 'Re: X', savedToSent: true });
    const { svc, messages, replies } = setup({ enabled: true, send });
    const saved = await svc.reply('id', { body: ' Hi there ', subject: 'Re: X' }, 'admin@msp.sa');
    expect(send).toHaveBeenCalledWith(expect.objectContaining({ email: 'marketing-ksa@nazart.co' }), {
      subject: 'Re: X',
      body: ' Hi there ',
      includeOriginal: true,
    });
    expect(saved).toMatchObject({
      toEmail: 'marketing-ksa@nazart.co',
      fromEmail: 'info@msp.sa',
      body: 'Hi there',
      sentBy: 'admin@msp.sa',
      smtpMessageId: '<m@msp.sa>',
      savedToSent: true,
    });
    expect(replies.save).toHaveBeenCalledTimes(1);
    expect(messages.save).toHaveBeenCalledWith(expect.objectContaining({ read: true }));
  });
});
