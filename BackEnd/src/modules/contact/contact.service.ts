import {
  BadGatewayException,
  Injectable,
  Logger,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { paginate, Paginated } from '../../common/dto/paginated.dto';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import { CreateContactDto } from './dto/create-contact.dto';
import { ReplyContactDto } from './dto/reply-contact.dto';
import { SubscribeDto } from './dto/subscribe.dto';
import { ContactMessage } from './entities/contact-message.entity';
import { ContactReply } from './entities/contact-reply.entity';
import { Subscriber } from './entities/subscriber.entity';
import { InquiryNotifier } from './inquiry-notifier.service';
import { ReplyMailer } from './reply-mailer.service';

/** A message as the admin inbox shows it: with the replies already sent. */
export type InboxMessage = ContactMessage & { replies: ContactReply[] };

@Injectable()
export class ContactService {
  private readonly logger = new Logger(ContactService.name);

  constructor(
    @InjectRepository(ContactMessage)
    private readonly messages: Repository<ContactMessage>,
    @InjectRepository(Subscriber)
    private readonly subscribers: Repository<Subscriber>,
    private readonly notifier: InquiryNotifier,
    @InjectRepository(ContactReply)
    private readonly replies: Repository<ContactReply>,
    private readonly replyMailer: ReplyMailer,
  ) {}

  /** Saves the enquiry, then alerts the office by email (if configured) without waiting on it. */
  async submit(dto: CreateContactDto): Promise<ContactMessage> {
    const saved = await this.messages.save(this.messages.create(dto));
    void this.notifier.notify(saved);
    return saved;
  }

  async subscribe(dto: SubscribeDto): Promise<Subscriber> {
    const existing = await this.subscribers.findOne({
      where: { email: dto.email },
    });
    if (existing) {
      existing.active = true;
      return this.subscribers.save(existing);
    }
    return this.subscribers.save(this.subscribers.create({ email: dto.email }));
  }

  async findAll(query: PaginationQueryDto): Promise<Paginated<InboxMessage>> {
    const { page, pageSize } = query;
    const [data, total] = await this.messages.findAndCount({
      order: { createdAt: 'DESC' },
      skip: (page - 1) * pageSize,
      take: pageSize,
    });
    const sent = data.length
      ? await this.replies.find({
          where: { messageId: In(data.map((m) => m.id)) },
          order: { createdAt: 'ASC' },
        })
      : [];
    const withReplies = data.map((m) =>
      Object.assign(m, { replies: sent.filter((r) => r.messageId === m.id) }),
    );
    return paginate(withReplies, total, page, pageSize);
  }

  async markRead(id: string): Promise<ContactMessage> {
    const msg = await this.messages.findOne({ where: { id } });
    if (!msg) throw new NotFoundException('Message not found');
    msg.read = true;
    return this.messages.save(msg);
  }

  async remove(id: string): Promise<void> {
    const result = await this.messages.delete(id);
    if (!result.affected) throw new NotFoundException('Message not found');
  }

  listSubscribers(): Promise<Subscriber[]> {
    return this.subscribers.find({ order: { createdAt: 'DESC' } });
  }

  /** Whether replies can be sent, and from which address. */
  replySettings(): { enabled: boolean; from: string } {
    return { enabled: this.replyMailer.enabled, from: this.replyMailer.from };
  }

  /**
   * Emails a reply to the person who sent the message, from the office
   * mailbox, records it and marks the message read. Nothing is recorded when
   * the mail server refuses the reply.
   */
  async reply(id: string, dto: ReplyContactDto, sentBy: string): Promise<ContactReply> {
    if (!this.replyMailer.enabled) {
      throw new ServiceUnavailableException(
        'Replies are not set up yet: add REPLY_SMTP_USER and REPLY_SMTP_PASS (the info@msp.sa mailbox) to the backend environment.',
      );
    }
    const msg = await this.messages.findOne({ where: { id } });
    if (!msg) throw new NotFoundException('Message not found');

    let sent;
    try {
      sent = await this.replyMailer.send(msg, {
        subject: dto.subject ?? '',
        body: dto.body,
        includeOriginal: dto.includeOriginal ?? true,
      });
    } catch (err) {
      this.logger.error(`Reply to message ${id} failed: ${(err as Error).message}`);
      throw new BadGatewayException(`The mail server did not accept the reply: ${(err as Error).message}`);
    }

    const saved = await this.replies.save(
      this.replies.create({
        messageId: msg.id,
        toEmail: msg.email,
        fromEmail: sent.fromEmail,
        subject: sent.subject,
        body: dto.body.trim(),
        sentBy: sentBy ?? '',
        smtpMessageId: sent.messageId,
        savedToSent: sent.savedToSent,
      }),
    );
    if (!msg.read) {
      msg.read = true;
      await this.messages.save(msg);
    }
    return saved;
  }
}
