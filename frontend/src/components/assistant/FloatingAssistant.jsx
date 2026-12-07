import { useState } from 'react';
import { Bot, X } from 'lucide-react';
import { ChatWindow } from './ChatWindow';

export const FloatingAssistant = () => {
  const [state, setState] = useState('closed');
  const [session, setSession] = useState(0);

  const onButton = () => setState((s) => (s === 'open' ? 'minimized' : 'open'));
  const onClose = () => {
    setState('closed');
    setSession((n) => n + 1);
  };

  return (
    <>
      {state !== 'closed' && (
        <div className={state === 'open' ? '' : 'hidden'}>
          <ChatWindow key={session} onMinimize={() => setState('minimized')} onClose={onClose} />
        </div>
      )}
      <button
        type="button"
        onClick={onButton}
        aria-label={state === 'open' ? 'Minimize assistant' : 'Open assistant'}
        aria-expanded={state === 'open'}
        data-testid="assistant-fab"
        className="fixed bottom-20 right-4 z-[55] flex h-14 w-14 items-center justify-center rounded-full bg-brand-500 text-white shadow-pop transition-[background-color,transform] duration-150 hover:scale-105 hover:bg-brand-600 sm:right-6 lg:bottom-6"
      >
        {state === 'open' ? <X className="h-6 w-6" aria-hidden="true" /> : <Bot className="h-6 w-6" aria-hidden="true" />}
        {state === 'minimized' && <span className="absolute right-0.5 top-0.5 h-3 w-3 rounded-full border-2 border-white bg-healthy" aria-hidden="true" />}
      </button>
    </>
  );
};

export default FloatingAssistant;
