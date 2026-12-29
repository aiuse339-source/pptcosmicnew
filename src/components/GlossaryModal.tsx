import { useCallback } from "react";
import { AnimatePresence, motion } from "motion/react";
import { GLOSSARY } from "@/data/glossary";
import { REF_BY_ID } from "@/data/references";
import { settings } from "@/state/store";
import { useEscape } from "@/lib/hooks";
import { Icon } from "@/components/ui";

export default function GlossaryModal() {
  const id = settings.use((s) => s.glossaryTerm);
  const entry = id ? GLOSSARY[id] : null;
  const close = useCallback(() => settings.set({ glossaryTerm: null }), []);
  useEscape(!!entry, close);

  const src = entry?.sourceId ? REF_BY_ID[entry.sourceId] : null;

  return (
    <AnimatePresence>
      {entry && (
        <motion.div
          key="glossary-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          onClick={close}
          data-scroll-lock
          className="fixed inset-0 z-[70] flex items-center justify-center bg-void/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="glossary-title"
        >
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.28, ease: [0.2, 0.8, 0.2, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="glass relative w-full max-w-[540px] p-6"
          >
            <button
              type="button"
              onClick={close}
              aria-label="Close scientific note"
              className="absolute right-4 top-4 rounded-full p-1.5 text-ink/50 transition-colors hover:text-cyan"
            >
              <Icon name="close" size={16} />
            </button>

            <div className="mono-label !text-[9.5px]">{entry.category}</div>
            <h3 id="glossary-title" className="display mt-2 text-[28px] text-ink">
              {entry.term}
            </h3>

            <p className="mt-3 text-[14px] font-medium leading-relaxed text-ink/90">{entry.definition}</p>
            <p className="mt-2.5 text-[13px] leading-relaxed text-ink/72">{entry.explanation}</p>

            {entry.equation && (
              <div className="mt-4 rounded-xl border border-cyan/25 bg-cyan/[0.05] px-4 py-3">
                <div className="font-mono text-[14px] tracking-wide text-cyan">{entry.equation}</div>
                {entry.equationLabel && (
                  <div className="mt-1 font-mono text-[9.5px] uppercase tracking-[0.12em] text-ink/45">
                    {entry.equationLabel}
                  </div>
                )}
              </div>
            )}

            {entry.caveat && (
              <div className="mt-4 rounded-xl border border-amber/35 bg-amber/[0.06] px-4 py-2.5 text-[12px] leading-relaxed text-ink/80">
                <span className="mono-label mr-2 !text-[9.5px] !text-amber">Uncertainty note</span>
                {entry.caveat}
              </div>
            )}

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t hairline pt-4">
              {src ? (
                <a
                  href={src.url}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="inline-flex items-center gap-1.5 font-mono text-[10.5px] text-cyan hover:underline"
                >
                  Source: {src.label} ↗
                </a>
              ) : (
                <span />
              )}
              <button
                type="button"
                onClick={close}
                className="rounded-full border border-white/15 px-4 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-ink/75 transition-colors hover:border-cyan hover:text-cyan"
              >
                Close · Esc
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
