import { CheckCircle2, Mail, MapPin, Phone, Send } from 'lucide-react';
import { motion } from 'motion/react';
import { FormEvent, useState } from 'react';

type ServiceOption =
  | 'Raw Footage / Editing'
  | '3D Animation'
  | 'Graphic Design'
  | 'Full Production';

const BUDGET_RANGES = ['$5k – $15k', '$15k – $35k', '$35k – $75k', '$75k+'] as const;

export function ContactSection() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [service, setService] = useState<ServiceOption>('Full Production');
  const [budget, setBudget] = useState<string>(BUDGET_RANGES[1]);
  const [details, setDetails] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !details.trim()) {
      setError('Please complete your name, email, and project details.');
      return;
    }
    setError('');
    setSubmitted(true);
  };

  return (
    <section
      id="contact"
      className="relative border-t border-white/[0.08] bg-[#0A0A0A] py-24 lg:py-28"
    >
      <div className="mx-auto max-w-[1440px] px-6 lg:px-10">
        <div className="grid grid-cols-1 items-stretch gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left Column: Direct Studio Contact & Channels */}
          <div className="flex flex-col justify-between lg:col-span-5">
            <div>
              <p
                className="text-xs font-medium tracking-[0.18em] uppercase text-[#FF2A5F]"
                style={{ fontFamily: 'var(--font-mono)' }}
              >
                03 · Booking &amp; Production
              </p>
              <h2
                className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl"
                style={{ fontFamily: 'var(--font-display)', textWrap: 'balance' }}
              >
                Let&apos;s build your next visual milestone.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-zinc-400">
                Share your creative brief, timeline, or raw footage licensing needs. Our
                executive producers respond within one business day.
              </p>

              {/* Direct Contact Rows */}
              <div className="mt-10 space-y-6 border-t border-white/[0.08] pt-8">
                <a
                  href="mailto:hello@kadencestudio.com"
                  className="group flex items-start gap-4 text-left"
                >
                  <span className="mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-[#121214] text-zinc-300 transition-colors group-hover:border-[#FF2A5F] group-hover:text-white">
                    <Mail className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <div className="text-xs text-zinc-400">Direct Email</div>
                    <div className="mt-0.5 text-sm font-medium text-white transition-colors group-hover:text-[#FF2A5F]">
                      hello@kadencestudio.com
                    </div>
                  </div>
                </a>

                <a
                  href="tel:+13105550194"
                  className="group flex items-start gap-4 text-left"
                >
                  <span className="mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-[#121214] text-zinc-300 transition-colors group-hover:border-[#FF2A5F] group-hover:text-white">
                    <Phone className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <div className="text-xs text-zinc-400">Phone / WhatsApp</div>
                    <div className="mt-0.5 text-sm font-medium text-white tabular-nums transition-colors group-hover:text-[#FF2A5F]">
                      +1 (310) 555-0194
                    </div>
                  </div>
                </a>

                <div className="flex items-start gap-4">
                  <span className="mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-[#121214] text-zinc-300">
                    <MapPin className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <div className="text-xs text-zinc-400">Studio Locations</div>
                    <div className="mt-0.5 text-sm font-medium text-white">
                      742 Mateo St, Arts District, Los Angeles
                    </div>
                    <div className="text-xs text-zinc-400">
                      Shoreditch, London · Shibuya, Tokyo
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Social Media Links */}
            <div className="mt-10 border-t border-white/[0.08] pt-8">
              <div className="text-xs text-zinc-400">Follow the studio</div>
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <a
                  href="https://instagram.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="KADENCE on Instagram"
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-white/10 bg-[#121214] px-4 py-2 text-xs font-medium text-zinc-200 transition-colors hover:border-[#FF2A5F] hover:text-white"
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                    <rect x="2" y="2" width="20" height="20" rx="5" />
                    <circle cx="12" cy="12" r="4" />
                    <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
                  </svg>
                  <span>Instagram</span>
                </a>

                <a
                  href="https://youtube.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="KADENCE on YouTube"
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-white/10 bg-[#121214] px-4 py-2 text-xs font-medium text-zinc-200 transition-colors hover:border-[#FF2A5F] hover:text-white"
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                    <rect x="2" y="5" width="20" height="14" rx="4" />
                    <polygon points="10,9 16,12 10,15" fill="currentColor" stroke="none" />
                  </svg>
                  <span>YouTube</span>
                </a>

                <a
                  href="https://behance.net"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="KADENCE on Behance"
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-white/10 bg-[#121214] px-4 py-2 text-xs font-medium text-zinc-200 transition-colors hover:border-[#FF2A5F] hover:text-white"
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                    <path d="M3 7h5a3 3 0 0 1 0 6H3V7z" />
                    <path d="M3 13h5.5a3 3 0 0 1 0 6H3v-6z" />
                    <path d="M14 14h7a3.5 3.5 0 0 0-7 0z" />
                    <path d="M14 14a3.5 3.5 0 0 0 6.2 2.2" />
                    <line x1="15.5" y1="8.5" x2="19.5" y2="8.5" />
                  </svg>
                  <span>Behance</span>
                </a>
              </div>
            </div>
          </div>

          {/* Right Column: Interactive Project Inquiry Form */}
          <div className="flex flex-col justify-center rounded-2xl border border-white/[0.08] bg-[#121214] p-6 sm:p-10 lg:col-span-7">
            {submitted ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="flex flex-col items-start py-8"
              >
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[#FF2A5F]/15 text-[#FF2A5F]">
                  <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
                </div>
                <h3
                  className="mt-5 text-2xl font-bold text-white"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  Project brief received.
                </h3>
                <p className="mt-2 max-w-md text-sm leading-relaxed text-zinc-300">
                  Thank you, <span className="font-semibold text-white">{name}</span>. Our
                  production desk has logged your <span className="text-white">{service}</span>{' '}
                  inquiry ({budget}) and will reply to <span className="text-white">{email}</span>{' '}
                  within 24 hours.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setDetails('');
                  }}
                  className="mt-7 inline-flex min-h-[42px] items-center justify-center rounded-lg border border-white/15 bg-[#18181c] px-5 py-2 text-xs font-semibold text-white transition-colors hover:border-white/35 cursor-pointer"
                >
                  Send Another Inquiry
                </button>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-6">
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-xs font-medium text-zinc-300"
                    >
                      Name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Alex Mercer"
                      className="mt-2 block w-full rounded-lg border border-white/10 bg-[#0A0A0A] px-4 py-3 text-sm text-white placeholder-zinc-500 transition-colors focus:border-[#FF2A5F] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-xs font-medium text-zinc-300"
                    >
                      Email
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="alex@studio.com"
                      className="mt-2 block w-full rounded-lg border border-white/10 bg-[#0A0A0A] px-4 py-3 text-sm text-white placeholder-zinc-500 transition-colors focus:border-[#FF2A5F] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="contact-service"
                      className="block text-xs font-medium text-zinc-300"
                    >
                      Service Needed
                    </label>
                    <select
                      id="contact-service"
                      value={service}
                      onChange={(e) => setService(e.target.value as ServiceOption)}
                      className="mt-2 block w-full rounded-lg border border-white/10 bg-[#0A0A0A] px-4 py-3 text-sm text-white transition-colors focus:border-[#FF2A5F] focus:outline-none cursor-pointer"
                    >
                      <option value="Raw Footage / Editing">Raw Footage / Editing</option>
                      <option value="3D Animation">3D Animation</option>
                      <option value="Graphic Design">Graphic Design</option>
                      <option value="Full Production">Full Production</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-budget"
                      className="block text-xs font-medium text-zinc-300"
                    >
                      Budget Range
                    </label>
                    <select
                      id="contact-budget"
                      value={budget}
                      onChange={(e) => setBudget(e.target.value)}
                      className="mt-2 block w-full rounded-lg border border-white/10 bg-[#0A0A0A] px-4 py-3 text-sm text-white transition-colors focus:border-[#FF2A5F] focus:outline-none cursor-pointer"
                    >
                      {BUDGET_RANGES.map((range) => (
                        <option key={range} value={range}>
                          {range}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-details"
                    className="block text-xs font-medium text-zinc-300"
                  >
                    Project Details
                  </label>
                  <textarea
                    id="contact-details"
                    rows={4}
                    required
                    value={details}
                    onChange={(e) => setDetails(e.target.value)}
                    placeholder="Tell us about your deliverables, target launch window, or footage requirements..."
                    className="mt-2 block w-full resize-y rounded-lg border border-white/10 bg-[#0A0A0A] px-4 py-3 text-sm text-white placeholder-zinc-500 transition-colors focus:border-[#FF2A5F] focus:outline-none"
                  />
                </div>

                {error && (
                  <p role="alert" className="text-xs font-medium text-[#FF2A5F]">
                    {error}
                  </p>
                )}

                <div className="flex items-center justify-between pt-1">
                  <span className="text-xs text-zinc-500">
                    NDA-ready production workflow
                  </span>
                  <button
                    type="submit"
                    className="inline-flex min-h-[46px] items-center gap-2.5 rounded-lg bg-[#FF2A5F] px-6 py-3 text-sm font-semibold text-white shadow-[0_0_24px_rgba(255,42,95,0.38)] transition-all duration-150 hover:bg-[#ff4070] hover:shadow-[0_0_32px_rgba(255,42,95,0.55)] active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>Submit Brief</span>
                    <Send className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
