import { useState } from 'react';
import { Cookie, Mail, Send } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { usePlatform } from '../context/PlatformContext';

type LegalSlug =
  | 'about'
  | 'contact'
  | 'privacy-policy'
  | 'terms'
  | 'disclaimer'
  | 'cookie-policy';

export function LegalPage({ page }: { page: LegalSlug }) {
  const { lang } = usePlatform();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [contactStatus, setContactStatus] = useState('');

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      setContactStatus(lang === 'hi' ? 'कृपया सभी फ़ील्ड भरें।' : 'Please fill in all fields.');
      return;
    }
    const subject = encodeURIComponent(`Festival Wisher Message from ${name.trim()}`);
    const body = encodeURIComponent(`Name: ${name.trim()}\nEmail: ${email.trim()}\n\n${message.trim()}`);
    window.location.href = `mailto:panku20002@gmail.com?subject=${subject}&body=${body}`;
    setContactStatus(
      lang === 'hi'
        ? 'आपका ईमेल ऐप खुल रहा है (panku20002@gmail.com)।'
        : 'Opening your email app addressed to panku20002@gmail.com.'
    );
  };

  if (page === 'about') {
    return (
      <div className="mx-auto max-w-3xl px-5 py-14 space-y-5">
        <SeoHead
          title="About Us | Festival Wisher"
          description="Learn about Festival Wisher, a free bilingual festival entertainment platform created by Pankaj Yadav."
          path="/about"
        />
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#14221A] dark:text-[#F8F5EE]">
          About Festival Wisher
        </h1>
        <p className="text-base leading-relaxed text-[#43574B] dark:text-[#C2D1C5]">
          <strong>Festival Wisher</strong> (public display name: <strong>मेरी तरफ से Pankaj Yadav</strong>) is a year-round bilingual (Hindi + English) festival entertainment platform created by <strong>Pankaj Yadav</strong>.
        </p>
        <p className="text-base leading-relaxed text-[#43574B] dark:text-[#C2D1C5]">
          Our mission is simple: help friends and families celebrate every season with original short stories, verified festival dates, creative DIY and decoration guides, free personalized greeting cards, interactive family-friendly mini-games, and playful surprises.
        </p>
        <p className="text-base leading-relaxed text-[#43574B] dark:text-[#C2D1C5]">
          Everything on this website is free to browse and designed without paywalls, login barriers, or misleading claims. For feedback, suggestions, or corrections, reach out anytime at{' '}
          <a href="mailto:panku20002@gmail.com" className="underline text-[#B45309] dark:text-[#EAB308]">
            panku20002@gmail.com
          </a>
          .
        </p>
      </div>
    );
  }

  if (page === 'contact') {
    return (
      <div className="mx-auto max-w-3xl px-5 py-14">
        <SeoHead
          title="Contact Us | Festival Wisher"
          description="Contact Pankaj Yadav for suggestions, festival content requests, or inquiries regarding Festival Wisher."
          path="/contact"
        />
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#14221A] dark:text-[#F8F5EE]">
          Contact Us
        </h1>
        <p className="mt-2 text-base text-[#43574B] dark:text-[#C2D1C5]">
          Owner: <strong>Pankaj Yadav</strong> · Direct Email:{' '}
          <a href="mailto:panku20002@gmail.com" className="inline-flex items-center gap-1 underline text-[#B45309] dark:text-[#EAB308]">
            <Mail className="h-4 w-4" /> panku20002@gmail.com
          </a>
        </p>

        <form
          onSubmit={handleContactSubmit}
          className="mt-8 space-y-4 rounded-2xl border border-[#14221A]/12 dark:border-[#F8F5EE]/12 bg-white dark:bg-[#0E1E15] p-6"
        >
          <div>
            <label htmlFor="c-name" className="block text-sm font-medium text-[#14221A] dark:text-[#F8F5EE]">
              Your Name
            </label>
            <input
              id="c-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1.5 w-full min-h-[42px] rounded-xl border border-[#14221A]/15 dark:border-[#F8F5EE]/15 bg-[#F7F4EE] dark:bg-[#060D09] px-4 text-sm text-[#14221A] dark:text-[#F8F5EE]"
            />
          </div>
          <div>
            <label htmlFor="c-email" className="block text-sm font-medium text-[#14221A] dark:text-[#F8F5EE]">
              Your Email
            </label>
            <input
              id="c-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1.5 w-full min-h-[42px] rounded-xl border border-[#14221A]/15 dark:border-[#F8F5EE]/15 bg-[#F7F4EE] dark:bg-[#060D09] px-4 text-sm text-[#14221A] dark:text-[#F8F5EE]"
            />
          </div>
          <div>
            <label htmlFor="c-msg" className="block text-sm font-medium text-[#14221A] dark:text-[#F8F5EE]">
              Message
            </label>
            <textarea
              id="c-msg"
              required
              rows={5}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#14221A]/15 dark:border-[#F8F5EE]/15 bg-[#F7F4EE] dark:bg-[#060D09] p-4 text-sm text-[#14221A] dark:text-[#F8F5EE]"
            />
          </div>
          <button
            type="submit"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#DC2626] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#B91C1C] cursor-pointer"
          >
            <Send className="h-4 w-4" />
            Send via Email App
          </button>
          <p className="text-xs text-[#43574B] dark:text-[#C2D1C5]">
            This site does not store contact form submissions on a third-party server; submitting opens your email app directly to panku20002@gmail.com.
          </p>
          {contactStatus && <p className="text-xs font-medium text-[#B45309] dark:text-[#EAB308]">{contactStatus}</p>}
        </form>
      </div>
    );
  }

  if (page === 'privacy-policy') {
    return (
      <div className="mx-auto max-w-3xl px-5 py-14 space-y-5 text-[#43574B] dark:text-[#C2D1C5]">
        <SeoHead
          title="Privacy Policy | Festival Wisher"
          description="Privacy policy explaining local storage, cookies, future Google AdSense advertising vendors, and visitor privacy at Festival Wisher."
          path="/privacy-policy"
        />
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#14221A] dark:text-[#F8F5EE]">
          Privacy Policy
        </h1>
        <p className="text-xs">Effective Date: December 2026 · Owner: Pankaj Yadav</p>

        <h2 className="font-display text-xl font-bold text-[#14221A] dark:text-[#F8F5EE]">1. Information We Collect</h2>
        <p className="text-sm leading-relaxed">
          Festival Wisher does not require visitor registration, logins, or collection of sensitive personal data. Any optional recipient name typed into greeting cards or surprise links stays solely in your browser and URL query parameter unless you choose to share it.
        </p>

        <h2 className="font-display text-xl font-bold text-[#14221A] dark:text-[#F8F5EE]">2. Local Storage &amp; Cookies</h2>
        <p className="text-sm leading-relaxed">
          We store basic preferences inside your browser’s localStorage—including your chosen theme (light/dark), language (Hindi/English), bookmarked stories, mini-game best scores, and cookie consent choice.
        </p>

        <h2 className="font-display text-xl font-bold text-[#14221A] dark:text-[#F8F5EE]">3. Advertising &amp; Google AdSense</h2>
        <p className="text-sm leading-relaxed">
          No third-party advertising scripts are loaded unless the site owner configures and enables a valid Google AdSense publisher ID. If Google AdSense is enabled in the future, Google and its third-party vendors may use cookies to serve ads based on a visitor’s prior visits to this or other websites. Visitors may opt out of personalized advertising by visiting Google Ads Settings.
        </p>

        <h2 className="font-display text-xl font-bold text-[#14221A] dark:text-[#F8F5EE]">4. Analytics</h2>
        <p className="text-sm leading-relaxed">
          Third-party analytics tracking is not currently enabled on Festival Wisher. Should analytics be added later, this Privacy Policy will be updated to explain what aggregate metrics are measured.
        </p>

        <h2 className="font-display text-xl font-bold text-[#14221A] dark:text-[#F8F5EE]">5. Data Retention &amp; Contact</h2>
        <p className="text-sm leading-relaxed">
          Browser preferences remain until you clear your site data. Emails sent voluntarily to{' '}
          <a href="mailto:panku20002@gmail.com" className="underline text-[#B45309] dark:text-[#EAB308]">
            panku20002@gmail.com
          </a>{' '}
          are used solely to reply to your inquiry.
        </p>
      </div>
    );
  }

  if (page === 'terms') {
    return (
      <div className="mx-auto max-w-3xl px-5 py-14 space-y-5 text-[#43574B] dark:text-[#C2D1C5]">
        <SeoHead
          title="Terms and Conditions | Festival Wisher"
          description="Terms of use for reading stories, sharing wishes, and playing free games on Festival Wisher."
          path="/terms"
        />
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#14221A] dark:text-[#F8F5EE]">
          Terms and Conditions
        </h1>
        <p className="text-sm leading-relaxed">
          By accessing Festival Wisher (owned by Pankaj Yadav), you agree to use the website lawfully and respectfully for personal entertainment and sharing with friends and family.
        </p>
        <p className="text-sm leading-relaxed">
          Original stories, articles, UI design, and generated greeting card templates may be shared freely via links or downloaded cards for non-commercial personal greetings, without republishing entire article archives as your own site.
        </p>
        <p className="text-sm leading-relaxed">
          All mini-games are strictly for casual entertainment and carry no cash value, prizes, or gambling features.
        </p>
        <p className="text-sm leading-relaxed">
          Questions regarding these terms may be sent to{' '}
          <a href="mailto:panku20002@gmail.com" className="underline text-[#B45309] dark:text-[#EAB308]">
            panku20002@gmail.com
          </a>.
        </p>
      </div>
    );
  }

  if (page === 'disclaimer') {
    return (
      <div className="mx-auto max-w-3xl px-5 py-14 space-y-5 text-[#43574B] dark:text-[#C2D1C5]">
        <SeoHead
          title="Disclaimer | Festival Wisher"
          description="General entertainment and informational disclaimer for Festival Wisher."
          path="/disclaimer"
        />
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#14221A] dark:text-[#F8F5EE]">
          Disclaimer
        </h1>
        <p className="text-sm leading-relaxed">
          Content on Festival Wisher is published in good faith for general entertainment, inspiration, and cultural awareness.
        </p>
        <p className="text-sm leading-relaxed">
          Festival dates determined by lunar calendars or moon sightings (such as Diwali, Holi, Raksha Bandhan, and Eid) can vary slightly by region and local panchang/announcements. Visitors should confirm exact local observances.
        </p>
        <p className="text-sm leading-relaxed">
          DIY, craft, and safety articles offer general household tips only; children should always be supervised by adults when handling scissors, warm surfaces, or open lamps.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-5 py-14 space-y-5 text-[#43574B] dark:text-[#C2D1C5]">
      <SeoHead
        title="Cookie Policy | Festival Wisher"
        description="Learn how Festival Wisher uses browser local storage and cookie consent controls."
        path="/cookie-policy"
      />
      <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#14221A] dark:text-[#F8F5EE]">
        Cookie Policy
      </h1>
      <p className="text-sm leading-relaxed">
        Festival Wisher uses lightweight browser storage solely to remember essential preferences: dark/light theme, Hindi/English language choice, saved story bookmarks, mini-game best scores, and your consent preference.
      </p>
      <p className="text-sm leading-relaxed">
        If future advertising services (such as Google AdSense) are enabled after publisher approval, advertising cookies may be placed in accordance with your consent choices and applicable law.
      </p>
      <button
        type="button"
        onClick={() => window.dispatchEvent(new Event('cm:open-cookie-consent'))}
        className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#EAB308] px-5 py-2 text-sm font-semibold text-[#060D09] hover:bg-[#FACC15] cursor-pointer"
      >
        <Cookie className="h-4 w-4" />
        Update Cookie Preferences
      </button>
    </div>
  );
}
