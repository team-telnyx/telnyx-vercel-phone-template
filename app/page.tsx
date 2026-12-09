import { formatUs } from "@/lib/format";
import { hasTelnyxCredential } from "@/lib/telnyx";
import { browserCallAssistantId, callsGoTo, voiceEnabled } from "@/lib/voice";
import type { CallsConfig } from "./types";
import { dashboardLink, DOCS_URL, MARKETPLACE_URL, REPO_URL, SUPPORT_URL } from "./links";
import { LiveDemo } from "./live-demo";
import { RegisterCta } from "./register-cta";
import { SetupCard } from "./setup-card";
import { TravelDiagram } from "./travel-diagram";

/**
 * The home page. Environment variables are read at build time, so redeploy
 * after Vercel adds or changes them.
 */
export default function Home() {
  const number = process.env.TELNYX_PHONE_NUMBER;
  const connected = Boolean(process.env.TELNYX_PUBLIC_KEY && process.env.TELNYX_MESSAGING_WEBHOOK_URL);
  const preview = process.env.VERCEL_ENV === "preview";
  const prod = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  const registerHref = dashboardLink("messaging");
  // Calls: only when the number has calling. Otherwise the page is the SMS-only one.
  const mode = callsGoTo();
  const voice = mode !== null;
  // Every new number calls and texts; only a number without calling keeps the SMS-only brand.
  const smsOnly = Boolean(number) && !voice;
  const calls: CallsConfig | undefined = mode
    ? {
        mode,
        canCallOut: voiceEnabled(),
        browserAssistantId: browserCallAssistantId(),
        dashboardHref: dashboardLink("dashboard"),
      }
    : undefined;

  let body: React.ReactNode;
  if (!hasTelnyxCredential()) {
    body = <SetupCard step="Step 1 of 5" text="Add Telnyx to this project." action={{ label: "Add Telnyx", href: MARKETPLACE_URL }} />;
  } else if (!number) {
    body = (
      <SetupCard
        step="Step 2 of 5"
        text="Verify your identity to get your number. Most checks take a few minutes."
        action={{ label: "Open Telnyx", href: dashboardLink("verify") }}
        note="When your number arrives, redeploy: in Vercel, open the project's Deployments tab and redeploy the latest deployment."
      />
    );
  } else if (!connected) {
    body = (
      <SetupCard
        step="Step 3 of 5"
        number={formatUs(number)}
        text="Connect your number to this project so texts reach it. Then redeploy."
        action={{ label: "Open Telnyx", href: dashboardLink("dashboard") }}
        note="Redeploy from the project's Deployments tab in Vercel. Steps 4 and 5, an AI assistant for calls and registering to text US phones, are in the Telnyx dashboard."
      />
    );
  } else if (preview) {
    body = (
      <SetupCard
        number={formatUs(number)}
        text="Live messages show on your production site."
        action={prod ? { label: "Open production →", href: `https://${prod}` } : undefined}
      />
    );
  } else {
    body = (
      <LiveDemo
        number={number}
        formatted={formatUs(number)}
        registerHref={registerHref}
        hasPassword={Boolean(process.env.SEND_FORM_PASSWORD)}
        calls={calls}
        hasCallPassword={Boolean(process.env.CALL_FORM_PASSWORD)}
        middle={<TravelDiagram />}
        register={<RegisterCta href={registerHref} docsHref={DOCS_URL} />}
      />
    );
  }

  return (
    <div className="page">
      <header className="brand">
        <span className="brand-mark" aria-hidden="true" />
        <span>{smsOnly ? "Telnyx SMS on Vercel" : "Telnyx calls and texts on Vercel"}</span>
      </header>
      <main id="main">{body}</main>
      <footer className="footer">
        <p>
          Edit <code>app/page.tsx</code> to make this page yours.
        </p>
        <nav aria-label="Resources">
          <a href={DOCS_URL}>Docs</a>
          <a href={REPO_URL}>GitHub</a>
          <a href={SUPPORT_URL}>Support</a>
        </nav>
      </footer>
    </div>
  );
}
