import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import { validateRejectionReason } from '../utils/validation';

type DialogVariant = 'primary' | 'danger';

interface ConfirmOptions {
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  variant?: DialogVariant;
}

interface PromptOptions {
  title: string;
  message: string;
  placeholder?: string;
  defaultValue?: string;
  confirmText?: string;
  cancelText?: string;
  variant?: DialogVariant;
  multiline?: boolean;
  validate?: (value: string) => string | null;
}

interface DialogContextValue {
  confirm: (options: ConfirmOptions) => Promise<boolean>;
  prompt: (options: PromptOptions) => Promise<string | null>;
}

const DialogContext = createContext<DialogContextValue | null>(null);

type ActiveDialog =
  | ({ kind: 'confirm' } & ConfirmOptions & { resolve: (value: boolean) => void })
  | ({ kind: 'prompt' } & PromptOptions & { resolve: (value: string | null) => void });

export function DialogProvider({ children }: { children: ReactNode }) {
  const [dialog, setDialog] = useState<ActiveDialog | null>(null);
  const [promptValue, setPromptValue] = useState('');
  const [promptError, setPromptError] = useState('');

  useEffect(() => {
    if (dialog?.kind === 'prompt') {
      setPromptValue(dialog.defaultValue ?? '');
      setPromptError('');
    }
  }, [dialog]);

  useEffect(() => {
    if (!dialog) return undefined;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (dialog.kind === 'confirm') dialog.resolve(false);
        else dialog.resolve(null);
        setDialog(null);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [dialog]);

  const confirm = useCallback((options: ConfirmOptions) => {
    return new Promise<boolean>((resolve) => {
      setDialog({ kind: 'confirm', ...options, resolve });
    });
  }, []);

  const prompt = useCallback((options: PromptOptions) => {
    return new Promise<string | null>((resolve) => {
      setDialog({ kind: 'prompt', ...options, resolve });
    });
  }, []);

  const closeDialog = () => setDialog(null);

  const handleConfirm = () => {
    if (!dialog) return;
    if (dialog.kind === 'confirm') {
      dialog.resolve(true);
      closeDialog();
      return;
    }

    const validate = dialog.validate ?? validateRejectionReason;
    const error = validate(promptValue);
    if (error) {
      setPromptError(error);
      return;
    }

    dialog.resolve(promptValue.trim());
    closeDialog();
  };

  const handleCancel = () => {
    if (!dialog) return;
    if (dialog.kind === 'confirm') dialog.resolve(false);
    else dialog.resolve(null);
    closeDialog();
  };

  return (
    <DialogContext.Provider value={{ confirm, prompt }}>
      {children}

      {dialog ? (
        <div className="modal-overlay" onClick={handleCancel} role="presentation">
          <div
            className="modal-card"
            role="dialog"
            aria-modal="true"
            aria-labelledby="dialog-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className={`modal-icon modal-icon-${dialog.variant ?? 'primary'}`} aria-hidden>
              {dialog.kind === 'prompt' ? '✎' : dialog.variant === 'danger' ? '!' : '?'}
            </div>
            <h3 id="dialog-title" className="modal-title">
              {dialog.title}
            </h3>
            <p className="modal-message">{dialog.message}</p>

            {dialog.kind === 'prompt' ? (
              <div className="modal-field">
                {dialog.multiline ? (
                  <textarea
                    className={`form-input form-textarea${promptError ? ' invalid' : ''}`}
                    value={promptValue}
                    autoFocus
                    onChange={(e) => {
                      setPromptValue(e.target.value);
                      if (promptError) setPromptError('');
                    }}
                    placeholder={dialog.placeholder}
                    rows={4}
                  />
                ) : (
                  <input
                    className={`form-input${promptError ? ' invalid' : ''}`}
                    value={promptValue}
                    autoFocus
                    onChange={(e) => {
                      setPromptValue(e.target.value);
                      if (promptError) setPromptError('');
                    }}
                    placeholder={dialog.placeholder}
                  />
                )}
                {promptError ? <p className="field-error">{promptError}</p> : null}
              </div>
            ) : null}

            <div className="modal-actions">
              <button type="button" className="secondary" onClick={handleCancel}>
                {dialog.cancelText ?? 'Cancel'}
              </button>
              <button
                type="button"
                className={dialog.variant === 'danger' ? 'danger' : ''}
                onClick={handleConfirm}
              >
                {dialog.confirmText ?? (dialog.kind === 'prompt' ? 'Submit' : 'Confirm')}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </DialogContext.Provider>
  );
}

export function useDialog() {
  const context = useContext(DialogContext);
  if (!context) {
    throw new Error('useDialog must be used within DialogProvider');
  }
  return context;
}
