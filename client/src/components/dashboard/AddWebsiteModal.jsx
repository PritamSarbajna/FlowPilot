import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X, LoaderCircle } from 'lucide-react';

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
            className="absolute inset-0 cursor-default bg-black/75"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.12 }}
            className="relative my-auto w-full max-w-[420px] overflow-hidden rounded-md border border-neutral-800 bg-[#0e0e0e] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-neutral-800 px-5 py-3.5">
              <h2 className="text-sm font-semibold text-white">Add website</h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="rounded p-1 text-neutral-500 transition hover:bg-neutral-800 hover:text-white"
              >
                <X size={15} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 p-5">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-neutral-300">
                  Name <span className="text-neutral-500">(optional)</span>
                </label>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  maxLength={100}
                  placeholder="Production Site"
                  className="h-8 w-full rounded border border-neutral-800 bg-[#0a0a0a] px-3 text-xs text-white outline-none transition placeholder:text-neutral-600 focus:border-neutral-500"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-neutral-300">
                  Website URL
                </label>
                <input
                  autoFocus
                  type="text"
                  required
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://example.com"
                  className="h-8 w-full rounded border border-neutral-800 bg-[#0a0a0a] px-3 font-mono text-xs text-white outline-none transition placeholder:text-neutral-600 focus:border-neutral-500"
                />
                <p className="mt-1.5 text-[11px] text-neutral-500">
                  Defaults to https:// if protocol is omitted.
                </p>
              </div>

              {(validationError || error) && (
                <div className="rounded border border-red-500/30 bg-red-950/30 p-2.5 text-xs text-red-300">
                  {validationError || error}
                </div>
              )}

              <div className="flex justify-end gap-2 border-t border-neutral-800 pt-4">
                <button
                  type="button"
                  onClick={onClose}
                  className="ws-secondary h-8 rounded px-3 text-xs font-medium"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={submitting}
                  className="ws-primary inline-flex h-8 items-center gap-1.5 rounded px-3.5 text-xs font-medium"
                >
                  {submitting ? (
                    <>
                      <LoaderCircle size={13} className="animate-spin" />
                      Adding...
                    </>
                  ) : (
                    'Add website'
                  )}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
