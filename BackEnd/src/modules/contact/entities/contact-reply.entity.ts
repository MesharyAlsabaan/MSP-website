import { ApiProperty } from '@nestjs/swagger';
import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { ContactMessage } from './contact-message.entity';

/**
 * One email sent from the admin inbox in answer to a website message. Only
 * replies the mail server accepted are stored; removing the message removes
 * its replies.
 */
@Entity('contact_replies')
export class ContactReply extends BaseEntity {
  @ApiProperty({ format: 'uuid' })
  @Index()
  @Column({ name: 'message_id', type: 'uuid' })
  messageId: string;

  @ManyToOne(() => ContactMessage, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'message_id' })
  message?: ContactMessage;

  @ApiProperty() @Column({ name: 'to_email' }) toEmail: string;
  @ApiProperty() @Column({ name: 'from_email' }) fromEmail: string;
  @ApiProperty() @Column() subject: string;
  @ApiProperty() @Column({ type: 'text' }) body: string;
  @ApiProperty() @Column({ name: 'sent_by', default: '' }) sentBy: string;
  @ApiProperty() @Column({ name: 'smtp_message_id', default: '' }) smtpMessageId: string;
  /** Whether a copy was filed in the mailbox's Sent folder over IMAP. */
  @ApiProperty() @Column({ name: 'saved_to_sent', default: false }) savedToSent: boolean;
}
