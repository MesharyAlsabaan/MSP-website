/**
 * Ready-made replies for the admin inbox. Every template stays editable before
 * it is sent; the server adds the MSP signature and, optionally, the original
 * message underneath.
 */

export type ReplyKind = 'supplier' | 'job' | 'client' | 'custom';
export type ReplyLang = 'en' | 'ar';

export interface InboxMessageLike {
  name: string;
  subject: string;
  message: string;
}

export const REPLY_KINDS: { kind: ReplyKind; label: string }[] = [
  { kind: 'supplier', label: 'Supplier → supply@' },
  { kind: 'job', label: 'Job → job@' },
  { kind: 'client', label: 'Project enquiry' },
  { kind: 'custom', label: 'Custom' },
];

/** True when the text has more Arabic letters than Latin ones. */
export function isMostlyArabic(text: string): boolean {
  const arabic = (text.match(/[؀-ۿݐ-ݿﭐ-﷿ﹰ-﻿]/g) ?? []).length;
  const latin = (text.match(/[A-Za-z]/g) ?? []).length;
  return arabic > latin;
}

/** Reply in the language the person wrote in. */
export function replyLanguage(msg: InboxMessageLike): ReplyLang {
  return isMostlyArabic(msg.message) ? 'ar' : 'en';
}

const JOB_EN = /\b(cv|resume|vacanc\w*|employment|hiring|join (your|the) team|job|career\w*|internship)\b/i;
const JOB_AR = /(وظيف|توظيف|سيرتي|السيرة الذاتية|الانضمام إلى|فرصة عمل|أنا مهندس|خبرة أكثر من)/;
const SUPPLIER_EN =
  /\b(suppl(y|ier|iers)|manufactur\w*|catalog(ue)?|we offer|our services|introduce|distributor|prequalification|vendor|installation|fabricat\w*)\b/i;
const SUPPLIER_AR = /(توريد|كتالوج|خدماتنا|نتشرف بالتعريف|مورد|تركيب|تصنيع|نترجم)/;

/** A best guess at which template fits; the admin can always pick another. */
export function suggestKind(msg: InboxMessageLike): ReplyKind {
  const text = `${msg.subject}\n${msg.message}`;
  if (JOB_EN.test(text) || JOB_AR.test(text)) return 'job';
  if (SUPPLIER_EN.test(text) || SUPPLIER_AR.test(text)) return 'supplier';
  return 'client';
}

export function replySubject(msg: InboxMessageLike, lang: ReplyLang): string {
  if (msg.subject?.trim()) return `Re: ${msg.subject.trim()}`;
  return lang === 'ar' ? 'رد: رسالتكم إلى إم إس بي ديزاينز' : 'Re: Your message to MSP Designs';
}

const AR_OPEN = 'السلام عليكم ورحمة الله وبركاته،';
const AR_CLOSE = 'مع خالص التحية،';
const EN_CLOSE = 'Kind regards,';

const BODIES: Record<ReplyKind, Record<ReplyLang, string>> = {
  supplier: {
    en: [
      'Thank you for reaching out to MSP Designs and for your interest in working with us.',
      'All supplier and vendor communications are handled by our procurement team. Kindly send your company profile, catalogue and any prequalification documents to supply@msp.sa, and the team will be in touch where there is a fit.',
    ].join('\n\n'),
    ar: [
      'شكراً لتواصلكم مع إم إس بي ديزاينز واهتمامكم بالتعاون معنا.',
      'تتولى إدارة المشتريات لدينا جميع المراسلات مع الموردين ومقدمي الخدمات، لذا نأمل إرسال ملف الشركة والكتالوج ووثائق التأهيل المسبق إلى supply@msp.sa، وسيتواصل معكم الفريق عند وجود فرصة مناسبة.',
    ].join('\n\n'),
  },
  job: {
    en: [
      'Thank you for your interest in joining MSP Designs.',
      'All applications are reviewed by our HR team. Kindly send your CV and portfolio to job@msp.sa, and the team will contact you if there is a suitable opening.',
    ].join('\n\n'),
    ar: [
      'شكراً لاهتمامك بالانضمام إلى فريق إم إس بي ديزاينز.',
      'يتولى فريق الموارد البشرية مراجعة جميع طلبات التوظيف، لذا نأمل إرسال سيرتك الذاتية ونماذج أعمالك إلى job@msp.sa، وسيتم التواصل معك عند توفر فرصة مناسبة.',
    ].join('\n\n'),
  },
  client: {
    en: [
      'Thank you for contacting MSP Designs and for considering us for your project.',
      'We have received your enquiry, and a member of our team will be in touch shortly to understand your requirements and arrange an initial consultation.',
    ].join('\n\n'),
    ar: [
      'شكراً لتواصلكم مع إم إس بي ديزاينز واهتمامكم بالتعاون معنا في مشروعكم.',
      'استلمنا طلبكم، وسيتواصل معكم أحد أعضاء فريقنا قريباً لفهم متطلبات المشروع وترتيب استشارة أولية.',
    ].join('\n\n'),
  },
  custom: { en: '', ar: '' },
};

/** The full editable body: greeting, text for the chosen kind, sign-off. */
export function replyBody(kind: ReplyKind, msg: InboxMessageLike, lang: ReplyLang): string {
  const open = lang === 'ar' ? AR_OPEN : `Dear ${msg.name.trim() || 'Sir/Madam'},`;
  const close = lang === 'ar' ? AR_CLOSE : EN_CLOSE;
  return [open, BODIES[kind][lang], close].join('\n\n');
}

/**
 * A wa.me link for the number the person gave, or null when the number can't
 * be turned into an international one. Saudi local numbers (05…) get +966.
 */
export function whatsappLink(phone: string | null | undefined): string | null {
  const raw = (phone ?? '').trim();
  if (!raw) return null;
  let digits = raw.replace(/\D/g, '');
  if (!raw.startsWith('+')) {
    if (digits.startsWith('00')) digits = digits.slice(2);
    else if (/^05\d{8}$/.test(digits)) digits = `966${digits.slice(1)}`;
    else if (/^5\d{8}$/.test(digits)) digits = `966${digits}`;
  }
  if (digits.startsWith('0') || digits.length < 8 || digits.length > 15) return null;
  return `https://wa.me/${digits}`;
}
