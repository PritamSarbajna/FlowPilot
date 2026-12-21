import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  X,
  Globe,
  ArrowRight,
  LoaderCircle,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';

export default function AddWebsiteModal({
  open,
  onClose,
  onSubmit,
  submitting,
  error,
}) {
  const [name, setName] = useState('');
  const [url, setUrl] = useState('');
  const [validationError, setValidationError] = useState('');

  useEffect(() => {
    if (open) {
      setName('');
      setUrl('');
      setValidationError('');
    }
  }, [open]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setValidationError('');

    let parsed;

    try {
      const input = url.trim();
      parsed = new URL(
        /^https?:\/\//i.test(input) ? input : `https://${input}`
      );
    } catch {
      setValidationError('Please enter a valid website address.');
      return;
    }

    if (!['http:', 'https:'].includes(parsed.protocol)) {
      setValidationError('Only HTTP and HTTPS websites are supported.');
      return;
    }

    if (parsed.username || parsed.password) {
      setValidationError('URLs containing login credentials are not allowed.');
      return;
    }

    if (!parsed.hostname.includes('.')) {
      setValidationError('Please enter a complete domain name.');
      return;
    }

    await onSubmit({
      name: name.trim(),
      url: parsed.toString(),
    });
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto p-4">
          <motion.button
            type="button"
            aria-label="Close modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 cursor-default bg-black/80 backdrop-blur-md"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 25 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 15 }}
            transition={{ type: 'spring', stiffness: 300, damping: 27 }}
            className="cosmic-card trace-line relative my-auto w-full max-w-[490px] overflow-hidden rounded-3xl shadow-2xl shadow-black/70"
          >
            <div className="pointer-events-none absolute -left-20 -top-20 h-56 w-56 rounded-full bg-[#ff8a1f]/15 blur-[90px]" />
            <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-[#2f7bff]/20 blur-[90px]" />

            <div className="relative flex items-center justify-between border-b border-white/[0.08] px-6 py-5">
              <div className="flex items-center gap-3">
                <div className="rim flex h-11 w-11 items-center justify-center rounded-xl text-[#7fabff]">
                  <Globe size={21} />
                </div>

                <div>
                  <h2 className="font-semibold text-white">
                    Add a website
                  </h2>
                  <p className="mt-1 text-xs text-[#8b93a3]">
                    Connect a domain to your workspace
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="rounded-xl p-2 text-slate-500 transition hover:bg-white/5 hover:text-white"
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="relative p-6">
              <label className="mb-2 block text-xs font-semibold text-slate-300">
                Website name <span className="text-slate-600">(optional)</span>
              </label>

              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={100}
                placeholder="My Business Website"
                className="mb-6 h-12 w-full rounded-xl border border-white/10 bg-black/50 px-4 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-[#4d8dff]/70 focus:ring-4 focus:ring-[#2f7bff]/15"
              />

              <label className="mb-2 block text-xs font-semibold text-slate-300">
                Website URL
              </label>

              <div className="flex h-12 items-center gap-3 rounded-xl border border-white/10 bg-black/50 px-4 transition focus-within:border-[#4d8dff]/70 focus-within:ring-4 focus-within:ring-[#2f7bff]/15">
                <Globe size={17} className="shrink-0 text-[#8b93a3]" />

                <input
                  autoFocus
                  type="text"
                  required
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://example.com"
                  className="min-w-0 flex-1 bg-transparent text-sm text-white outline-none placeholder:text-slate-600"
                />
              </div>

              <p className="mt-2 text-[11px] text-[#8b93a3]">
                You can enter a domain without https:// too.
              </p>

              {(validationError || error) && (
                <div className="mt-4 rounded-xl border border-rose-400/25 bg-rose-500/[0.08] p-3 text-xs leading-5 text-rose-300">
                  {validationError || error}
                </div>
              )}

              <div className="mt-6 flex items-start gap-3 rounded-xl border border-emerald-400/15 bg-emerald-400/[0.04] p-3">
                <ShieldCheck size={17} className="mt-0.5 shrink-0 text-emerald-300" />

                <p className="text-[11px] leading-5 text-[#8b93a3]">
                  Your website is linked to your account. Only you can
                  manage it from this workspace.
                </p>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="rim mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-xl text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <LoaderCircle size={17} className="animate-spin text-[#ffc06a]" />
                    Adding website...
                  </>
                ) : (
                  <>
                    <Sparkles size={16} className="text-[#ffc06a]" />
                    Add to workspace
                    <ArrowRight size={16} />
                  </>
                )}
              </button>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
