import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ContactController } from './contact.controller';
import { ContactService } from './contact.service';
import { ContactMessage } from './entities/contact-message.entity';
import { ContactReply } from './entities/contact-reply.entity';
import { Subscriber } from './entities/subscriber.entity';
import { InquiryNotifier } from './inquiry-notifier.service';
import { ReplyMailer } from './reply-mailer.service';

@Module({
  imports: [TypeOrmModule.forFeature([ContactMessage, Subscriber, ContactReply])],
  controllers: [ContactController],
  providers: [ContactService, InquiryNotifier, ReplyMailer],
})
export class ContactModule {}
