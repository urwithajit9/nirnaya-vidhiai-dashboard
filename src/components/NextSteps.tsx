import { ArrowRight, CornerDownRight, PackageSearch, Stamp } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import type { ChatQuestion, ScheduleType } from "@/types/hs";
import { nextQuestions, toChatQuestion, type PolicyFacts } from "@/utils/nextSteps";
import { formatHsCode } from "@/utils/text";

const STEP = "inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline";

interface Props {
  questions?: string[];
  policies?: PolicyFacts[];
  flow?: ScheduleType;
  useMyDocuments?: boolean;
  /** Hide the links to other tools where the page already has them. */
  links?: boolean;
  /** Without it, a question opens in Policy chat. */
  onAsk?: (question: ChatQuestion) => void;
}

/** What to ask or do after a result. A click sends the question at once. */
export function NextSteps({ questions, policies = [], flow = policies[0]?.schedule_type ?? "import", useMyDocuments = false, links = true, onAsk }: Props) {
  const navigate = useNavigate();
  const ask = onAsk ?? ((question: ChatQuestion) => navigate("/chat", { state: { ask: question } }));
  const suggested = nextQuestions(questions, policies);
  if (!links && suggested.length === 0) return null;

  return (
    <section aria-label="Next steps" className="mt-5 border-t border-border pt-4">
      <h2 className="mb-2 text-xs font-semibold text-muted-foreground">What to do next</h2>
      {suggested.length > 0 && (
        <ul className="space-y-2">
          {suggested.map((text) => (
            <li key={text}>
              <button
                type="button"
                onClick={() => ask(toChatQuestion(text, flow, useMyDocuments))}
                className="flex w-full items-start gap-2 rounded-lg border border-border bg-card px-3.5 py-2.5 text-left text-sm font-medium transition-colors hover:border-primary/50"
              >
                <CornerDownRight className="mt-0.5 size-4 shrink-0 text-primary" />
                <span className="min-w-0 break-words">{text}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {links && (
        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
          {policies.map((policy) => (
            <Link key={policy.hs_code} className={STEP} to={`/compliance?${new URLSearchParams({ code: policy.hs_code, flow: policy.schedule_type, product: policy.path })}`}>
              <Stamp className="size-4" />Compliance report for {formatHsCode(policy.hs_code)}<ArrowRight className="size-3.5" />
            </Link>
          ))}
          {policies.length === 0 && (
            <Link className={STEP} to="/hs-explorer?mode=predict">
              <PackageSearch className="size-4" />Find the HS code of your product<ArrowRight className="size-3.5" />
            </Link>
          )}
        </div>
      )}
    </section>
  );
}
