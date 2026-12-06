import { Component, inject, signal, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { AdminApi } from '../../../core/services/admin-api.service';
import {
  REPLY_KINDS,
  ReplyKind,
  ReplyLang,
  replyBody,
  replyLanguage,
  replySubject,
  suggestKind,
  whatsappLink,
} from './reply-templates';

interface Reply {
  id: string;
  toEmail: string;
  fromEmail: string;
  subject: string;
  body: string;
  sentBy: string;
  createdAt: string;
}

interface Message {
  id: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  read: boolean;
  createdAt: string;
  replies?: Reply[];
}

interface ReplySettings {
  enabled: boolean;
  from: string;
}

/** The reply being written for one message. */
interface Draft {
  messageId: string;
  kind: ReplyKind;
  suggested: ReplyKind;
  lang: ReplyLang;
  subject: string;
  body: string;
  includeOriginal: boolean;
}

/**
 * Admin view of contact-form submissions: list, reply (sent from the office
 * mailbox, info@msp.sa), mark read, delete.
 */
@Component({
  selector: 'app-admin-messages',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DatePipe],
  template: `
    <header class="flex items-end justify-between">
      <div>
        <p class="font-mono text-xs uppercase tracking-[0.18em] text-accent">Inbox</p>
        <h1 class="mt-3 font-display text-3xl font-medium tracking-[-0.02em] text-ink">Messages</h1>
      </div>
      <span class="font-mono text-xs uppercase tracking-[0.12em] text-muted">{{ total() }} total</span>
    </header>

    @if (settings(); as s) {
      @if (!s.enabled) {
        <p class="mt-6 border border-hairline px-4 py-3 text-sm text-muted">
          Replies are not switched on yet. Add <span class="font-mono">REPLY_SMTP_USER</span> and
          <span class="font-mono">REPLY_SMTP_PASS</span> (the info&#64;msp.sa mailbox) to the backend environment.
        </p>
      }
    }

    @if (loading()) {
      <p class="mt-10 text-muted">Loading…</p>
    } @else if (messages().length === 0) {
      <p class="mt-10 text-muted">No messages yet.</p>
    } @else {
      <ul class="mt-8 divide-y divide-hairline border-y border-hairline">
        @for (m of messages(); track m.id) {
          <li class="py-5">
            <div [class.opacity-60]="m.read && draft()?.messageId !== m.id">
              <div class="flex flex-wrap items-center gap-3">
                @if (!m.read) { <span class="h-2 w-2 rounded-full bg-accent"></span> }
                <span class="font-display text-lg text-ink">{{ m.name }}</span>
                <a [href]="'mailto:' + m.email" class="text-sm text-accent">{{ m.email }}</a>
                @if (m.phone) {
                  <a [href]="'tel:' + m.phone" class="text-sm text-muted hover:text-ink">{{ m.phone }}</a>
                  @if (whatsapp(m.phone); as wa) {
                    <a [href]="wa" target="_blank" rel="noopener"
                       class="font-mono text-xs uppercase tracking-[0.12em] text-emerald-700 hover:underline">WhatsApp</a>
                  }
                }
                @if (m.replies?.length) {
                  <span class="font-mono text-xs uppercase tracking-[0.12em] text-emerald-700">
                    Replied · {{ m.replies![m.replies!.length - 1].createdAt | date: 'medium' }}
                  </span>
                }
                <span class="ms-auto font-mono text-xs text-muted">{{ m.createdAt | date: 'medium' }}</span>
              </div>
              @if (m.subject) { <p class="mt-2 font-medium text-ink">{{ m.subject }}</p> }
              <p class="mt-1 whitespace-pre-line text-muted" dir="auto">{{ m.message }}</p>
            </div>

            @if (m.replies?.length) {
              <div class="mt-3 space-y-2 border-s-2 border-hairline ps-4">
                @for (r of m.replies; track r.id) {
                  <details class="text-sm">
                    <summary class="cursor-pointer text-muted">
                      <span class="text-ink">{{ r.subject }}</span>
                      — sent {{ r.createdAt | date: 'medium' }} from {{ r.fromEmail }}
                      @if (r.sentBy) { by {{ r.sentBy }} }
                    </summary>
                    <p class="mt-2 whitespace-pre-line text-muted" dir="auto">{{ r.body }}</p>
                  </details>
                }
              </div>
            }

            @if (draft(); as d) {
              @if (d.messageId === m.id) {
                <div class="mt-4 border border-hairline p-4">
                  <div class="flex flex-wrap items-center gap-2">
                    @for (k of kinds; track k.kind) {
                      <button type="button" (click)="applyTemplate(m, k.kind)"
                        class="border px-3 py-1 font-mono text-xs uppercase tracking-[0.08em]"
                        [class.border-ink]="d.kind === k.kind" [class.text-ink]="d.kind === k.kind"
                        [class.border-hairline]="d.kind !== k.kind" [class.text-muted]="d.kind !== k.kind">
                        {{ k.label }}@if (d.suggested === k.kind && k.kind !== 'custom') { · suggested }
                      </button>
                    }
                    <span class="ms-auto flex gap-1">
                      <button type="button" (click)="setLang(m, 'en')"
                        class="px-2 py-1 font-mono text-xs" [class.text-ink]="d.lang === 'en'" [class.text-muted]="d.lang !== 'en'">EN</button>
                      <button type="button" (click)="setLang(m, 'ar')"
                        class="px-2 py-1 font-mono text-xs" [class.text-ink]="d.lang === 'ar'" [class.text-muted]="d.lang !== 'ar'">عربي</button>
                    </span>
                  </div>

                  <p class="mt-4 font-mono text-xs text-muted">
                    From {{ settings()?.from || 'info@msp.sa' }} · To {{ m.name }} &lt;{{ m.email }}&gt;
                  </p>
                  <label class="mt-3 block">
                    <span class="sr-only">Subject</span>
                    <input type="text" [value]="d.subject" (input)="edit({ subject: value($event) })" maxlength="200"
                      class="w-full border border-hairline bg-transparent px-3 py-2 text-ink" />
                  </label>
                  <label class="mt-3 block">
                    <span class="sr-only">Reply</span>
                    <textarea rows="10" [value]="d.body" (input)="edit({ body: value($event) })" maxlength="20000"
                      [attr.dir]="d.lang === 'ar' ? 'rtl' : 'ltr'"
                      class="w-full border border-hairline bg-transparent px-3 py-2 leading-relaxed text-ink"></textarea>
                  </label>
                  <p class="mt-1 text-xs text-muted">The MSP signature is added automatically.</p>
                  <label class="mt-3 flex items-center gap-2 text-sm text-muted">
                    <input type="checkbox" [checked]="d.includeOriginal" (change)="edit({ includeOriginal: checked($event) })" />
                    Include their original message below the reply
                  </label>

                  @if (error()) { <p class="mt-3 text-sm text-red-600">{{ error() }}</p> }

                  <div class="mt-4 flex items-center gap-4">
                    <button type="button" (click)="send(m)" [disabled]="sending() || !settings()?.enabled || d.body.trim().length < 2"
                      class="bg-ink px-5 py-2 font-mono text-xs uppercase tracking-[0.12em] text-white disabled:opacity-40">
                      {{ sending() ? 'Sending…' : 'Send reply' }}
                    </button>
                    <button type="button" (click)="closeReply()" [disabled]="sending()"
                      class="font-mono text-xs uppercase tracking-[0.12em] text-muted hover:text-ink">Cancel</button>
                  </div>
                </div>
              }
            }

            <div class="mt-3 flex gap-4">
              @if (draft()?.messageId !== m.id) {
                <button (click)="openReply(m)" class="font-mono text-xs uppercase tracking-[0.12em] text-accent hover:underline">
                  Reply
                </button>
              }
              @if (!m.read) {
                <button (click)="markRead(m)" class="font-mono text-xs uppercase tracking-[0.12em] text-ink hover:text-accent">
                  Mark read
                </button>
              }
              <button (click)="remove(m)" class="font-mono text-xs uppercase tracking-[0.12em] text-red-600 hover:underline">
                Delete
              </button>
            </div>
          </li>
        }
      </ul>
    }
  `,
})
export class AdminMessages implements OnInit {
  private readonly admin = inject(AdminApi);

  protected readonly messages = signal<Message[]>([]);
  protected readonly total = signal(0);
  protected readonly loading = signal(true);
  protected readonly settings = signal<ReplySettings | null>(null);
  protected readonly draft = signal<Draft | null>(null);
  protected readonly sending = signal(false);
  protected readonly error = signal('');
  protected readonly kinds = REPLY_KINDS;
  protected readonly whatsapp = whatsappLink;

  ngOnInit(): void {
    this.load();
    this.admin.getRaw<ReplySettings>('contact/reply-settings').subscribe({
      next: (s) => this.settings.set(s),
      error: () => this.settings.set({ enabled: false, from: '' }),
    });
  }

  private load(): void {
    this.loading.set(true);
    this.admin.list<Message>('contact', { page: 1, pageSize: 100 }).subscribe({
      next: (res) => {
        this.messages.set(res.data);
        this.total.set(res.total);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  protected openReply(m: Message): void {
    const current = this.draft();
    if (current && current.messageId !== m.id && this.isEdited(current) && !confirm('Discard the reply you are writing?')) return;
    const lang = replyLanguage(m);
    const kind = suggestKind(m);
    this.error.set('');
    this.draft.set({
      messageId: m.id,
      kind,
      suggested: kind,
      lang,
      subject: replySubject(m, lang),
      body: replyBody(kind, m, lang),
      includeOriginal: true,
    });
  }

  protected closeReply(): void {
    const d = this.draft();
    if (d && this.isEdited(d) && !confirm('Discard this reply?')) return;
    this.draft.set(null);
    this.error.set('');
  }

  protected applyTemplate(m: Message, kind: ReplyKind): void {
    const d = this.draft();
    if (!d) return;
    if (this.isEdited(d) && !confirm('Replace the text you typed with this template?')) return;
    this.draft.set({ ...d, kind, body: replyBody(kind, m, d.lang) });
  }

  protected setLang(m: Message, lang: ReplyLang): void {
    const d = this.draft();
    if (!d || d.lang === lang) return;
    if (this.isEdited(d) && !confirm('Switch language? The text you typed will be replaced.')) return;
    this.draft.set({ ...d, lang, subject: replySubject(m, lang), body: replyBody(d.kind, m, lang) });
  }

  protected edit(patch: Partial<Draft>): void {
    const d = this.draft();
    if (d) this.draft.set({ ...d, ...patch });
  }

  protected send(m: Message): void {
    const d = this.draft();
    if (!d || this.sending()) return;
    if (!confirm(`Send this reply to ${m.email} from ${this.settings()?.from || 'info@msp.sa'}?`)) return;
    this.sending.set(true);
    this.error.set('');
    this.admin
      .create<Reply>(`contact/${m.id}/reply`, {
        subject: d.subject.trim(),
        body: d.body,
        includeOriginal: d.includeOriginal,
      })
      .subscribe({
        next: (reply) => {
          this.messages.update((list) =>
            list.map((x) => (x.id === m.id ? { ...x, read: true, replies: [...(x.replies ?? []), reply] } : x)),
          );
          this.sending.set(false);
          this.draft.set(null);
        },
        error: (err: HttpErrorResponse) => {
          const msg = err.error?.message;
          this.error.set(Array.isArray(msg) ? msg.join(' ') : msg || 'The reply could not be sent. Please try again.');
          this.sending.set(false);
        },
      });
  }

  protected markRead(m: Message): void {
    this.admin.patch('contact', `${m.id}/read`).subscribe(() => {
      this.messages.update((list) =>
        list.map((x) => (x.id === m.id ? { ...x, read: true } : x)),
      );
    });
  }

  protected remove(m: Message): void {
    if (!confirm(`Delete message from ${m.name}?`)) return;
    this.admin.remove('contact', m.id).subscribe(() => {
      this.messages.update((list) => list.filter((x) => x.id !== m.id));
      this.total.update((n) => Math.max(0, n - 1));
      if (this.draft()?.messageId === m.id) this.draft.set(null);
    });
  }

  protected value(event: Event): string {
    return (event.target as HTMLInputElement | HTMLTextAreaElement).value;
  }

  protected checked(event: Event): boolean {
    return (event.target as HTMLInputElement).checked;
  }

  /** Whether the body differs from the template it started from. */
  private isEdited(d: Draft): boolean {
    const m = this.messages().find((x) => x.id === d.messageId);
    return !!m && d.body.trim() !== replyBody(d.kind, m, d.lang).trim();
  }
}
