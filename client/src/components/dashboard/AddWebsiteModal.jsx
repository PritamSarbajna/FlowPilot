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
            className="absolute inset-0 cursor-default bg-black/75 backdrop-blur-md"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 25 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 15 }}
            transition={{ type: 'spring', stiffness: 300, damping: 27 }}
            className="relative my-auto w-full max-w-[490px] overflow-hidden rounded-3xl border border-white/10 bg-[#111625] shadow-2xl shadow-black/50"
          >
            <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-violet-600/20 blur-[90px]" />

            <div className="relative flex items-center justify-between border-b border-white/[0.07] px-6 py-5">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-violet-400/20 bg-violet-500/10 text-violet-300">
                  <Globe size={22} />
                </div>

                <div>
                  <h2 className="font-semibold text-white">
                    Add a website
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Connect a domain to your workspace
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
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
                className="mb-6 h-12 w-full rounded-xl border border-white/10 bg-white/[0.035] px-4 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-violet-400/60 focus:ring-4 focus:ring-violet-500/10"
              />

              <label className="mb-2 block text-xs font-semibold text-slate-300">
                Website URL
              </label>

              <div className="flex h-12 items-center gap-3 rounded-xl border border-white/10 bg-white/[0.035] px-4 transition focus-within:border-violet-400/60 focus-within:ring-4 focus-within:ring-violet-500/10">
                <Globe size={17} className="shrink-0 text-slate-500" />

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

              <p className="mt-2 text-[11px] text-slate-500">
                You can enter a domain without https:// too.
              </p>

              {(validationError || error) && (
                <div className="mt-4 rounded-xl border border-red-400/20 bg-red-400/[0.07] p-3 text-xs leading-5 text-red-300">
                  {validationError || error}
                </div>
              )}

              <div className="mt-6 flex items-start gap-3 rounded-xl border border-emerald-400/10 bg-emerald-400/[0.04] p-3">
                <ShieldCheck size={17} className="mt-0.5 shrink-0 text-emerald-300" />

                <p className="text-[11px] leading-5 text-slate-400">
                  Your website is linked to your account. Only you can
                  manage it from this workspace.
                </p>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 text-sm font-semibold text-white shadow-lg shadow-violet-900/30 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <LoaderCircle size={17} className="animate-spin" />
                    Adding website...
                  </>
                ) : (
                  <>
                    <Sparkles size={16} />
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