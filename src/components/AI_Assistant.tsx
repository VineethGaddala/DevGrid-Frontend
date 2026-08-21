import { useEffect, useRef, useState } from 'react';

interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
}

interface MockResponse {
  keywords: string[];
  answer: string;
}

const MOCK_RESPONSES: MockResponse[] = [
  {
    keywords: ['main', 'tag', 'semantic'],
    answer:
      'The <main> tag represents the dominant content of the <body>. It should be unique on the page and helps screen readers and search engines identify the primary content, improving accessibility and SEO.',
  },
  {
    keywords: ['html', 'structure', 'boilerplate'],
    answer:
      'A basic HTML document includes <!DOCTYPE html>, an <html> root, a <head> with <title> and <meta>, and a <body> containing your visible content.',
  },
  {
    keywords: ['css', 'flexbox', 'flex'],
    answer:
      'Flexbox is a one-dimensional layout model. Use display: flex on a container and control alignment with justify-content (main axis) and align-items (cross axis).',
  },
  {
    keywords: ['react', 'component', 'props'],
    answer:
      'React components are reusable functions that return JSX. Data flows down via props, and local state is managed with the useState hook.',
  },
  {
    keywords: ['javascript', 'async', 'promise', 'await'],
    answer:
      'async/await lets you write asynchronous code that reads like synchronous code. An async function returns a Promise, and await pauses execution until it resolves.',
  },
  {
    keywords: ['hook', 'usestate', 'useeffect'],
    answer:
      'useState stores reactive state in a function component, while useEffect runs side effects (fetching, subscriptions) after render. Always list dependencies to control when effects run.',
  },
];

const FALLBACK_RESPONSE =
  "That's a great question! I'm a demo assistant with limited knowledge. Try asking about HTML, CSS, JavaScript, or React and I'll do my best to help.";

const SUGGESTED_PROMPTS = [
  'Why do we use the main tag?',
  'What is Flexbox?',
  'How do React props work?',
];

const generateId = () => Math.random().toString(36).slice(2);

const getMockAnswer = (question: string): string => {
  const lower = question.toLowerCase();
  const match = MOCK_RESPONSES.find((res) =>
    res.keywords.some((kw) => lower.includes(kw))
  );
  return match ? match.answer : FALLBACK_RESPONSE;
};

export const AI_Assistant: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: generateId(),
      sender: 'ai',
      text: "Hi! I'm your learning assistant. Ask me anything about web development concepts.",
    },
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: 'smooth',
    });
  }, [messages, isTyping]);

  const handleSend = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    const userMessage: ChatMessage = {
      id: generateId(),
      sender: 'user',
      text: trimmed,
    };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsTyping(true);

    const answer = getMockAnswer(trimmed);
    window.setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        { id: generateId(), sender: 'ai', text: answer },
      ]);
      setIsTyping(false);
    }, 700);
  };

  return (
    <section className="flex flex-col bg-surface-container-lowest border border-outline-variant rounded-card shadow-sm overflow-hidden transition-all duration-300 md:col-span-3 h-[60vh] min-h-[500px]">
      <div className="px-6 py-4 border-b border-outline-variant bg-surface-container-low flex items-center gap-3">
        <span className="material-symbols-outlined text-primary">smart_toy</span>
        <h3 className="font-headline-h3 text-headline-h3 text-heading-gray">
          Ask your doubts
        </h3>
      </div>

      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-6 flex flex-col gap-4"
      >
        {messages.map((msg) =>
          msg.sender === 'user' ? (
            <div
              key={msg.id}
              className="flex gap-4 items-start self-end max-w-[80%]"
            >
              <div className="bg-primary text-on-primary px-4 py-3 rounded-2xl rounded-tr-none text-body-sm shadow-sm">
                {msg.text}
              </div>
            </div>
          ) : (
            <div
              key={msg.id}
              className="flex gap-4 items-start max-w-[80%]"
            >
              <div className="w-8 h-8 rounded-full bg-primary-container flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-primary text-sm">
                  smart_toy
                </span>
              </div>
              <div className="bg-surface-container-low text-on-surface px-4 py-3 rounded-2xl rounded-tl-none text-body-sm shadow-sm">
                {msg.text}
              </div>
            </div>
          )
        )}

        {isTyping && (
          <div className="flex gap-4 items-start max-w-[80%]">
            <div className="w-8 h-8 rounded-full bg-primary-container flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-primary text-sm">
                smart_toy
              </span>
            </div>
            <div className="bg-surface-container-low text-on-surface px-4 py-3 rounded-2xl rounded-tl-none text-body-sm shadow-sm flex items-center gap-1">
              <span className="animate-bounce">.</span>
              <span className="animate-bounce [animation-delay:0.15s]">.</span>
              <span className="animate-bounce [animation-delay:0.3s]">.</span>
            </div>
          </div>
        )}
      </div>

      <div className="px-4 pt-3 flex flex-wrap gap-2">
        {SUGGESTED_PROMPTS.map((prompt) => (
          <button
            key={prompt}
            onClick={() => handleSend(prompt)}
            className="px-3 py-1 text-xs rounded-full border border-outline-variant text-body-gray hover:bg-surface-container-low transition-colors"
          >
            {prompt}
          </button>
        ))}
      </div>

      <div className="p-4 border-t border-outline-variant bg-surface">
        <form
          className="relative flex items-center"
          onSubmit={(e) => {
            e.preventDefault();
            handleSend(input);
          }}
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="w-full pl-4 pr-12 py-3 rounded-input border border-outline-variant bg-white focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all text-body-sm font-body text-on-surface"
            placeholder="Type your doubt here..."
            type="text"
          />
          <button
            type="submit"
            className="absolute right-2 p-2 text-primary hover:bg-surface-container-low rounded-lg transition-colors flex items-center justify-center"
          >
            <span className="material-symbols-outlined icon-fill">send</span>
          </button>
        </form>
      </div>
    </section>
  );
};

export default AI_Assistant;
