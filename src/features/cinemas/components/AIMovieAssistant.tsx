import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { Bot, Clock, Film, Loader2, Send, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useAIMovieAssistant } from "../hooks";

const SAMPLE_PROMPTS = [
  "یه فیلم کمدی کوتاه زیر ۱۰۰ دقیقه پیشنهاد بده",
  "فیلم اکشن و هیجان‌انگیز برای آخر هفته چی دارید؟",
  "یه فیلم انیمیشن مناسب خانواده معرفی کن",
];

export function AIMovieAssistant() {
  const [prompt, setPrompt] = useState("");
  const assistant = useAIMovieAssistant();

  const submitPrompt = (text: string) => {
    const cleaned = text.trim();
    if (cleaned.length < 3) return;
    setPrompt(cleaned);
    assistant.mutate({ prompt: cleaned, limit: 3 });
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    submitPrompt(prompt);
  };

  return (
    <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
      <div className="rounded-2xl border border-primary/30 bg-gradient-to-l from-primary/10 via-bg-surface to-bg-surface p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/15 text-primary">
              <Bot className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-extrabold text-text-primary">
                  دستیار هوشمند انتخاب فیلم
                </h2>
                <Sparkles className="h-4 w-4 text-accent" />
              </div>
              <p className="text-xs text-text-secondary">
                حس‌وحال یا ژانر دلخواهت رو بنویس تا بهترین فیلم‌های موجود رو برات پیدا کنم.
              </p>
            </div>
          </div>

          {assistant.data?.provider && (
            <span className="rounded-lg border border-border-subtle bg-bg-main px-2.5 py-1 font-mono text-[11px] text-text-secondary">
              Engine: {assistant.data.provider}
            </span>
          )}
        </div>

        {/* Sample Prompt Chips */}
        <div className="mt-4 flex flex-wrap gap-2">
          {SAMPLE_PROMPTS.map((sample) => (
            <button
              key={sample}
              type="button"
              disabled={assistant.isPending}
              onClick={() => submitPrompt(sample)}
              className="rounded-full border border-border-subtle bg-bg-main/80 px-3 py-1.5 text-xs text-text-secondary transition-colors hover:border-primary/50 hover:text-primary disabled:opacity-50"
            >
              {sample}
            </button>
          ))}
        </div>

        {/* Prompt Form */}
        <form onSubmit={handleSubmit} className="mt-4 flex items-center gap-2">
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            maxLength={500}
            placeholder="مثلاً: امشب حوصله یه فیلم علمی‌تخیلی جذاب دارم..."
            className="w-full rounded-xl border border-border-subtle bg-bg-main px-4 py-3 text-sm text-text-primary placeholder:text-text-secondary focus:border-primary focus:outline-none"
          />
          <Button
            type="submit"
            disabled={assistant.isPending || prompt.trim().length < 3}
            className="shrink-0"
          >
            {assistant.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
            <span className="hidden sm:inline">بپرس</span>
          </Button>
        </form>

        {/* AI Response */}
        {assistant.data && (
          <div className="mt-6 space-y-5 border-t border-border-subtle pt-5">
            <div className="whitespace-pre-line rounded-xl border border-border-subtle bg-bg-main p-4 text-sm leading-7 text-text-primary">
              {assistant.data.answer}
            </div>

            {assistant.data.recommended_movies.length > 0 && (
              <div>
                <p className="mb-3 text-xs font-bold text-text-secondary">
                  فیلم‌های پیشنهادی ({assistant.data.recommended_movies.length}):
                </p>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {assistant.data.recommended_movies.map((movie) => (
                    <Link
                      key={movie.id}
                      to={`/movies/${movie.id}`}
                      className="group flex items-center gap-3 rounded-xl border border-border-subtle bg-bg-main p-3 transition-all hover:border-primary/50"
                    >
                      <div className="h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-bg-surface">
                        {movie.poster ? (
                          <img
                            src={movie.poster}
                            alt={movie.title}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-text-secondary/40">
                            <Film className="h-5 w-5" />
                          </div>
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <h3 className="truncate text-sm font-bold text-text-primary group-hover:text-primary">
                          {movie.title}
                        </h3>
                        <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-text-secondary">
                          {movie.genre_display && (
                            <span className="rounded bg-primary/15 px-1.5 py-0.5 text-primary">
                              {movie.genre_display}
                            </span>
                          )}
                          {movie.duration_minutes && (
                            <span className="inline-flex items-center gap-1 tabular-nums">
                              <Clock className="h-3 w-3" />
                              {movie.duration_minutes} دقیقه
                            </span>
                          )}
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}