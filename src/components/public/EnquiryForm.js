'use client';

import { useState } from 'react';
import { CheckCircle2, Loader2, Send } from 'lucide-react';
import { useToast } from '@/components/ui/ToastProvider';

export function EnquiryForm({
  type = 'contact',
  submitLabel = 'Send Message',
  successTitle = 'Thank you for reaching out',
  successText = 'Our team has received your submission and will connect with you shortly.',
  extraFields = [],
  defaultSubject = '',
}) {
  const { toast } = useToast();
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    subject: defaultSubject,
    message: '',
    metadata: {},
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const setField = (key, val) => setForm((prev) => ({ ...prev, [key]: val }));
  const setMeta = (key, val) =>
    setForm((prev) => ({ ...prev, metadata: { ...prev.metadata, [key]: val } }));

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type,
          name: form.name,
          email: form.email,
          phone: form.phone,
          subject: form.subject,
          message: form.message,
          metadata: form.metadata,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error || 'Please review your entries and try again.', 'error');
        return;
      }
      setSubmitted(true);
      toast(data.message || 'Submitted successfully.');
    } catch {
      toast('Network error. Please try again in a moment.', 'error');
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <div className="rounded-3xl border border-forest-200 bg-forest-50 p-8 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-forest-700 text-cream-50">
          <CheckCircle2 className="h-7 w-7" />
        </div>
        <h3 className="mt-4 font-display text-2xl font-medium text-forest-900">{successTitle}</h3>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-forest-800/80">
          {successText}
        </p>
        <button
          type="button"
          onClick={() => {
            setSubmitted(false);
            setForm({ name: '', email: '', phone: '', subject: defaultSubject, message: '', metadata: {} });
          }}
          className="btn-secondary mt-6"
        >
          Submit Another Request
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label className="label-editorial">Full Name *</label>
          <input
            type="text"
            required
            value={form.name}
            onChange={(e) => setField('name', e.target.value)}
            placeholder="Your full name"
            className="input-editorial"
          />
        </div>
        <div>
          <label className="label-editorial">Phone / WhatsApp *</label>
          <input
            type="tel"
            required
            value={form.phone}
            onChange={(e) => setField('phone', e.target.value)}
            placeholder="+91 XXXXX XXXXX"
            className="input-editorial"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label className="label-editorial">Email Address</label>
          <input
            type="email"
            value={form.email}
            onChange={(e) => setField('email', e.target.value)}
            placeholder="you@example.com"
            className="input-editorial"
          />
        </div>
        <div>
          <label className="label-editorial">Subject</label>
          <input
            type="text"
            value={form.subject}
            onChange={(e) => setField('subject', e.target.value)}
            placeholder="How can we connect?"
            className="input-editorial"
          />
        </div>
      </div>

      {extraFields.length > 0 && (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          {extraFields.map((field) => (
            <div key={field.key} className={field.fullWidth ? 'sm:col-span-2' : ''}>
              <label className="label-editorial">
                {field.label} {field.required ? '*' : ''}
              </label>
              {field.type === 'select' ? (
                <select
                  required={field.required}
                  value={form.metadata[field.key] || ''}
                  onChange={(e) => setMeta(field.key, e.target.value)}
                  className="input-editorial"
                >
                  <option value="">Select an option</option>
                  {field.options.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type={field.type || 'text'}
                  required={field.required}
                  value={form.metadata[field.key] || ''}
                  onChange={(e) => setMeta(field.key, e.target.value)}
                  placeholder={field.placeholder || ''}
                  className="input-editorial"
                />
              )}
            </div>
          ))}
        </div>
      )}

      <div>
        <label className="label-editorial">
          {type === 'rescue_request' ? 'Condition & Rescue Details *' : 'Message *'}
        </label>
        <textarea
          rows={5}
          required
          value={form.message}
          onChange={(e) => setField('message', e.target.value)}
          placeholder={
            type === 'rescue_request'
              ? 'Describe the animal’s injury or distress, exact landmark, and whether someone can stay nearby.'
              : 'Tell us how you would like to help or what you need.'
          }
          className="input-editorial resize-y"
        />
      </div>

      <button type="submit" disabled={submitting} className="btn-primary w-full justify-center py-3.5 sm:w-auto sm:px-8">
        {submitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Submitting...
          </>
        ) : (
          <>
            <Send className="h-4 w-4" />
            {submitLabel}
          </>
        )}
      </button>
    </form>
  );
}
