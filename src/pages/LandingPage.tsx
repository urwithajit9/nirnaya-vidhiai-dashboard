import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import {
  MessageSquare,
  Search,
  Shield,
  Database,
  Lock,
  Zap,
  ArrowRight,
  Brain,
  Layers,
  FileText,
  Globe,
  ChevronRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { SignedIn, SignedOut } from "@clerk/clerk-react";
import { LandingNavbar } from "@/components/LandingNavbar";
import { LandingFooter } from "@/components/LandingFooter";
import { APP_NAME } from "@/lib/constants";

const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.08 } } };
const item = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } };

const features = [
  { icon: MessageSquare, title: "AI Legal Chat Assistant", desc: "Ask complex trade policy questions and receive structured, citation-backed answers powered by RAG." },
  { icon: Search, title: "HS Code Explorer", desc: "AI-suggested HS classifications with policy status, policy conditions and reasoning." },
  { icon: Globe, title: "Public Knowledge Base", desc: "Search the Foreign Trade Policy, Handbook of Procedures, Customs Manual and recent DGFT notifications, circulars and public notices." },
  { icon: Brain, title: "Semantic Search", desc: "Vector-powered similarity search that understands context, not just keywords." },
  { icon: Lock, title: "Secure Authentication", desc: "Sign-in through Clerk, with every AI request verified." },
];

const steps = [
  { num: "01", title: "Ask", desc: "Ask a question about trade policy or HS codes.", icon: FileText },
  { num: "02", title: "Embedding Generation", desc: "Your question is converted into a vector that captures its meaning.", icon: Layers },
  { num: "03", title: "Vector Search", desc: "Your query is matched against the knowledge base using cosine similarity for relevant retrieval.", icon: Search },
  { num: "04", title: "LLM Reasoning", desc: "Retrieved context is fed to the language model for structured, accurate response generation.", icon: Brain },
  { num: "05", title: "Cited Response", desc: "You receive an answer with the document, date and page behind each source.", icon: Shield },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      <LandingNavbar />

      {/* Hero */}
      <section className="relative overflow-hidden pt-32 pb-20 px-6">
        <div className="absolute inset-0 mesh-gradient opacity-60" />
        <motion.div variants={container} initial="hidden" animate="show" className="relative max-w-5xl mx-auto text-center">
          <motion.div variants={item} className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-primary/20 bg-primary/5 text-primary text-xs font-medium mb-8">
            <Zap className="w-3.5 h-3.5" />
            Powered by Retrieval-Augmented Generation
          </motion.div>

          <motion.h1 variants={item} className="text-5xl md:text-7xl font-extrabold tracking-tight mb-6">
            <span className="text-gradient">{APP_NAME}</span>
          </motion.h1>

          <motion.p variants={item} className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
            AI assistant for HS codes and Indian trade policy, with answers from official documents and the source behind each one.
          </motion.p>

          <motion.div variants={item} className="flex flex-wrap justify-center gap-4">
            <SignedIn>
              <Button asChild size="lg" className="rounded-xl glow-primary px-8 h-12 text-sm font-semibold">
                <Link to="/chat"><MessageSquare className="w-4 h-4 mr-2" />Start Chat</Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="rounded-xl border-primary/30 text-primary hover:bg-primary/10 px-8 h-12 text-sm">
                <Link to="/hs-explorer"><Search className="w-4 h-4 mr-2" />Explore HS Codes</Link>
              </Button>
            </SignedIn>
            <SignedOut>
              <Button asChild size="lg" className="rounded-xl glow-primary px-8 h-12 text-sm font-semibold">
                <Link to="/sign-in">Get Started <ArrowRight className="w-4 h-4 ml-2" /></Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="rounded-xl border-primary/30 text-primary hover:bg-primary/10 px-8 h-12 text-sm">
                <a href="#features">Learn More</a>
              </Button>
            </SignedOut>
          </motion.div>
        </motion.div>
      </section>

      {/* About */}
      <section className="py-20 px-6">
        <div className="max-w-4xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="glass-card p-8 md:p-12">
            <h2 className="text-3xl font-bold text-foreground mb-6">What is Nirnayo?</h2>
            <div className="space-y-4 text-muted-foreground leading-relaxed">
              <p>
                <strong className="text-foreground">Nirnayo</strong> is an AI-powered trade compliance workstation built for importers, exporters, customs brokers, and trade compliance professionals. It provides instant, citation-backed answers to complex regulatory questions.
              </p>
              <p>
                At its core, Nirnayo uses <strong className="text-foreground">Retrieval-Augmented Generation (RAG)</strong> — a technique that combines vector similarity search with large language model reasoning. Instead of relying solely on an LLM's training data, Nirnayo retrieves the most relevant regulatory documents, circulars, and HS code data before generating its response.
              </p>
              <p>
                It searches the <strong className="text-foreground">Foreign Trade Policy, Handbook of Procedures, Customs Manual</strong> and recent DGFT notifications, circulars and public notices, and shows the document, date and page behind each answer.
              </p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 px-6">
        <div className="max-w-5xl mx-auto">
          <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} className="text-center mb-16">
            <h2 className="text-3xl font-bold text-foreground mb-3">How It Works</h2>
            <p className="text-muted-foreground">From question to citation-backed answer in seconds</p>
          </motion.div>
          <div className="space-y-4">
            {steps.map((step, i) => (
              <motion.div
                key={step.num}
                initial={{ opacity: 0, x: i % 2 === 0 ? -20 : 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="glass-card p-6 flex items-start gap-5"
              >
                <div className="w-12 h-12 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0">
                  <span className="text-primary font-bold text-sm">{step.num}</span>
                </div>
                <div className="flex-1">
                  <h3 className="text-foreground font-semibold mb-1">{step.title}</h3>
                  <p className="text-sm text-muted-foreground">{step.desc}</p>
                </div>
                <step.icon className="w-5 h-5 text-primary/40 shrink-0 mt-1" />
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-20 px-6">
        <div className="max-w-5xl mx-auto">
          <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} className="text-center mb-16">
            <h2 className="text-3xl font-bold text-foreground mb-3">Features</h2>
            <p className="text-muted-foreground">Everything you need for trade compliance intelligence</p>
          </motion.div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {features.map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.06 }}
                className="glass-card-hover p-6"
              >
                <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center mb-4">
                  <f.icon className="w-5 h-5 text-primary" />
                </div>
                <h3 className="text-foreground font-semibold mb-2">{f.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Usage Guide */}
      <section className="py-20 px-6">
        <div className="max-w-4xl mx-auto">
          <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} className="text-center mb-16">
            <h2 className="text-3xl font-bold text-foreground mb-3">Usage Guide</h2>
            <p className="text-muted-foreground">Get the most out of Nirnayo</p>
          </motion.div>
          <div className="space-y-4">
            {[
              { q: "How to Chat", a: "Navigate to RAG Chat from the sidebar. Type your trade policy question and press send. The AI will search across the knowledge base and return a structured, cited answer." },
              { q: "How to Explore HS Codes", a: "Go to HS Explorer, describe your product in detail, choose import or export, and click Predict. The system returns up to 5 HS codes with their policy status and conditions." },
              { q: "What Type of Answers to Expect", a: "Nirnayo answers from its indexed documents and lists the document, date and page of each source. It does not have duty rates yet." },
              { q: "Limitations", a: "Nirnayo is an AI assistant and should not be used as a sole legal authority. Always verify critical compliance decisions with certified professionals. The system's knowledge is limited to indexed documents and may not reflect the most recent regulatory changes." },
            ].map((guide, i) => (
              <motion.div
                key={guide.q}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.06 }}
                className="glass-card p-5"
              >
                <h4 className="text-foreground font-semibold flex items-center gap-2 mb-2">
                  <ChevronRight className="w-4 h-4 text-primary" />
                  {guide.q}
                </h4>
                <p className="text-sm text-muted-foreground leading-relaxed pl-6">{guide.a}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <LandingFooter />
    </div>
  );
}
