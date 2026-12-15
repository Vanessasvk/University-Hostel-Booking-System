// Change request #3: "Bibi", a voice assistant available on every student page.
// Uses the browser's built-in speech recognition and speech synthesis (no extra libraries).
// Students can tap the button and speak, type instead, or turn on "Hey Bibi" so she
// listens for her name in the background while the app is open.
import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { afterWakeWord, answer } from '../utils/bibiBrain';
import Icon from './Icon';

const Recognition = typeof window !== 'undefined' ? window.SpeechRecognition || window.webkitSpeechRecognition : null;
const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window;
const SUGGESTIONS = ['How much do I owe?', 'Book a room', 'Study room seats', 'Report a problem', 'Where can I eat?'];

function MicIcon({ size = 22 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="9" y="3" width="6" height="11" rx="3" />
      <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
    </svg>
  );
}

function speak(text, muted) {
  if (!canSpeak || muted) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text.replace(/GH₵/g, 'Ghana cedis '));
  u.rate = 1;
  u.pitch = 1.15;
  const voice = window.speechSynthesis.getVoices().find((v) => /en-(GB|GH|NG|ZA)/.test(v.lang) && /female|woman|zira|susan|samantha|serena|libby|sonia/i.test(v.name));
  if (voice) u.voice = voice;
  window.speechSynthesis.speak(u);
}

export default function Bibi() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const firstName = user?.name?.split(' ')[0];
  const [open, setOpen] = useState(false);
  const [listening, setListening] = useState(false);
  const [thinking, setThinking] = useState(false);
  const [muted, setMuted] = useState(false);
  const [wake, setWake] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([
    { from: 'bibi', text: `Hi${firstName ? ` ${firstName}` : ''}, I’m Bibi! Ask me anything about your room, payments or life in Bani.` },
  ]);
  const recRef = useRef(null);
  const wakeRef = useRef(null);
  const listRef = useRef(null);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, thinking, open]);

  const ask = useCallback(
    async (text) => {
      const q = text.trim();
      if (!q) return;
      setOpen(true);
      setMessages((m) => [...m, { from: 'me', text: q }]);
      setThinking(true);
      try {
        const reply = await answer(q, { firstName });
        setMessages((m) => [...m, { from: 'bibi', ...reply }]);
        speak(reply.text, muted);
        if (reply.go && reply.to?.startsWith('/')) setTimeout(() => navigate(reply.to), 900);
      } catch {
        setMessages((m) => [...m, { from: 'bibi', text: 'Sorry, something went wrong. Please try again.' }]);
      } finally {
        setThinking(false);
      }
    },
    [firstName, muted, navigate],
  );

  // One-off listening when the mic button is pressed
  function listenOnce() {
    if (!Recognition) {
      setMessages((m) => [...m, { from: 'bibi', text: 'Voice isn’t supported in this browser. Try Chrome, or type your question below.' }]);
      return;
    }
    if (listening) {
      recRef.current?.stop();
      return;
    }
    if (canSpeak) window.speechSynthesis.cancel();
    const rec = new Recognition();
    rec.lang = 'en-GB';
    rec.interimResults = true;
    rec.onresult = (e) => {
      const said = Array.from(e.results).map((r) => r[0].transcript).join(' ');
      setInput(said);
      if (e.results[e.results.length - 1].isFinal) {
        setInput('');
        ask(afterWakeWord(said) ?? said);
      }
    };
    rec.onerror = (e) => {
      if (e.error === 'not-allowed') setMessages((m) => [...m, { from: 'bibi', text: 'I need permission to use your microphone. Allow it in your browser settings, or just type.' }]);
    };
    rec.onend = () => setListening(false);
    recRef.current = rec;
    setListening(true);
    rec.start();
  }

  // "Hey Bibi": keep listening in the background for her name
  useEffect(() => {
    if (!wake || !Recognition) return undefined;
    let stopped = false;
    const rec = new Recognition();
    rec.lang = 'en-GB';
    rec.continuous = true;
    rec.onresult = (e) => {
      const said = e.results[e.results.length - 1][0].transcript;
      const rest = afterWakeWord(said);
      if (rest === null) return;
      setOpen(true);
      if (rest.trim()) ask(rest);
      else {
        const hi = 'Yes? I’m listening.';
        setMessages((m) => [...m, { from: 'bibi', text: hi }]);
        speak(hi, muted);
      }
    };
    rec.onend = () => {
      if (!stopped && !listening) {
        try {
          rec.start();
        } catch {
          /* already started */
        }
      }
    };
    wakeRef.current = rec;
    try {
      rec.start();
    } catch {
      /* ignore */
    }
    return () => {
      stopped = true;
      rec.stop();
    };
  }, [wake, ask, muted, listening]);

  return (
    <>
      {open && (
        <section className="bibi" role="dialog" aria-label="Bibi assistant">
          <header className="bibi__head">
            <span className="bibi__avatar">B</span>
            <div className="col grow">
              <b>Bibi</b>
              <span className="text-xs" style={{ color: 'var(--soft)' }}>
                {listening ? 'Listening…' : thinking ? 'Thinking…' : 'Your Bani assistant'}
              </span>
            </div>
            <button type="button" className="bibi__icon" onClick={() => setMuted(!muted)} aria-label={muted ? 'Turn voice on' : 'Mute voice'} title={muted ? 'Voice off' : 'Voice on'}>
              {muted ? '🔇' : '🔊'}
            </button>
            <button type="button" className="bibi__icon" onClick={() => setOpen(false)} aria-label="Close Bibi">
              <Icon name="x" size={18} />
            </button>
          </header>

          <div className="bibi__list" ref={listRef} aria-live="polite">
            {messages.map((m, i) => (
              <div key={i} className={`bibi__msg bibi__msg--${m.from}`}>
                <span>{m.text}</span>
                {m.to && m.label && (
                  <button
                    type="button"
                    className="bibi__action"
                    onClick={() => (m.to.startsWith('/') ? navigate(m.to) : (window.location.href = m.to))}
                  >
                    {m.label} →
                  </button>
                )}
              </div>
            ))}
            {thinking && <div className="bibi__msg bibi__msg--bibi bibi__typing">• • •</div>}
          </div>

          {messages.length < 3 && (
            <div className="bibi__chips">
              {SUGGESTIONS.map((s) => (
                <button key={s} type="button" onClick={() => ask(s)}>
                  {s}
                </button>
              ))}
            </div>
          )}

          <form
            className="bibi__input"
            onSubmit={(e) => {
              e.preventDefault();
              ask(input);
              setInput('');
            }}
          >
            <input value={input} onChange={(e) => setInput(e.target.value)} placeholder={listening ? 'Listening…' : 'Type or tap the mic'} aria-label="Ask Bibi" />
            <button type="button" className={`bibi__mic ${listening ? 'is-on' : ''}`} onClick={listenOnce} aria-label={listening ? 'Stop listening' : 'Speak to Bibi'}>
              <MicIcon size={18} />
            </button>
          </form>

          {Recognition && (
            <label className="bibi__wake">
              <input type="checkbox" checked={wake} onChange={(e) => setWake(e.target.checked)} /> Listen for “Hey Bibi” while the app is open
            </label>
          )}
        </section>
      )}

      <button
        type="button"
        className={`bibi-fab ${listening || wake ? 'is-on' : ''}`}
        onClick={() => setOpen(!open)}
        aria-label={open ? 'Close Bibi' : 'Open Bibi, your assistant'}
        title="Ask Bibi"
      >
        {open ? <Icon name="x" size={22} /> : <MicIcon />}
        {!open && <span className="bibi-fab__label">Bibi</span>}
      </button>
    </>
  );
}
