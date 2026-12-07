import { useCallback, useEffect, useRef, useState } from 'react';
import { Bot, Minus, Send, X } from 'lucide-react';
import { useUnits } from '../../context/UnitContext';
import { useAlerts } from '../../context/AlertContext';
import { predict } from '../../services/predictionService';
import { getErrorMessage } from '../../services/api';
import { Bubble, ResultBubble, SummaryCard } from './ChatParts';
import { HELP, STEPS, answerQuestion, buildGuidedPayload, parseAnswer, promptFor } from './assistantEngine';

const CHIPS = ['Start guided analysis', 'Latest prediction', 'Machine overview', 'Open alerts'];
let seq = 0;
const msg = (from, text, extra = {}) => ({ id: ++seq, from, text, ...extra });
const greeting = () => [msg('bot', `Hi! ${HELP}`)];

export const ChatWindow = ({ onMinimize, onClose }) => {
  const { unit } = useUnits();
  const { refreshAlerts } = useAlerts();
  const [messages, setMessages] = useState(greeting);
  const [mode, setMode] = useState('idle');
  const [step, setStep] = useState(0);
  const [editing, setEditing] = useState(null);
  const [answers, setAnswers] = useState({});
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const endRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end' });
  }, [messages, mode]);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const push = (...m) => setMessages((list) => [...list, ...m]);
  const ask = useCallback((i) => push(msg('bot', promptFor(STEPS[i], unit), { meta: `Question ${i + 1} of ${STEPS.length}` })), [unit]);

  const startGuided = () => {
    setAnswers({});
    setEditing(null);
    setStep(0);
    setMode('guided');
    ask(0);
  };

  const handleGuided = (text) => {
    const current = editing ? STEPS.findIndex((s) => s.key === editing) : step;
    const parsed = parseAnswer(STEPS[current], text, unit);
    if (parsed.error) {
      push(msg('bot', parsed.error, { error: true }));
      return;
    }
    setAnswers((a) => ({ ...a, [STEPS[current].key]: parsed }));
    if (editing || current === STEPS.length - 1) {
      setEditing(null);
      setMode('summary');
      push(msg('bot', 'Thanks. Please check the summary, edit anything that is wrong, then run the prediction.'));
      return;
    }
    setStep(current + 1);
    ask(current + 1);
  };

  const runPrediction = async () => {
    setBusy(true);
    try {
      const r = await predict(buildGuidedPayload(answers));
      push(msg('bot', '', { result: r }));
      refreshAlerts();
      setMode('idle');
    } catch (err) {
      const details = err?.response?.data?.details;
      push(msg('bot', Array.isArray(details) ? `The API rejected some values: ${details.join('; ')}` : getErrorMessage(err, 'The prediction failed.'), { error: true }));
    } finally {
      setBusy(false);
    }
  };

  const send = async (raw) => {
    const text = raw.trim();
    if (!text || busy) return;
    setInput('');
    push(msg('user', text));
    if (/^(cancel|stop|quit)$/i.test(text) && mode !== 'idle') {
      setMode('idle');
      push(msg('bot', 'Guided analysis cancelled.'));
      return;
    }
    if (mode === 'guided') return handleGuided(text);
    if (mode === 'summary') {
      if (/^(yes|confirm|run|ok)$/i.test(text)) return runPrediction();
      push(msg('bot', 'Use the edit buttons in the summary, or type "confirm" to run the prediction.'));
      return;
    }
    setBusy(true);
    try {
      const res = await answerQuestion(text);
      if (res.start) startGuided();
      else push(msg('bot', res.text));
    } catch (err) {
      push(msg('bot', getErrorMessage(err, 'I could not fetch that data.'), { error: true }));
    } finally {
      setBusy(false);
    }
  };

  const onEdit = (key) => {
    setEditing(key);
    setMode('guided');
    const i = STEPS.findIndex((s) => s.key === key);
    push(msg('bot', promptFor(STEPS[i], unit), { meta: `Editing question ${i + 1} of ${STEPS.length}` }));
  };

  return (
    <section role="dialog" aria-label="PredictX assistant" data-testid="assistant-window" className="fixed bottom-36 right-4 z-[55] flex h-[min(620px,calc(100dvh-13rem))] lg:bottom-24 lg:h-[min(620px,calc(100dvh-8rem))] w-[min(calc(100vw-2rem),400px)] animate-fade-up flex-col overflow-hidden rounded-card border border-line bg-surface shadow-pop sm:right-6">
      <header className="flex items-center justify-between bg-console px-4 py-3 text-white">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-500"><Bot className="h-4 w-4" aria-hidden="true" /></div>
          <div>
            <p className="text-sm font-bold">Assistant</p>
            <p className="text-[11px] text-white/60">Rule-based · no AI chat model</p>
          </div>
        </div>
        <div className="flex gap-1">
          <button type="button" onClick={onMinimize} aria-label="Minimize assistant" data-testid="assistant-minimize-btn" className="rounded-lg p-1.5 hover:bg-white/10"><Minus className="h-4 w-4" /></button>
          <button type="button" onClick={onClose} aria-label="Close assistant" data-testid="assistant-close-btn" className="rounded-lg p-1.5 hover:bg-white/10"><X className="h-4 w-4" /></button>
        </div>
      </header>
      <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4" aria-live="polite" data-testid="assistant-messages">
        {messages.map((m) => (m.result ? <ResultBubble key={m.id} r={m.result} /> : <Bubble key={m.id} m={m} />))}
        {mode === 'summary' && <SummaryCard answers={answers} onEdit={onEdit} onConfirm={runPrediction} onCancel={() => send('cancel')} running={busy} />}
        <div ref={endRef} />
      </div>
      {mode === 'idle' && (
        <div className="flex flex-wrap gap-1.5 border-t border-line px-3 pt-3">
          {CHIPS.map((c) => (
            <button key={c} type="button" onClick={() => send(c)} disabled={busy} data-testid={`assistant-chip-${c.toLowerCase().replaceAll(' ', '-')}`} className="rounded-full border border-brand-200 bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700 hover:bg-brand-100 disabled:opacity-50">{c}</button>
          ))}
        </div>
      )}
      <form onSubmit={(e) => { e.preventDefault(); send(input); }} className="flex items-center gap-2 p-3">
        <label htmlFor="assistant-input" className="sr-only">Message</label>
        <input id="assistant-input" ref={inputRef} value={input} onChange={(e) => setInput(e.target.value)} placeholder={mode === 'guided' ? 'Type your answer…' : 'Ask about your machines…'} className="field-input" autoComplete="off" data-testid="assistant-input" />
        <button type="submit" disabled={!input.trim() || busy} aria-label="Send" data-testid="assistant-send-btn" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-500 text-white hover:bg-brand-600 disabled:opacity-50"><Send className="h-4 w-4" /></button>
      </form>
    </section>
  );
};

export default ChatWindow;
