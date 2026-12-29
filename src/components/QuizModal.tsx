import { useCallback, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { QUIZ_QUESTIONS } from "@/data/quiz";
import { REF_BY_ID } from "@/data/references";
import { settings } from "@/state/store";
import { useEscape } from "@/lib/hooks";
import { Icon } from "@/components/ui";
import { cn } from "@/utils/cn";

export default function QuizModal() {
  const open = settings.use((s) => s.overlay === "quiz");
  const [step, setStep] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const close = useCallback(() => settings.set({ overlay: null }), []);
  useEscape(open, close);

  const q = QUIZ_QUESTIONS[step];
  const src = q ? REF_BY_ID[q.sourceId] : null;

  const choose = (i: number) => {
    if (picked !== null) return;
    setPicked(i);
    if (i === q.correct) setScore((s) => s + 1);
  };

  const next = () => {
    if (step + 1 >= QUIZ_QUESTIONS.length) {
      setFinished(true);
    } else {
      setStep((s) => s + 1);
      setPicked(null);
    }
  };

  const reset = () => {
    setStep(0);
    setPicked(null);
    setScore(0);
    setFinished(false);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="quiz-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          onClick={close}
          data-scroll-lock
          className="fixed inset-0 z-[70] flex items-center justify-center bg-void/80 p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby="quiz-title"
        >
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.3, ease: [0.2, 0.8, 0.2, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="glass relative max-h-[90svh] w-full max-w-[640px] overflow-y-auto p-6 sm:p-7"
          >
            <button
              type="button"
              onClick={close}
              aria-label="Close knowledge check"
              className="absolute right-4 top-4 rounded-full p-1.5 text-ink/50 transition-colors hover:text-cyan"
            >
              <Icon name="close" size={16} />
            </button>

            <div className="mono-label !text-[9.5px]">
              Interactive Knowledge Check {!finished && `· Question ${step + 1} of ${QUIZ_QUESTIONS.length}`}
            </div>

            {!finished ? (
              <div className="mt-3">
                <h3 id="quiz-title" className="display text-[22px] leading-snug text-ink sm:text-[26px]">
                  {q.question}
                </h3>

                <div className="mt-5 space-y-2.5">
                  {q.options.map((opt, i) => {
                    const isPicked = picked === i;
                    const isRight = i === q.correct;
                    const revealed = picked !== null;
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => choose(i)}
                        disabled={revealed}
                        className={cn(
                          "w-full rounded-xl border px-4 py-3 text-left text-[13px] leading-snug transition-colors",
                          !revealed && "border-white/15 bg-white/[0.03] text-ink/82 hover:border-cyan/60 hover:bg-cyan/[0.06]",
                          revealed && isRight && "border-cyan/70 bg-cyan/[0.12] text-ink",
                          revealed && isPicked && !isRight && "border-amber/70 bg-amber/[0.12] text-ink",
                          revealed && !isPicked && !isRight && "border-white/8 bg-transparent text-ink/40"
                        )}
                      >
                        <span className="mr-2.5 font-mono text-[10.5px] text-cyan">
                          {String.fromCharCode(65 + i)}.
                        </span>
                        {opt}
                        {revealed && isRight && <span className="ml-2 font-mono text-[10px] uppercase text-cyan">· Correct</span>}
                        {revealed && isPicked && !isRight && <span className="ml-2 font-mono text-[10px] uppercase text-amber">· Not quite</span>}
                      </button>
                    );
                  })}
                </div>

                <AnimatePresence>
                  {picked !== null && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mt-4 rounded-xl border border-cyan/25 bg-void/60 p-4"
                    >
                      <p className="text-[12.5px] leading-relaxed text-ink/80">{q.explanation}</p>
                      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                        {src ? (
                          <a
                            href={src.url}
                            target="_blank"
                            rel="noreferrer noopener"
                            className="font-mono text-[10px] text-cyan hover:underline"
                          >
                            Source: {src.label} ↗
                          </a>
                        ) : (
                          <span />
                        )}
                        <button
                          type="button"
                          onClick={next}
                          className="rounded-full bg-cyan px-4 py-1.5 font-mono text-[10.5px] uppercase tracking-[0.14em] text-void transition-colors hover:bg-ink"
                        >
                          {step + 1 >= QUIZ_QUESTIONS.length ? "View Summary" : "Next Question"}
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <div className="mt-4 space-y-4">
                <h3 id="quiz-title" className="display text-[30px] text-ink">
                  You answered <span className="text-cyan">{score} / {QUIZ_QUESTIONS.length}</span> accurately
                </h3>
                <p className="text-[13.5px] leading-relaxed text-ink/75">
                  The central lesson of modern cosmology is distinguishing well-established observations (such as EHT images and gravitational waves) from model-dependent estimates (such as dark energy and acceleration history) and theoretical predictions (such as Hawking radiation).
                </p>
                <div className="flex flex-wrap gap-3 pt-2">
                  <button
                    type="button"
                    onClick={reset}
                    className="rounded-full border border-cyan/40 px-4 py-2 font-mono text-[10.5px] uppercase tracking-[0.14em] text-cyan hover:bg-cyan/10"
                  >
                    Retake check
                  </button>
                  <button
                    type="button"
                    onClick={close}
                    className="rounded-full bg-ink px-5 py-2 font-mono text-[10.5px] uppercase tracking-[0.14em] text-void hover:bg-cyan"
                  >
                    Return to journey
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
