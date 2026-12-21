import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Plane, SendHorizontal, TriangleAlert } from "lucide-react";

import { ChatMessage } from "@/components/ChatMessage";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { APP_AUTHOR, APP_NAME, RATE_DISCLAIMER, SANDBOX_BANNER } from "@/config";
import { answer, SUGGESTIONS, WELCOME, type Reply } from "@/lib/assistant";
import { RATE_LABEL } from "@/lib/finance";

const DESCRIPTION =
  "Chat de demonstração com dados de teste da sandbox da Plaid: veja saldo, gastos de consumo e dívida do cartão em USD e em reais antes de decidir por uma viagem.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: `${APP_NAME} — entenda seu dinheiro antes de viajar` },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: `${APP_NAME} — entenda seu dinheiro antes de viajar` },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Index,
});

type Message =
  { id: number; role: "user"; text: string } | { id: number; role: "assistant"; reply: Reply };

function Index() {
  const [messages, setMessages] = useState<Message[]>([
    { id: 0, role: "assistant", reply: WELCOME },
  ]);
  const [draft, setDraft] = useState("");
  const lastQuestionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (messages.length > 1) lastQuestionRef.current?.scrollIntoView({ block: "start" });
  }, [messages]);

  function ask(question: string) {
    const text = question.trim();
    if (!text) return;
    setMessages((prev) => [
      ...prev,
      { id: prev.length, role: "user", text },
      { id: prev.length + 1, role: "assistant", reply: answer(text) },
    ]);
    setDraft("");
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    ask(draft);
  }

  return (
    <div className="flex h-dvh flex-col bg-background">
      <div
        role="note"
        aria-label="Aviso de demonstração"
        className="flex shrink-0 items-center justify-center gap-2 bg-notice px-3 py-2 text-center text-xs font-semibold text-notice-foreground sm:text-sm"
      >
        <TriangleAlert className="size-4 shrink-0" aria-hidden="true" />
        <span>{SANDBOX_BANNER}</span>
      </div>

      <header className="shrink-0 border-b bg-card">
        <div className="mx-auto grid w-full max-w-3xl grid-cols-[auto_minmax(0,1fr)] items-center gap-3 px-4 py-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
            <Plane className="size-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h1 className="truncate text-base font-bold tracking-tight sm:text-lg">{APP_NAME}</h1>
            <p className="truncate text-xs text-muted-foreground">Feito por {APP_AUTHOR}</p>
          </div>
        </div>
        <div className="border-t bg-secondary/60">
          <p className="mx-auto w-full max-w-3xl px-4 py-2 text-[11px] leading-relaxed text-muted-foreground sm:text-xs">
            <span className="font-semibold text-foreground">{RATE_LABEL}</span> — {RATE_DISCLAIMER}.
            Valores de origem em USD. Sinais: positivo = saída de dinheiro; negativo = entrada.
          </p>
        </div>
      </header>

      <main className="min-h-0 flex-1 overflow-y-auto" aria-label="Histórico da conversa">
        <div
          className="mx-auto flex w-full max-w-3xl flex-col gap-3 px-3 py-4 sm:px-4"
          aria-live="polite"
        >
          {messages.map((m) =>
            m.role === "user" ? (
              <div
                key={m.id}
                ref={m.id === messages.length - 2 ? lastQuestionRef : undefined}
                className="scroll-mt-3"
              >
                <ChatMessage from="user" text={m.text} />
              </div>
            ) : (
              <ChatMessage key={m.id} from="assistant" reply={m.reply} />
            ),
          )}
        </div>
      </main>

      <footer className="shrink-0 border-t bg-card pb-[env(safe-area-inset-bottom)]">
        <div className="mx-auto w-full max-w-3xl px-3 pt-3 sm:px-4">
          <div
            className="-mx-3 flex gap-2 overflow-x-auto px-3 pb-2 sm:mx-0 sm:flex-wrap sm:px-0"
            aria-label="Sugestões de pergunta"
          >
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => ask(s)}
                className="shrink-0 cursor-pointer rounded-full border bg-accent px-3.5 py-2 text-[13px] font-medium text-accent-foreground transition-colors hover:bg-primary hover:text-primary-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
              >
                {s}
              </button>
            ))}
          </div>
          <form onSubmit={onSubmit} className="flex items-center gap-2 pb-3">
            <Input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Escreva sua pergunta…"
              aria-label="Mensagem"
              autoComplete="off"
              className="h-12 rounded-full bg-background px-4 text-base md:text-base"
            />
            <Button
              type="submit"
              size="icon-lg"
              disabled={!draft.trim()}
              aria-label="Enviar mensagem"
              className="size-12 shrink-0 rounded-full"
            >
              <SendHorizontal aria-hidden="true" />
            </Button>
          </form>
        </div>
      </footer>
    </div>
  );
}
