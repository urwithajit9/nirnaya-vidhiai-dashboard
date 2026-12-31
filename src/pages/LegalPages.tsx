import { useEffect, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { LandingFooter } from "@/components/LandingFooter";
import { LandingNavbar } from "@/components/LandingNavbar";
import { APP_NAME, CONTACT_EMAIL } from "@/lib/constants";

const UPDATED = "30 December 2026";

const linkStyle = "text-primary underline";
const Email = () => <a href={`mailto:${CONTACT_EMAIL}`} className={linkStyle}>{CONTACT_EMAIL}</a>;

function LegalPage({ title, children }: { title: string; children: ReactNode }) {
  useEffect(() => {
    const previous = document.title;
    document.title = `${title} | ${APP_NAME}`;
    // The footer link is at the bottom of the page the reader came from.
    window.scrollTo(0, 0);
    return () => {
      document.title = previous;
    };
  }, [title]);

  return (
    <div className="min-h-dvh">
      <LandingNavbar />
      <main className="mx-auto max-w-3xl px-4 pb-16 pt-12 sm:px-6 text-muted-foreground leading-relaxed space-y-3 [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-foreground [&_h2]:pt-6 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:space-y-2 [&_strong]:text-foreground">
        <h1 className="text-3xl font-bold text-foreground">{title}</h1>
        <p className="text-sm">Last updated: {UPDATED}</p>
        {children}
      </main>
      <LandingFooter />
    </div>
  );
}

// Keep this in step with what the backend stores (api/models.py) and the services it uses.
export function PrivacyPage() {
  return (
    <LegalPage title="Privacy Policy">
      <p>This page explains what {APP_NAME} (nirnayo.in) stores about you, why, and how to delete it.</p>

      <h2>What we store</h2>
      <ul>
        <li><strong>Your account:</strong> your email address, and your name and picture if you sign in with Google. Our sign-in provider, Clerk, keeps these.</li>
        <li><strong>Your sign-ins:</strong> the device, IP address, approximate location and time. Clerk keeps these to protect your account, and may email you about a sign-in from a new device.</li>
        <li><strong>Your history:</strong> your questions, product descriptions, answers and reports, with the date. We also count your AI requests for the day, to apply the daily limit.</li>
        <li><strong>Your documents:</strong> the text, file name and page count of PDFs you upload. We do not keep the PDF file itself.</li>
        <li><strong>Technical records:</strong> our hosting providers may log details such as your IP address and the time of a request, to run and protect the service.</li>
      </ul>

      <h2>How we use it</h2>
      <ul>
        <li>To sign you in, answer your questions and show your history.</li>
        <li>To prevent misuse and fix problems.</li>
        <li>We do not sell your data, show advertising, or use your questions or documents to train AI models.</li>
      </ul>

      <h2>How the AI uses your text</h2>
      <p>
        Answers come from an open AI model that we run on servers rented from Modal. We do not send your text to a
        separate AI company. Passages from your documents are used only when you turn on "Use my documents", and only for
        your own questions.
      </p>

      <h2>Services that process data for us</h2>
      <ul>
        <li><strong>Clerk:</strong> sign-in and accounts. If you choose Google sign-in, Google is involved too.</li>
        <li><strong>Supabase:</strong> the database, located in the United States.</li>
        <li><strong>Modal:</strong> the servers for the application and the AI model.</li>
        <li><strong>Cloudflare:</strong> the website, visit and speed statistics without cookies, protection against bots, and forwarding of email sent to us.</li>
        <li><strong>Google Fonts:</strong> the website's typeface. Your browser requests it from Google.</li>
      </ul>
      <p>These providers may process your data outside India.</p>

      <h2>Cookies</h2>
      <p>We use cookies and browser storage that are needed to keep you signed in and remember your theme and the menu's state. We do not use advertising or analytics cookies.</p>

      <h2>How long we keep it, and how to delete it</h2>
      <ul>
        <li>We keep your history and documents until you delete them.</li>
        <li>You can delete single items on the History and My Documents pages, or everything in Settings. You can also download your history there.</li>
        <li>Saved answers may quote your documents, so delete your history as well if you want those quotes removed.</li>
        <li>To delete your account, open Settings, then account security. Your history and documents are deleted with it, usually within minutes. You can also email <Email /> from the address you signed up with.</li>
      </ul>

      <h2>Your rights</h2>
      <p>
        You can ask us what we hold about you, and ask us to correct or delete it. For a request or complaint, write
        to <Email />.
      </p>

      <h2>Security</h2>
      <p>
        Connections are encrypted, and each request for private data is limited to the signed-in user. No online service
        is completely secure, so please do not upload documents that you are not allowed to share.
      </p>

      <h2>Children</h2>
      <p>{APP_NAME} is for business use by people aged 18 or over.</p>

      <h2>Changes</h2>
      <p>If we change this policy, we will update this page and the date at the top.</p>
    </LegalPage>
  );
}

export function TermsPage() {
  return (
    <LegalPage title="Terms of Use">
      <p>By using {APP_NAME} (nirnayo.in), you agree to these terms. If you do not agree, please do not use it.</p>

      <h2>Information, not legal advice</h2>
      <p>
        {APP_NAME} helps you find and understand Indian trade rules. It does not give legal, customs or tax advice, and it
        is not a government service. It is not connected with DGFT, CBIC or any other authority.
      </p>

      <h2>Check before you act</h2>
      <ul>
        <li>AI answers and suggested HS codes can be wrong or incomplete.</li>
        <li>Rules change often, and our copy may be out of date.</li>
        <li>Reports do not cover everything. Each one lists what it did not check, such as duty rates.</li>
        <li>Before you import, export or file anything, check the official source or ask a qualified professional. You are responsible for your own filings and decisions.</li>
      </ul>

      <h2>Your account</h2>
      <p>You must be 18 or over. Keep your sign-in details safe, and tell us if you think someone else has used your account.</p>

      <h2>Your documents</h2>
      <p>
        Your documents remain yours. You allow us to process them only to provide the service to you. Upload only documents
        that you have the right to use. Our <Link to="/privacy" className={linkStyle}>Privacy Policy</Link> explains how
        they are stored.
      </p>

      <h2>Fair use</h2>
      <p>Please do not:</p>
      <ul>
        <li>try to reach other people's data or get around limits;</li>
        <li>overload the service or collect its content with automated tools;</li>
        <li>upload harmful or unlawful material;</li>
        <li>present its answers as official decisions.</li>
      </ul>
      <p>We may limit or close accounts that break these rules.</p>

      <h2>Official documents</h2>
      <p>Government notices and schedules belong to their publishers. The version on the official website always takes priority over ours.</p>

      <h2>A beta service</h2>
      <p>
        {APP_NAME} is an early version, provided as it is. It may be slow, change or be unavailable, and we cannot promise
        that it is free of errors. Keep your own copies of anything important.
      </p>

      <h2>Liability</h2>
      <p>
        As far as the law allows, we are not responsible for losses that come from relying on the service, such as
        penalties, delays or lost business. Nothing here removes rights that the law does not allow us to limit.
      </p>

      <h2>Law and changes</h2>
      <p>The laws of India apply to these terms. We may update them, and will change the date at the top when we do.</p>

      <h2>Contact</h2>
      <p>Questions? Write to <Email />.</p>
    </LegalPage>
  );
}
