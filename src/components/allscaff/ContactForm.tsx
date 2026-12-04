import { useState, useRef, useEffect, type FormEvent } from 'react';
import { loadHandoff } from '@/data/adviser/adviser-handoff';

type FormStatus = 'idle' | 'sending' | 'success' | 'error';

interface ContactFormProps {
  /** Override the "Name" field label — used on the commercial page only */
  nameLabelOverride?: string;
  /** Override the "Name" field placeholder */
  namePlaceholderOverride?: string;
}

export default function ContactForm({ nameLabelOverride, namePlaceholderOverride }: ContactFormProps = {}) {
  const [status, setStatus] = useState<FormStatus>('idle');
  const [errorMsg, setErrorMsg] = useState('');
  const [fileName, setFileName] = useState('');
  const [prefillMessage, setPrefillMessage] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);
  const messageRef = useRef<HTMLTextAreaElement>(null);

  // On mount (client only): read adviser handoff and pre-fill the message
  // textarea if it is currently empty. Never overwrites manual input.
  useEffect(() => {
    const handoff = loadHandoff();
    if (handoff?.messageText) {
      setPrefillMessage(handoff.messageText);
    }
  }, []);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const formData = new FormData(form);
    if (formData.get('_gotcha')) return;

    const name = String(formData.get('name') ?? '').trim();
    const email = String(formData.get('email') ?? '').trim();
    const phone = String(formData.get('phone') ?? '').trim();
    const address = String(formData.get('address') ?? '').trim();
    // Read message from the textarea element directly so the pre-filled
    // value (which is controlled via state) is always captured correctly.
    const message = (messageRef.current?.value ?? String(formData.get('message') ?? '')).trim();
    const file = fileRef.current?.files?.[0] ?? null;

    setStatus('sending');
    setErrorMsg('');

    // Append filename to message body so the attachment is noted in the inbox thread
    const fullMessage = file
      ? `${message || 'New scaffolding quote request'}\n\n[Attachment: ${file.name}]`
      : message || 'New scaffolding quote request';

    try {
      const res = await fetch('/api/contact/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          conversation: {
            messages_attributes: [{ body: fullMessage }],
            data: {
              __gd_contact_form_title: 'Free Scaffolding Quote',
              'Phone': phone,
              'Address': address,
            },
          },
          user: { email, name },
        }),
      });

      const json = await res.json();
      if (json.success) {
        // Fire auto-reply confirmation email — best-effort, never blocks success state
        if (email) {
          fetch('/api/contact/auto-reply', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ to: email }),
          }).catch(() => {
            // Silently ignore — the enquiry was accepted; auto-reply is non-critical
          });
        }
        setStatus('success');
        form.reset();
        setFileName('');
        setPrefillMessage('');
      } else {
        throw new Error(json.error || 'Something went wrong.');
      }
    } catch (err) {
      setStatus('error');
      setErrorMsg(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
    }
  }

  const inputClass =
    'w-full bg-card border border-border text-foreground placeholder-muted-foreground rounded px-4 py-3 text-sm focus:outline-none focus:border-primary transition-colors';
  const labelClass = 'block text-sm font-medium text-muted-foreground mb-1.5';

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      {/* Honeypot */}
      <input
        type="text"
        name="_gotcha"
        tabIndex={-1}
        autoComplete="off"
        style={{ position: 'absolute', left: '-9999px' }}
        aria-hidden="true"
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label htmlFor="cf-name" className={labelClass}>{nameLabelOverride ?? 'Name'}</label>
          <input id="cf-name" name="name" type="text" placeholder={namePlaceholderOverride ?? 'Your name'} className={inputClass} />
        </div>
        <div>
          <label htmlFor="cf-email" className={labelClass}>
            Email <span className="text-primary">*</span>
          </label>
          <input id="cf-email" name="email" type="email" required placeholder="your@email.com" className={inputClass} />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label htmlFor="cf-phone" className={labelClass}>Phone</label>
          <input id="cf-phone" name="phone" type="tel" placeholder="Your phone number" className={inputClass} />
        </div>
        <div>
          <label htmlFor="cf-address" className={labelClass}>Address (Street, City, Postcode)</label>
          <input id="cf-address" name="address" type="text" placeholder="Site address" className={inputClass} />
        </div>
      </div>

      <div>
        <label htmlFor="cf-message" className={labelClass}>
          Project details, site postcode &amp; target start date{' '}
          <span className="text-primary">*</span>
        </label>
        <textarea
          ref={messageRef}
          id="cf-message"
          name="message"
          rows={5}
          required
          value={prefillMessage}
          onChange={e => setPrefillMessage(e.target.value)}
          placeholder="Tell us about your project, location, and rough dates..."
          className={inputClass + ' resize-none'}
        />
      </div>

      <div>
        <label className={labelClass}>Drawings, specifications or photos (optional)</label>
        <div
          className="border border-dashed border-border rounded px-4 py-3 text-sm text-muted-foreground cursor-pointer hover:border-primary transition-colors flex items-center gap-3"
          onClick={() => fileRef.current?.click()}
        >
          <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
          </svg>
          <span>{fileName || 'Attach tender drawings, plans, specifications or site photos.'}</span>
          <input
            ref={fileRef}
            type="file"
            className="hidden"
            onChange={(e) => setFileName(e.target.files?.[0]?.name || '')}
          />
        </div>
      </div>

      {status === 'error' && (
        <p role="alert" className="text-destructive text-sm">{errorMsg}</p>
      )}

      <div className="flex flex-col sm:flex-row gap-4 pt-2">
        <button
          type="submit"
          disabled={status === 'sending'}
          className="flex-1 bg-primary text-primary-foreground font-bold py-3.5 px-8 rounded text-sm uppercase tracking-wider hover:bg-primary/90 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {status === 'sending' ? 'Sending…' : 'Send Enquiry'}
        </button>
        <a
          href="https://wa.me/4407956491594"
          target="_blank"
          rel="noopener noreferrer"
          className="flex-1 flex items-center justify-center gap-2 border border-border text-foreground font-semibold py-3.5 px-8 rounded text-sm hover:border-primary hover:text-primary transition-colors"
        >
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
          </svg>
          Message on WhatsApp
        </a>
      </div>

      {status === 'success' && (
        <div role="status" className="bg-card border border-border text-foreground rounded p-4 text-sm">
          Thank you — we've received your enquiry and will be in touch shortly. For urgent jobs call{' '}
          <strong className="text-primary">01322 222 000 or 01322 222 888 / 01322 222 888 / 07956 491594</strong>.
        </div>
      )}
    </form>
  );
}
