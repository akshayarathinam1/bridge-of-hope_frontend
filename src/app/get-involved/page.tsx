'use client';

import { useState } from 'react';
import Link from 'next/link';
import PageHeader from '@/components/ui/PageHeader';
import SectionLabel from '@/components/ui/SectionLabel';
import PageInfo from '@/components/sections/PageInfo';
import {
  FiUser,
  FiMail,
  FiPhone,
  FiCalendar,
  FiMessageSquare,
  FiCheckCircle,
  FiShield,
  FiSend,
  FiAlertCircle,
  FiHeart,
  FiUsers,
  FiBookOpen,
  FiHome,
  FiActivity,
} from 'react-icons/fi';
import { apiMutate } from '@/lib/api';
import type { InquiryResponse } from '@/types/api';
import { lettersOnly, phoneOnly, PHONE_PATTERN, PHONE_TITLE } from '@/lib/inputFilters';

/* ─── Volunteer areas ─────────────────────────────────────────────────────── */
const AREAS = [
  { value: 'education', label: 'Education', icon: FiBookOpen },
  { value: 'child-care', label: 'Child Care', icon: FiHome },
  { value: 'elderly-care', label: 'Elderly Care', icon: FiHeart },
  { value: 'medical', label: 'Medical Support', icon: FiActivity },
  { value: 'social-service', label: 'Social Service', icon: FiUsers },
  { value: 'general', label: 'General / Any Area', icon: FiUsers },
];

const AVAILABILITY = [
  'Weekday mornings',
  'Weekday afternoons',
  'Weekday evenings',
  'Weekends',
  'Flexible / Anytime',
];

/* ─── Why volunteer ─────────────────────────────────────────────────── */
const WHY_ITEMS = [
  { icon: FiHeart, title: 'Join our first handover day', desc: 'Help the Braille kits and canes reach the children.' },
  { icon: FiBookOpen, title: 'Use a skill you already have', desc: 'Writing, photos, design, driving or Tamil translation.' },
  { icon: FiUsers, title: 'Share the campaign', desc: 'One message to one friend is a real start.' },
];

export default function GetInvolvedPage() {
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    area: '',
    availability: '',
    message: '',
  });

  const set = (field: keyof typeof form) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const subject = `Volunteer Application – ${form.area || 'General'}`;
    const message = [
      form.message,
      `Area of interest: ${form.area || 'Not specified'}`,
      `Availability: ${form.availability || 'Not specified'}`,
    ]
      .filter(Boolean)
      .join('\n\n');

    try {
      const { data, status } = await apiMutate<InquiryResponse>('/inquiries/', {
        full_name: form.name,
        email: form.email,
        phone: form.phone || undefined,
        inquiry_type: 'volunteer',
        subject,
        message,
      });

      if (status === 201 && data.success) {
        setSubmitted(true);
      } else if (status === 429) {
        setError('Too many requests. Please wait a moment and try again.');
      } else {
        setError('Something went wrong. Please try again or email us directly.');
      }
    } catch {
      setError('Could not submit your application. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setSubmitted(false);
    setError('');
    setForm({ name: '', email: '', phone: '', area: '', availability: '', message: '' });
  };

  return (
    <main className="min-h-screen bg-white text-brand-black">
      {/* ── PAGE HEADER ───────────────────────────────────────────────── */}
      <PageHeader
        title="Volunteer with us in Chennai"
        subtitle="Not everyone can give money. Your time matters too. Tell us when you are free and what you are good at, and we will look for a place where it helps."
        breadcrumb="Get Involved"
      />

      <section className="py-16 sm:py-24 bg-white">
        <div className="container-site">
          <div className="max-w-2xl mb-10 sm:mb-14">
            <SectionLabel>Why volunteer with us</SectionLabel>
            <h2 className="text-3xl sm:text-4xl font-semibold text-brand-black tracking-tight leading-tight">
              Make a difference that lasts
            </h2>
          </div>

          <ul className="grid grid-cols-1 sm:grid-cols-3 gap-8 sm:gap-10">
            {WHY_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.title} className="flex gap-4">
                  <Icon className="w-6 h-6 mt-0.5 flex-shrink-0 text-brand-orange" aria-hidden="true" />
                  <div>
                    <h3 className="text-lg font-semibold text-brand-black mb-1">{item.title}</h3>
                    <p className="text-sm sm:text-base text-gray-600 leading-relaxed">{item.desc}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* ── VOLUNTEER FORM ────────────────────────────────────────────── */}
      <section className="py-16 sm:py-24 bg-gray-50/70">
        <div className="container-site max-w-5xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">

            {/* Left — context */}
            <div className="lg:col-span-5">
              <SectionLabel>Apply now</SectionLabel>
              <h2 className="text-3xl sm:text-4xl font-semibold text-brand-black tracking-tight leading-tight mb-3">
                Join our volunteer family
              </h2>
              <p className="text-base sm:text-lg text-gray-600 leading-relaxed mb-8">
                It is a short form. We will reply within 2 working days.
              </p>
              <p className="flex items-start gap-3 pt-6 border-t border-gray-200 text-sm text-gray-600 leading-relaxed">
                <FiShield className="w-5 h-5 flex-shrink-0 text-brand-orange" aria-hidden="true" />
                Your information is kept private and used only to match you with the right volunteer opportunity.
              </p>
            </div>

            {/* Right — form */}
            <div className="lg:col-span-7 bg-white rounded-2xl border border-gray-200 p-5 sm:p-8">
              <h3 className="text-xl font-semibold text-brand-black mb-6">
                Volunteer application
              </h3>

              {submitted ? (
                <div className="py-6 text-center">
                  <div className="w-14 h-14 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
                    <FiCheckCircle className="w-8 h-8 text-green-600" />
                  </div>
                  <h4 className="text-xl font-semibold text-brand-black mb-2">
                    Application received
                  </h4>
                  <p className="text-sm text-gray-600 max-w-sm mx-auto mb-6 leading-relaxed">
                    Thank you. We will contact you at <strong>{form.email}</strong> within 2 working days. Want to help today?
                  </p>
                  <Link href="/donate" className="mb-4 inline-block px-6 py-3 rounded-full bg-brand-red hover:bg-brand-red-dark text-white text-sm font-semibold transition-colors">
                    Choose a gift for a child
                  </Link>
                  <br />
                  <button
                    onClick={handleReset}
                    className="text-sm font-semibold text-brand-black underline underline-offset-4 cursor-pointer"
                  >
                    Send another application
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  {/* Name + Email */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label htmlFor="volunteer-name" className="block text-sm font-semibold text-brand-black mb-2">
                        Full name <span className="text-brand-red">*</span>
                      </label>
                      <div className="relative">
                        <FiUser className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                          id="volunteer-name"
                          type="text" required
                          placeholder="Your full name"
                          value={form.name}
                          onChange={(e) => setForm((f) => ({ ...f, name: lettersOnly(e.target.value) }))}
                          autoComplete="name" maxLength={200}
                          className="w-full pl-10 pr-4 py-3 rounded-lg bg-white border border-gray-300 text-base sm:text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-red/30 focus:border-brand-red transition-all"
                        />
                      </div>
                    </div>
                    <div>
                      <label htmlFor="volunteer-email" className="block text-sm font-semibold text-brand-black mb-2">
                        Email <span className="text-brand-red">*</span>
                      </label>
                      <div className="relative">
                        <FiMail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                          id="volunteer-email"
                          type="email" required
                          placeholder="you@example.com"
                          value={form.email} onChange={set('email')}
                          className="w-full pl-10 pr-4 py-3 rounded-lg bg-white border border-gray-300 text-base sm:text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-red/30 focus:border-brand-red transition-all"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Phone + Availability */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label htmlFor="volunteer-phone" className="block text-sm font-semibold text-brand-black mb-2">
                        Phone number
                      </label>
                      <div className="relative">
                        <FiPhone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                          id="volunteer-phone"
                          type="tel"
                          placeholder="+91 98765 43210"
                          value={form.phone}
                          onChange={(e) => setForm((f) => ({ ...f, phone: phoneOnly(e.target.value) }))}
                          inputMode="tel" autoComplete="tel"
                          pattern={PHONE_PATTERN} title={PHONE_TITLE}
                          className="w-full pl-10 pr-4 py-3 rounded-lg bg-white border border-gray-300 text-base sm:text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-red/30 focus:border-brand-red transition-all"
                        />
                      </div>
                    </div>
                    <div>
                      <label htmlFor="volunteer-availability" className="block text-sm font-semibold text-brand-black mb-2">
                        Availability
                      </label>
                      <div className="relative">
                        <FiCalendar className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                        <select
                          id="volunteer-availability"
                          value={form.availability} onChange={set('availability')}
                          className="w-full pl-10 pr-4 py-3 rounded-lg bg-white border border-gray-300 text-base sm:text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-brand-red/30 focus:border-brand-red transition-all appearance-none"
                        >
                          <option value="">Select availability</option>
                          {AVAILABILITY.map((a) => (
                            <option key={a} value={a}>{a}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* Area of interest */}
                  <div>
                    <p id="volunteer-area" className="block text-sm font-semibold text-brand-black mb-2">
                      Area of interest
                    </p>
                    <div role="group" aria-labelledby="volunteer-area" className="flex flex-wrap gap-2">
                      {AREAS.map((a) => {
                        const Icon = a.icon;
                        const active = form.area === a.value;
                        return (
                          <button
                            key={a.value}
                            type="button"
                            aria-pressed={active}
                            onClick={() => setForm((f) => ({ ...f, area: a.value }))}
                            className={
                              'inline-flex items-center gap-1.5 min-h-11 px-4 py-2 rounded-full text-sm font-semibold border transition-colors cursor-pointer ' +
                              (active
                                ? 'bg-brand-navy border-brand-navy text-white'
                                : 'bg-white border-gray-300 text-gray-700 hover:border-brand-navy hover:text-brand-navy')
                            }
                          >
                            <Icon className="w-4 h-4" aria-hidden="true" />
                            {a.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Message */}
                  <div>
                    <label htmlFor="volunteer-message" className="block text-sm font-semibold text-brand-black mb-2">
                      Why do you want to volunteer?{' '}
                      <span className="text-brand-red">*</span>
                    </label>
                    <div className="relative">
                      <FiMessageSquare className="absolute left-3.5 top-3.5 w-4 h-4 text-gray-400" />
                      <textarea
                        id="volunteer-message"
                        required rows={4} maxLength={5000}
                        placeholder="Tell us about yourself and your motivation to volunteer…"
                        value={form.message} onChange={set('message')}
                        className="w-full pl-10 pr-4 py-3 rounded-lg bg-white border border-gray-300 text-base sm:text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-red/30 focus:border-brand-red transition-all resize-none"
                      />
                    </div>
                  </div>

                  {/* Error */}
                  {error && (
                    <div className="flex items-center gap-2 text-sm text-red-600 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
                      <FiAlertCircle className="w-4 h-4 flex-shrink-0" />
                      <span>{error}</span>
                    </div>
                  )}

                  <button
                    type="submit" disabled={loading}
                    className="inline-flex items-center justify-center gap-2 w-full min-h-[48px] py-3.5 px-6 rounded-full bg-brand-red hover:bg-brand-red-dark text-white font-semibold text-base transition-colors disabled:opacity-70 cursor-pointer"
                  >
                    {loading ? (
                      <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <>
                        <span>Yes, I want to help</span>
                        <FiSend className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      <PageInfo page="get-involved" />
    </main>
  );
}
