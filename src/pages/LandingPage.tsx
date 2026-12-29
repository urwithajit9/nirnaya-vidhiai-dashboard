import { Show } from "@clerk/react";
import { ArrowRight, BookOpenText, FileSearch, FolderLock, Landmark, MessagesSquare, PackageSearch, ScrollText, ShieldCheck, Stamp } from "lucide-react";
import { Link } from "react-router-dom";
import { HsCode } from "@/components/HsCode";
import { LandingFooter } from "@/components/LandingFooter";
import { LandingNavbar } from "@/components/LandingNavbar";
import { StatusBadge } from "@/components/PolicyBadge";
import { Button } from "@/components/ui/button";

const DOCUMENTS = [
  { icon: BookOpenText, name: "Foreign Trade Policy 2023" },
  { icon: ScrollText, name: "Handbook of Procedures" },
  { icon: Landmark, name: "ITC (HS) import and export schedules" },
  { icon: Stamp, name: "DGFT notifications, circulars and public notices" },
  { icon: FileSearch, name: "Customs Manual" },
];

const STEPS = [
  { icon: MessagesSquare, title: "Ask in your own words", text: "Type a question, a product description or an HS code." },
  { icon: FileSearch, title: "It reads the official text", text: "Nirnayo finds the matching passages and schedule entries before the AI writes anything." },
  { icon: ShieldCheck, title: "Check the source yourself", text: "Each source shows its document, date and page, with a link to the official PDF where there is one." },
];

const TOOLS = [
  { icon: PackageSearch, to: "/hs-explorer", title: "HS codes", text: "Describe a product and compare the closest eight-digit codes, each with its policy status and conditions." },
  { icon: Stamp, to: "/compliance", title: "Compliance report", text: "One page for one product: official status, conditions, the notification behind it, and a list of what was not checked." },
  { icon: FolderLock, to: "/documents", title: "Your own documents", text: "Add a contract, invoice or licence as a PDF and ask about it. Only your account can use it." },
];

const FAQ = [
  { q: "Can I rely on an answer?", a: "Use it to find the right rule quickly, then check the source. The policy status comes straight from the official schedule, but the explanation is written by AI and can be wrong. Confirm important decisions with a qualified professional." },
  { q: "How current is the data?", a: "A job checks the DGFT website every day and loads new notices and policy changes. The app shows the date of the newest document it holds." },
  { q: "Does it cover duty rates?", a: "Not yet. Customs duty, GST and cess rates are not included, and every compliance report says so." },
  { q: "What happens to my questions and files?", a: "Your questions are saved in your history, and you can delete them at any time. We keep the text of your PDFs, not the files, and nothing is used to train AI models." },
];

/** A real case, checked against the circular. Update it if the policy for this code changes. */
function ExampleAnswer() {
  return (
    <figure className="surface mx-auto w-full max-w-2xl overflow-hidden text-left shadow-xl shadow-foreground/5 dark:shadow-black/40">
      <figcaption className="border-b border-border bg-muted/50 px-5 py-2.5 text-xs font-semibold text-muted-foreground">Example, as of 29 December 2026</figcaption>
      <div className="space-y-5 p-5">
        <p className="ml-auto w-fit rounded-2xl rounded-br-md bg-muted px-4 py-2.5 text-[15px]">Can I import silver under 71069221?</p>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <HsCode code="71069221" className="text-lg" />
          <StatusBadge status="restricted" />
        </div>
        <p className="text-[15px] leading-relaxed">
          Yes, but only with a valid Import Authorisation from DGFT, except for the imports exempted under Policy Condition No. 7 of Chapter 71.
        </p>
        <ul className="flex flex-wrap gap-2 text-xs">
          <li className="flex min-w-0 items-center gap-2 rounded-lg bg-citation px-2.5 py-1.5">
            <span className="font-mono font-semibold text-primary">1</span>
            <span className="truncate font-semibold">Policy Circular No. 02/2026-27</span>
            <span className="shrink-0 text-muted-foreground">p. 1 · 09 Oct 2026</span>
          </li>
        </ul>
      </div>
    </figure>
  );
}

export default function LandingPage() {
  return (
    <div className="min-h-dvh">
      <LandingNavbar />
      <main>
        <section className="relative isolate px-4 pb-14 pt-14 sm:px-6 sm:pt-20">
          <div aria-hidden="true" className="ledger absolute inset-0 -z-10" />
          <div className="mx-auto max-w-4xl text-center">
            <h1 className="text-4xl font-extrabold leading-[1.08] sm:text-6xl">Indian trade rules, answered from the official text</h1>
            <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              Ask about an HS code or an import or export rule. Nirnayo answers in plain words and shows the document, date and page behind it.
            </p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <Show when="signed-in">
                <Button asChild size="lg"><Link to="/chat">Ask a question<ArrowRight /></Link></Button>
              </Show>
              <Show when="signed-out">
                <Button asChild size="lg"><Link to="/sign-up">Get started<ArrowRight /></Link></Button>
              </Show>
              <Button asChild variant="outline" size="lg"><a href="#how">See how it works</a></Button>
            </div>
          </div>
          <div className="mt-12"><ExampleAnswer /></div>
        </section>

        <section aria-labelledby="documents" className="border-y border-border bg-card px-4 py-8 sm:px-6">
          <div className="mx-auto max-w-6xl">
            <h2 id="documents" className="text-center text-sm font-semibold text-muted-foreground">Answers are based on these official documents</h2>
            <ul className="mt-5 flex flex-wrap justify-center gap-x-8 gap-y-3 text-sm font-semibold">
              {DOCUMENTS.map((doc) => (
                <li key={doc.name} className="flex items-center gap-2"><doc.icon className="size-4 shrink-0 text-primary" />{doc.name}</li>
              ))}
            </ul>
          </div>
        </section>

        <section id="how" className="scroll-mt-16 px-4 py-16 sm:px-6 sm:py-20">
          <div className="mx-auto max-w-6xl">
            <h2 className="text-2xl font-bold sm:text-4xl">How an answer is made</h2>
            <ol className="mt-10 grid gap-8 md:grid-cols-3">
              {STEPS.map((step, index) => (
                <li key={step.title} className="border-t-2 border-foreground pt-5">
                  <div className="flex items-center justify-between">
                    <step.icon className="size-6 text-primary" />
                    <span className="font-mono text-sm text-muted-foreground">{index + 1}</span>
                  </div>
                  <h3 className="mt-4 text-lg font-bold">{step.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{step.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="px-4 pb-16 sm:px-6 sm:pb-20">
          <div className="mx-auto max-w-6xl">
            <h2 className="text-2xl font-bold sm:text-4xl">More than a chat box</h2>
            <ul className="surface mt-8 divide-y divide-border">
              {TOOLS.map((tool) => (
                <li key={tool.to}>
                  <Link to={tool.to} className="group grid gap-x-6 gap-y-1.5 p-5 transition-colors hover:bg-muted/50 focus-visible:ring-inset focus-visible:ring-offset-0 sm:p-6 md:grid-cols-[16rem_1fr_auto] md:items-center">
                    <span className="flex items-center gap-3 text-lg font-bold"><tool.icon className="size-5 text-primary" />{tool.title}</span>
                    <span className="text-sm leading-relaxed text-muted-foreground">{tool.text}</span>
                    <ArrowRight className="hidden size-5 text-muted-foreground transition-transform group-hover:translate-x-1 md:block" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="px-4 pb-20 sm:px-6">
          <div className="mx-auto grid max-w-6xl gap-8 md:grid-cols-[1fr_2fr]">
            <h2 className="text-2xl font-bold sm:text-4xl">Before you rely on it</h2>
            <div className="divide-y divide-border border-y border-border">
              {FAQ.map((item) => (
                <details key={item.q} className="py-4">
                  <summary className="font-semibold">{item.q}</summary>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </main>
      <LandingFooter />
    </div>
  );
}
