import React, { useEffect, useRef, useState } from "react";
import {
  checkAiHelperHealth,
  sendAiHelperCompare,
  sendAiHelperMessage,
  type AiHelperTurn,
} from "../api/aiHelper";
import { AiHelperDieIcon } from "./AiHelperDieIcon";
import { CloseIconButton } from "./CloseIconButton";

interface AiHelperModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const DEFAULT_WIDTH = 440;
const DEFAULT_HEIGHT = 540;
const MIN_WIDTH = 320;
const MIN_HEIGHT = 320;
const MIN_TOP_MARGIN = 28;

export const AiHelperModal: React.FC<AiHelperModalProps> = ({ isOpen, onClose }) => {
  const [online, setOnline] = useState<boolean | null>(null);
  const [turns, setTurns] = useState<AiHelperTurn[]>([]);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [compareMode, setCompareMode] = useState(false);
  const [thinkingDots, setThinkingDots] = useState(1);

  useEffect(() => {
    if (!sending) return;
    const id = window.setInterval(() => {
      setThinkingDots((d) => (d % 3) + 1);
    }, 450);
    return () => window.clearInterval(id);
  }, [sending]);
  const [error, setError] = useState<string | null>(null);
  const [size, setSize] = useState<{ width: number; height: number }>({
    width: DEFAULT_WIDTH,
    height: DEFAULT_HEIGHT,
  });
  const [pos, setPos] = useState<{ x: number; y: number }>(() => ({
    x: Math.max(24, window.innerWidth - DEFAULT_WIDTH - 32),
    y: 72,
  }));
  const [dragging, setDragging] = useState(false);
  const [resizing, setResizing] = useState(false);
  const dragOffset = useRef({ dx: 0, dy: 0 });
  const resizeStart = useRef({ x: 0, y: 0, width: DEFAULT_WIDTH, height: DEFAULT_HEIGHT });
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    void checkAiHelperHealth().then((ok) => {
      if (active) setOnline(ok);
    });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      active = false;
      window.removeEventListener("keydown", onKey);
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [turns, error]);

  useEffect(() => {
    if (!dragging) return;
    const onMove = (e: PointerEvent) => {
      const maxX = Math.max(16, window.innerWidth - size.width - 16);
      const maxY = Math.max(MIN_TOP_MARGIN, window.innerHeight - 80);
      setPos({
        x: Math.min(maxX, Math.max(16, e.clientX - dragOffset.current.dx)),
        y: Math.min(maxY, Math.max(MIN_TOP_MARGIN, e.clientY - dragOffset.current.dy)),
      });
    };
    const onUp = () => setDragging(false);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
  }, [dragging, size.width]);

  useEffect(() => {
    if (!resizing) return;
    const onMove = (e: PointerEvent) => {
      const maxWidth = Math.max(MIN_WIDTH, window.innerWidth - pos.x - 16);
      const maxHeight = Math.max(MIN_HEIGHT, window.innerHeight - pos.y - 16);
      const nextWidth = resizeStart.current.width + (e.clientX - resizeStart.current.x);
      const nextHeight = resizeStart.current.height + (e.clientY - resizeStart.current.y);
      setSize({
        width: Math.min(maxWidth, Math.max(MIN_WIDTH, nextWidth)),
        height: Math.min(maxHeight, Math.max(MIN_HEIGHT, nextHeight)),
      });
    };
    const onUp = () => setResizing(false);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
  }, [resizing, pos.x, pos.y]);

  if (!isOpen) return null;

  const handleHeaderPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("button")) return;
    dragOffset.current = { dx: e.clientX - pos.x, dy: e.clientY - pos.y };
    setDragging(true);
  };

  const handleResizePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    e.preventDefault();
    resizeStart.current = {
      x: e.clientX,
      y: e.clientY,
      width: size.width,
      height: size.height,
    };
    setResizing(true);
  };

  const handleNewConversation = () => {
    if (sending) return;
    setTurns([]);
    setDraft("");
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const prompt = draft.trim();
    if (!prompt || sending) return;
    setError(null);
    const nextHistory: AiHelperTurn[] = [...turns, { role: "user", content: prompt }];
    setTurns(nextHistory);
    setDraft("");
    setSending(true);
    try {
      if (compareMode) {
        const cmp = await sendAiHelperCompare(prompt);
        const replies: AiHelperTurn[] = Object.entries(cmp.results).map(([k, v]) => ({
          role: "assistant",
          content: `[${k} — ${v.elapsed_s}s]\n${v.reply}`,
        }));
        setTurns([...nextHistory, ...replies]);
      } else {
        const res = await sendAiHelperMessage(prompt, turns);
        setTurns([...nextHistory, { role: "assistant", content: res.reply }]);
      }
      setOnline(true);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      setError(msg);
      setOnline(false);
    } finally {
      setSending(false);
    }
  };

  const statusDotClass =
    online === true
      ? "ai-helper-status-dot ai-helper-status-dot-online"
      : online === false
        ? "ai-helper-status-dot ai-helper-status-dot-offline"
        : "ai-helper-status-dot";

  const statusLabel =
    online === null ? "Checking AI Helper status" : online ? "Running" : "Stopped";

  return (
    <div
      className={`ai-helper-floating-modal${dragging ? " is-dragging" : ""}${resizing ? " is-resizing" : ""}`}
      role="dialog"
      aria-modal="false"
      aria-labelledby="ai-helper-modal-title"
      style={{
        left: `${pos.x}px`,
        top: `${pos.y}px`,
        width: `${size.width}px`,
        height: `${size.height}px`,
      }}
    >
      <div className="ai-helper-header-die" onPointerDown={handleHeaderPointerDown}>
        <AiHelperDieIcon size="lg" />
      </div>

      <div className="ai-helper-header" onPointerDown={handleHeaderPointerDown}>
        <div className="ai-helper-title-wrap">
          <h3 id="ai-helper-modal-title" className="ai-helper-title">
            AI Helper LemGend
          </h3>
          <span
            className={statusDotClass}
            role="status"
            aria-label={statusLabel}
            title={statusLabel}
          />
        </div>
        <div className="ai-helper-header-actions">
          <button
            id="ai-helper-btn-compare"
            type="button"
            className={`btn-icon-action${compareMode ? " btn-icon-action-primary" : ""}`}
            onClick={() => setCompareMode((prev) => !prev)}
            disabled={sending}
            aria-pressed={compareMode}
            aria-label="Toggle 0.5B vs 1.5B compare mode"
            title={compareMode ? "Compare mode ON (0.5B vs 1.5B)" : "Compare 0.5B vs 1.5B"}
          >
            2x
          </button>
          <button
            id="ai-helper-btn-new-chat"
            type="button"
            className="btn-icon-action"
            onClick={handleNewConversation}
            disabled={sending || (turns.length === 0 && !error)}
            aria-label="New conversation"
            title="New conversation"
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M12 5v14M5 12h14" />
            </svg>
          </button>
          <CloseIconButton
            onClick={onClose}
            ariaLabel="Close AI Helper LemGend"
          />
        </div>
      </div>

      <div className="ai-helper-messages" aria-live="polite">
        {turns.length === 0 && (
          <div className="ai-helper-msg ai-helper-msg-assistant">
            Ask AI Helper LemGend about training pipelines, datasets, CLI commands, or pathologies.
          </div>
        )}
        {turns.map((t, idx) => (
          <div key={idx} className={`ai-helper-msg ai-helper-msg-${t.role}`}>
            {t.content}
          </div>
        ))}
        {sending && (
          <div className="ai-helper-msg ai-helper-msg-assistant" role="status" aria-live="polite">
            <span className="ai-helper-thinking-row">
              <span>{compareMode ? "Comparing 0.5B & 1.5B" : "Thinking"}</span>
              <span className="ai-helper-thinking-brains" aria-hidden="true">
                {[1, 2, 3].map((n) => (
                  <svg
                    key={n}
                    className={`ai-helper-brain-icon${thinkingDots >= n ? " is-active" : ""}`}
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588A4 4 0 1 0 12 18Z" />
                    <path d="M12 5a3 3 0 1 1 5.997.125 4 4 0 0 1 2.526 5.77 4 4 0 0 1-.556 6.588A4 4 0 1 1 12 18Z" />
                  </svg>
                ))}
              </span>
            </span>
          </div>
        )}
        {error && (
          <div className="ai-helper-msg ai-helper-msg-error" role="alert">
            {error}
          </div>
        )}
        <div ref={endRef} />
      </div>

      <form className="ai-helper-form" onSubmit={(e) => void handleSubmit(e)}>
        <input
          type="text"
          className="ai-helper-input"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Ask AI Helper LemGend..."
          aria-label="Message AI Helper LemGend"
          disabled={sending}
        />
        <button type="submit" className="ai-helper-send-btn" disabled={sending || !draft.trim()}>
          {sending ? "..." : "Send"}
        </button>
      </form>

      <div
        className="ai-helper-resize-handle"
        onPointerDown={handleResizePointerDown}
        aria-hidden="true"
        title="Resize"
      />
    </div>
  );
};

export default AiHelperModal;
