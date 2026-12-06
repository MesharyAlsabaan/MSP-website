import { replyBody, replyLanguage, replySubject, suggestKind, whatsappLink } from './reply-templates';

const msg = (message: string, subject = '', name = 'Sara') => ({ name, subject, message });

describe('reply templates', () => {
  it('answers in the language the person wrote in', () => {
    expect(replyLanguage(msg('We manufacture and supply sofas in KSA.'))).toBe('en');
    expect(replyLanguage(msg('معكم فريق مصاعد التصميم الشرقي في الدمام'))).toBe('ar');
  });

  it('suggests the right template for job seekers, suppliers and clients', () => {
    expect(suggestKind(msg('I am a Mechanical Engineer, and I would be delighted to join your team'))).toBe('job');
    expect(suggestKind(msg('أنا مهندس معماري مصري خبرة أكثر من 20 عامًا'))).toBe('job');
    expect(suggestKind(msg('We manufacture and supply sofas in KSA. We also do curtains.'))).toBe('supplier');
    expect(suggestKind(msg('متخصصون في توريد وتركيب وصيانة مصاعد الفلل'))).toBe('supplier');
    expect(suggestKind(msg('We need a design for a hotel in Riyadh, around 120 keys.'))).toBe('client');
  });

  it('points suppliers to supply@ and applicants to job@, with a greeting and sign-off', () => {
    const supplier = replyBody('supplier', msg('x', '', 'James Miller'), 'en');
    expect(supplier.startsWith('Dear James Miller,')).toBe(true);
    expect(supplier).toContain('supply@msp.sa');
    expect(supplier.endsWith('Kind regards,')).toBe(true);
    expect(replyBody('job', msg('x'), 'ar')).toContain('job@msp.sa');
    expect(replyBody('job', msg('x'), 'ar').startsWith('السلام عليكم')).toBe(true);
  });

  it('replies to the original subject', () => {
    expect(replySubject(msg('x', 'Enquiry: Project Management'), 'en')).toBe('Re: Enquiry: Project Management');
    expect(replySubject(msg('x'), 'en')).toBe('Re: Your message to MSP Designs');
  });

  it('turns the numbers people type into WhatsApp links', () => {
    expect(whatsappLink('0596488146')).toBe('https://wa.me/966596488146');
    expect(whatsappLink('+966532488409')).toBe('https://wa.me/966532488409');
    expect(whatsappLink('+201017990220')).toBe('https://wa.me/201017990220');
    expect(whatsappLink('00201017990220')).toBe('https://wa.me/201017990220');
    expect(whatsappLink('555 037 939')).toBe('https://wa.me/966555037939');
    expect(whatsappLink('0659199874')).toBeNull();
    expect(whatsappLink('')).toBeNull();
  });
});
