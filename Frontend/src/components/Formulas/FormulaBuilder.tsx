import React, {
  KeyboardEventHandler,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react';
import Editor from 'react-simple-code-editor';
import Prism from 'prismjs';
import 'prismjs/components/prism-javascript';
import 'prismjs/themes/prism.css';

const OPERATORS = ['+', '-', '*', '/', '(', ')'];

type FormulaEditorProps = {
  value: string;
  onChange: (next: string) => void;
  attributes: string[];
  placeholder?: string;
};

const FormulaEditor: React.FC<FormulaEditorProps> = ({
  value,
  onChange,
  attributes,
  placeholder = 'Start typing a formula',
}) => {
  const textareaId = useId();
  const containerRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const [caret, setCaret] = useState({ start: 0, end: 0 });
  const [isFocused, setIsFocused] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const syncTextareaRef = () => {
    if (containerRef.current) {
      const textarea = containerRef.current.querySelector(
        'textarea',
      ) as HTMLTextAreaElement | null;
      if (textarea) {
        textareaRef.current = textarea;
        return;
      }
    }
    textareaRef.current = document.getElementById(
      textareaId,
    ) as HTMLTextAreaElement | null;
  };

  useEffect(() => {
    syncTextareaRef();
  }, [textareaId, value]);

  const scheduleCaretUpdate = () =>
    requestAnimationFrame(() => {
      syncTextareaRef();
      if (textareaRef.current) {
        setCaret({
          start: textareaRef.current.selectionStart ?? 0,
          end: textareaRef.current.selectionEnd ?? 0,
        });
      }
    });

  const insertTokenAtCaret = (token: string) => {
    const start = caret.start;
    const end = caret.end;
    const nextValue = value.slice(0, start) + token + value.slice(end);
    const nextCaret = start + token.length;
    onChange(nextValue);
    requestAnimationFrame(() => {
      syncTextareaRef();
      if (textareaRef.current) {
        textareaRef.current.selectionStart = nextCaret;
        textareaRef.current.selectionEnd = nextCaret;
      }
      setCaret({ start: nextCaret, end: nextCaret });
    });
  };

  const handleInput = (nextValue: string) => {
    onChange(nextValue);
    scheduleCaretUpdate();
  };

  const currentToken = useMemo(() => {
    const uptoCaret = value.slice(0, caret.start);
    const match = uptoCaret.match(/([A-Za-z0-9_]+)$/);
    if (!match) return null;
    const word = match[1];
    return {
      text: word,
      start: caret.start - word.length,
      end: caret.start,
    };
  }, [value, caret.start]);

  const suggestions = useMemo(() => {
    if (!isFocused || !currentToken?.text) return [];
    const query = currentToken.text.toLowerCase();
    const attrMatches = attributes.filter((attr) =>
      attr.toLowerCase().includes(query),
    );
    const operatorMatches = OPERATORS.filter((op) =>
      op.toLowerCase().startsWith(query),
    );
    const combined = [...attrMatches, ...operatorMatches];
    return Array.from(new Set(combined)).slice(0, 12);
  }, [attributes, currentToken, isFocused]);

  useEffect(() => {
    setActiveIndex(0);
  }, [suggestions.length, currentToken?.text]);

  const applySuggestion = (text?: string) => {
    if (!currentToken) return;
    const token = text ?? suggestions[activeIndex];
    if (!token) return;
    const nextValue =
      value.slice(0, currentToken.start) +
      token +
      value.slice(currentToken.end);
    const nextCaret = currentToken.start + token.length;
    onChange(nextValue);
    requestAnimationFrame(() => {
      syncTextareaRef();
      if (textareaRef.current) {
        textareaRef.current.selectionStart = nextCaret;
        textareaRef.current.selectionEnd = nextCaret;
      }
      setCaret({ start: nextCaret, end: nextCaret });
    });
  };

  const handleKeyDown: KeyboardEventHandler<Element> = (event) => {
    if (!(event.currentTarget instanceof HTMLTextAreaElement)) return;
    if (!suggestions.length) return;

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((prev) => (prev + 1) % suggestions.length);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((prev) =>
        prev === 0 ? suggestions.length - 1 : prev - 1,
      );
    } else if (event.key === 'Enter' || event.key === 'Tab') {
      event.preventDefault();
      applySuggestion();
    }
  };

  const suggestionsOpen = isFocused && suggestions.length > 0;

  return (
    <div ref={containerRef} className="space-y-2">
      <div className="max-h-24 overflow-y-auto rounded border bg-gray-50 p-2 text-xs">
        {attributes.length ? (
          <div className="flex flex-wrap gap-2">
            {attributes.map((attr) => (
              <button
                key={attr}
                type="button"
                onClick={() => insertTokenAtCaret(attr)}
                className="rounded border bg-white px-2 py-1 hover:bg-blue-50"
              >
                {attr}
              </button>
            ))}
          </div>
        ) : (
          <span className="text-gray-500">No attributes available.</span>
        )}
      </div>
      <div className="relative rounded-lg border bg-white focus-within:ring-2 focus-within:ring-blue-400">
        {!value && placeholder && (
          <span className="pointer-events-none absolute left-3 top-3 text-sm text-gray-400">
            {placeholder}
          </span>
        )}
        <Editor
          value={value}
          onValueChange={handleInput}
          highlight={(code) =>
            Prism.highlight(code, Prism.languages.javascript, 'javascript')
          }
          padding={12}
          textareaId={textareaId}
          textareaClassName="outline-none"
          className="bg-transparent"
          onFocus={() => {
            setIsFocused(true);
            scheduleCaretUpdate();
          }}
          onBlur={() => setIsFocused(false)}
          onClick={scheduleCaretUpdate}
          onKeyUp={scheduleCaretUpdate}
          onKeyDown={handleKeyDown}
          style={{
            minHeight: 96,
            fontFamily: 'SFMono-Regular, Menlo, Monaco, Consolas, monospace',
            fontSize: 14,
          }}
        />
      </div>

      {suggestionsOpen && (
        <div className="max-h-48 overflow-y-auto rounded-lg border bg-white shadow">
          {suggestions.map((option, idx) => (
            <button
              key={`${option}-${idx}`}
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                applySuggestion(option);
              }}
              className={`flex w-full items-center justify-between px-3 py-2 text-sm ${
                idx === activeIndex ? 'bg-blue-50 text-blue-700' : ''
              }`}
            >
              <span>{option}</span>
              <span className="text-xs opacity-60">
                {idx === activeIndex ? 'Enter' : ''}
              </span>
            </button>
          ))}
        </div>
      )}

      {/* <div className="flex flex-wrap gap-2">
        {OPERATORS.map((op) => (
          <button
            key={op}
            type="button"
            onClick={() => insertTokenAtCaret(` ${op} `)}
            className="rounded border px-2 py-1 text-xs text-gray-700 hover:bg-gray-100"
          >
            {op}
          </button>
        ))}
      </div> */}
    </div>
  );
};

export default FormulaEditor;
