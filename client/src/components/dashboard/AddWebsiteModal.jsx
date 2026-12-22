import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X, LoaderCircle } from 'lucide-react';
import { EASE_OUT, SPRING_SNAPPY } from '../../utils/motion';

export default function AddWebsiteModal({
  open,
  onClose,
  onSubmit,
  submitting,
  error,
  onUpgrade,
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
            className="absolute inset-0 cursor-default bg-black/75 backdrop-blur-xs"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 12 }}
            transition={SPRING_SNAPPY}
            className="trace-line relative my-auto w-full max-w-[420px] overflow-hidden rounded-2xl border border-white/[0.1] bg-[#090c14] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/[0.08] px-5 py-4">
              <h2 className="text-sm font-semibold text-white">Add website</h2>
              <motion.button
                type="button"
                whileTap={{ scale: 0.88 }}
                onClick={onClose}
                aria-label="Close modal"
                className="rounded-lg p-1 text-[#8b93a3] transition hover:bg-white/[0.06] hover:text-white"
              >
                <X size={15} />
              </motion.button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 p-5">
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.04, duration: 0.25, ease: EASE_OUT }}
              >
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  Name <span className="text-[#64748b]">(optional)</span>
                </label>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  maxLength={100}
                  placeholder="Production Site"
                  className="h-9 w-full rounded-lg border border-white/[0.1] bg-white/[0.03] px-3 text-xs text-white outline-none transition placeholder:text-[#64748b] focus:border-[#4d8dff]"
                />
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.09, duration: 0.25, ease: EASE_OUT }}
              >
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  Website URL
                </label>
                <input
                  autoFocus
                  type="text"
                  required
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://example.com"
                  className="h-9 w-full rounded-lg border border-white/[0.1] bg-white/[0.03] px-3 font-mono text-xs text-white outline-none transition placeholder:text-[#64748b] focus:border-[#4d8dff]"
                />
                <p className="mt-1.5 text-[11px] text-[#8b93a3]">
                  Defaults to https:// if protocol is omitted.
                </p>
              </motion.div>

              <AnimatePresence>
                {(validationError || error) && (
                  <motion.div
                    initial={{ opacity: 0, height: 0, x: -4 }}
                    animate={{ opacity: 1, height: 'auto', x: [0, -5, 5, -3, 0] }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.26 }}
                    className="overflow-hidden rounded-lg border border-rose-500/25 bg-rose-500/[0.08] p-2.5 text-xs text-rose-300"
                  >
                    <p>{validationError || error}</p>
                    {!validationError && onUpgrade && (
                      <button
                        type="button"
                        onClick={onUpgrade}
                        className="ws-primary mt-2 inline-flex h-7 items-center rounded-md px-2.5 text-[11px] font-medium"
                      >
                        Upgrade plan in-app
                      </button>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="flex justify-end gap-2 border-t border-white/[0.08] pt-4">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  onClick={onClose}
                  className="ws-secondary h-8 rounded-lg px-3 text-xs font-medium"
                >
                  Cancel
                </motion.button>

                <motion.button
                  type="submit"
                  whileTap={{ scale: 0.96 }}
                  disabled={submitting}
                  className="ws-primary inline-flex h-8 items-center gap-1.5 rounded-lg px-3.5 text-xs font-medium"
                >
                  {submitting ? (
                    <>
                      <LoaderCircle size={13} className="animate-spin" />
                      Adding...
                    </>
                  ) : (
                    'Add website'
                  )}
                </motion.button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
