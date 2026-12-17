import React, { useState, useRef, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Send,
  PlusCircle,
  RefreshCw,
  AlertTriangle,
  Copy,
  Check,
  Image as ImageIcon,
  ExternalLink,
  Sparkles,
  BookmarkPlus,
  Brain,
  MessageSquare,
  Trash2,
  Paperclip,
  X,
  Plus,
  PanelLeftOpen,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ChatMessage, CoachMemoryItem, CoachSession } from '../../types';

const SESSIONS_KEY = 'prome_coach_sessions';
const MEMORY_KEY = 'prome_coach_memory';
const LEGACY_HISTORY_KEY = 'prome_coach_history';

function buildWelcomeMessage(name: string, position: string): ChatMessage {
  return {
    id: `init-${Date.now()}`,
    role: 'coach',
    text: `Welcome to the PROME Coaching Room, ${name}. I am your Personal Head Football Coach.\n\nI remember your long-term profile (${position}), weaknesses, and coaching memory across sessions. Send a question, upload a photo of your technique or tactical board for analysis, or generate a custom drill diagram.\n\nWhat are we sharpening today?`,
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  };
}

function createSession(name: string, position: string, title = 'New Coaching Session'): CoachSession {
  const now = new Date().toISOString();
  return {
    id: `cs-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    title,
    createdAt: now,
    updatedAt: now,
    messages: [buildWelcomeMessage(name, position)],
  };
}

function renderFormattedText(text: string): React.ReactNode {
  const lines = text.split('\n');
  return lines.map((line, idx) => {
    const trimmed = line.trim();
    if (!trimmed) {
      return <div key={idx} className="h-2" />;
    }

    const renderInline = (segmentText: string) => {
      const parts = segmentText.split(/(\*\*[^*]+\*\*)/g);
      return parts.map((part, pIdx) => {
        if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
          return (
            <strong key={pIdx} className="font-bold text-theme-primary">
              {part.slice(2, -2)}
            </strong>
          );
        }
        return <React.Fragment key={pIdx}>{part}</React.Fragment>;
      });
    };

    if (trimmed.startsWith('### ')) {
      return (
        <h4 key={idx} className="text-sm font-black font-display uppercase tracking-wide text-accent pt-1">
          {trimmed.slice(4)}
        </h4>
      );
    }

    if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
      return (
        <div key={idx} className="flex items-start gap-2 pl-1">
          <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-accent-solid shrink-0" />
          <span>{renderInline(trimmed.slice(2))}</span>
        </div>
      );
    }

    return <p key={idx}>{renderInline(line)}</p>;
  });
}

export const CoachChat: React.FC = () => {
  const { user, currentStreak, totalMinutesTrained, addGoal } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();

  const [sessions, setSessions] = useState<CoachSession[]>(() => {
    try {
      const raw = localStorage.getItem(SESSIONS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
      const legacy = localStorage.getItem(LEGACY_HISTORY_KEY);
      if (legacy) {
        const parsedLegacy = JSON.parse(legacy);
        if (Array.isArray(parsedLegacy) && parsedLegacy.length > 0) {
          return [
            {
              id: `cs-migrated-${Date.now()}`,
              title: 'Previous Coaching Thread',
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
              messages: parsedLegacy,
            },
          ];
        }
      }
    } catch {
      // ignore storage errors
    }
    return [createSession(user.name, user.position, 'Main Coaching Session')];
  });

  const [activeSessionId, setActiveSessionId] = useState<string>(() => sessions[0]?.id || '');

  const [memories, setMemories] = useState<CoachMemoryItem[]>(() => {
    try {
      const raw = localStorage.getItem(MEMORY_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore
    }
    return [
      {
        id: 'mem-default-1',
        text: `Primary position is ${user.position} with ${user.preferredFoot} preferred foot`,
        category: 'Position',
        createdAt: new Date().toISOString(),
      },
    ];
  });

  const [newMemoryText, setNewMemoryText] = useState('');
  const [newMemoryCategory, setNewMemoryCategory] = useState<CoachMemoryItem['category']>('Goal');
  const [drawerTab, setDrawerTab] = useState<'threads' | 'memory'>('threads');
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  const [input, setInput] = useState('');
  const [attachedImage, setAttachedImage] = useState<{ dataUrl: string; mimeType: string; name: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [streamingReply, setStreamingReply] = useState('');
  const [generatingVisual, setGeneratingVisual] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [savedGoalId, setSavedGoalId] = useState<string | null>(null);
  const [serviceNotice, setServiceNotice] = useState<{
    code?: string;
    message: string;
    setupUrl?: string;
  } | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const activeSession = sessions.find((s) => s.id === activeSessionId) || sessions[0];
  const messages = activeSession?.messages || [];

  useEffect(() => {
    try {
      localStorage.setItem(SESSIONS_KEY, JSON.stringify(sessions.slice(0, 20)));
    } catch {
      // ignore quota
    }
  }, [sessions]);

  useEffect(() => {
    try {
      localStorage.setItem(MEMORY_KEY, JSON.stringify(memories.slice(0, 30)));
    } catch {
      // ignore quota
    }
  }, [memories]);

  // Accept optional ?q= prefill from dashboard quick launcher
  useEffect(() => {
    const q = searchParams.get('q');
    if (q && q.trim()) {
      setInput(q.trim());
      setSearchParams({}, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, streamingReply, loading, generatingVisual]);

  const quickPrompts = [
    'My weak foot passes wobble under pressure. Diagnose my mechanics.',
    `Build a 45-minute pitch session tailored for a ${user.position}.`,
    'How do I scan the pitch before receiving in tight midfield pockets?',
    'Help me reset mentally after making a mistake in a match.',
  ];

  const updateActiveSessionMessages = (updater: (prev: ChatMessage[]) => ChatMessage[], maybeTitle?: string) => {
    setSessions((prev) =>
      prev.map((s) => {
        if (s.id !== activeSession.id) return s;
        const nextMessages = updater(s.messages);
        const computedTitle =
          maybeTitle && (s.title === 'New Coaching Session' || s.title === 'Main Coaching Session')
            ? maybeTitle.slice(0, 34) + (maybeTitle.length > 34 ? '…' : '')
            : s.title;
        return {
          ...s,
          title: computedTitle,
          updatedAt: new Date().toISOString(),
          messages: nextMessages,
        };
      })
    );
  };

  const handleImageFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setAttachedImage({
          dataUrl: reader.result,
          mimeType: file.type || 'image/jpeg',
          name: file.name,
        });
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSend = async (messageText?: string, isRetry = false) => {
    const textToSend = (messageText ?? input).trim();
    if (!textToSend || loading) return;

    const imageSnapshot = !isRetry ? attachedImage : null;

    if (!isRetry) {
      const userMessage: ChatMessage = {
        id: `msg-${Date.now()}`,
        role: 'user',
        text: textToSend,
        attachedImageDataUrl: imageSnapshot?.dataUrl,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      updateActiveSessionMessages((prev) => [...prev, userMessage], textToSend);
    }

    if (!messageText) setInput('');
    if (!isRetry) setAttachedImage(null);
    setLoading(true);
    setStreamingReply('');
    setServiceNotice(null);

    try {
      const historyPayload = messages
        .filter((m) => !m.isError)
        .map((m) => ({
          role: m.role,
          text: m.text,
        }));

      const res = await fetch('/api/coach/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: textToSend,
          history: historyPayload,
          memoryItems: memories,
          stream: true,
          imageData: imageSnapshot
            ? { data: imageSnapshot.dataUrl, mimeType: imageSnapshot.mimeType }
            : null,
          userProfile: {
            name: user.name,
            position: user.position,
            age: user.age,
            experience: user.experience,
            preferredFoot: user.preferredFoot,
            strengths: user.strengths,
            weaknesses: user.weaknesses,
            sessionCount: user.sessions.length,
            totalMinutes: totalMinutesTrained,
            streak: currentStreak,
            goals: user.goals?.map((g) => g.title) || [],
          },
        }),
      });

      const contentType = res.headers.get('content-type') || '';

      if (contentType.includes('text/event-stream') && res.body) {
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';
        let accumulated = '';
        let streamModel = 'gemini-4-hydrogen';
        let streamError: { code?: string; message: string; setupUrl?: string } | null = null;

        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });

          const events = buffer.split('\n\n');
          buffer = events.pop() || '';

          for (const ev of events) {
            const line = ev
              .split('\n')
              .find((l) => l.startsWith('data: '));
            if (!line) continue;
            try {
              const payload = JSON.parse(line.slice(6));
              if (payload.type === 'delta' && typeof payload.text === 'string') {
                accumulated += payload.text;
                setStreamingReply(accumulated);
              } else if (payload.type === 'done') {
                if (payload.model) streamModel = payload.model;
              } else if (payload.type === 'error') {
                streamError = {
                  code: payload.code,
                  message: payload.error || 'AI Coach streaming error.',
                  setupUrl: payload.setupUrl,
                };
              }
            } catch {
              // ignore malformed SSE fragment
            }
          }
        }

        if (streamError) {
          setServiceNotice(streamError);
          updateActiveSessionMessages((prev) => [
            ...prev,
            {
              id: `err-${Date.now()}`,
              role: 'coach',
              text: streamError!.message,
              timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              isError: true,
              retryPayload: textToSend,
            },
          ]);
        } else if (accumulated.trim()) {
          updateActiveSessionMessages((prev) => [
            ...prev,
            {
              id: `coach-${Date.now()}`,
              role: 'coach',
              text: accumulated.trim(),
              modelUsed: streamModel,
              timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            },
          ]);
        }
        return;
      }

      // Non-streaming JSON fallback
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setServiceNotice({
          code: data.code,
          message: data.error || `AI Coach returned HTTP ${res.status}`,
          setupUrl: data.setupUrl,
        });
        updateActiveSessionMessages((prev) => [
          ...prev,
          {
            id: `err-${Date.now()}`,
            role: 'coach',
            text:
              data.error ||
              'Unable to reach the live PROME AI Coach right now. Check the notice above and click Retry.',
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            isError: true,
            retryPayload: textToSend,
          },
        ]);
        return;
      }

      updateActiveSessionMessages((prev) => [
        ...prev,
        {
          id: `coach-${Date.now()}`,
          role: 'coach',
          text: data.reply,
          modelUsed: data.model,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } catch (err: any) {
      const msg = err?.message || 'Network error communicating with PROME backend.';
      setServiceNotice({ code: 'NETWORK_ERROR', message: msg });
      updateActiveSessionMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'coach',
          text: `Connection error: ${msg}`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          isError: true,
          retryPayload: textToSend,
        },
      ]);
    } finally {
      setStreamingReply('');
      setLoading(false);
    }
  };

  const handleGenerateVisual = async () => {
    const promptText =
      input.trim() ||
      messages
        .slice()
        .reverse()
        .find((m) => m.role === 'user')?.text ||
      `${user.position} ball mastery and first-touch cone drill`;

    if (generatingVisual || loading) return;

    setGeneratingVisual(true);
    setServiceNotice(null);

    try {
      const res = await fetch('/api/coach/generate-visual', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: promptText,
          exerciseName: promptText.slice(0, 80),
          category: 'Football Coaching Visual',
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.imageUrl) {
        setServiceNotice({
          code: data.code,
          message: data.error || `Visual generator returned HTTP ${res.status}`,
          setupUrl: data.setupUrl,
        });
        updateActiveSessionMessages((prev) => [
          ...prev,
          {
            id: `vis-err-${Date.now()}`,
            role: 'coach',
            text:
              data.error ||
              'Visual diagram generation is currently unavailable until Gemini billing is enabled for this project.',
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            isError: true,
          },
        ]);
        return;
      }

      updateActiveSessionMessages((prev) => [
        ...prev,
        {
          id: `vis-${Date.now()}`,
          role: 'coach',
          text: `Generated custom visual drill diagram for: **${promptText}**`,
          imageUrl: data.imageUrl,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } catch (err: any) {
      setServiceNotice({
        code: 'NETWORK_ERROR',
        message: err?.message || 'Could not generate visual diagram.',
      });
    } finally {
      setGeneratingVisual(false);
    }
  };

  const handleCreateSession = () => {
    const fresh = createSession(user.name, user.position);
    setSessions((prev) => [fresh, ...prev]);
    setActiveSessionId(fresh.id);
    setServiceNotice(null);
    setMobileDrawerOpen(false);
  };

  const handleDeleteSession = (id: string) => {
    if (sessions.length <= 1) {
      const reset = createSession(user.name, user.position, 'Main Coaching Session');
      setSessions([reset]);
      setActiveSessionId(reset.id);
      return;
    }
    const next = sessions.filter((s) => s.id !== id);
    setSessions(next);
    if (activeSessionId === id && next[0]) {
      setActiveSessionId(next[0].id);
    }
  };

  const handleAddMemory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMemoryText.trim()) return;
    const item: CoachMemoryItem = {
      id: `mem-${Date.now()}`,
      text: newMemoryText.trim(),
      category: newMemoryCategory,
      createdAt: new Date().toISOString(),
    };
    setMemories((prev) => [item, ...prev]);
    setNewMemoryText('');
  };

  const handleDeleteMemory = (id: string) => {
    setMemories((prev) => prev.filter((m) => m.id !== id));
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleSaveAsGoal = async (msg: ChatMessage) => {
    const cleanTitle = msg.text.split('\n')[0].replace(/[*#]/g, '').trim().slice(0, 80) || 'Coach Recommended Drill Focus';
    await addGoal({
      title: cleanTitle,
      category: 'Technical',
      targetDate: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10),
      progress: 0,
      milestones: [
        { text: 'Review coach cues before warm-up', completed: false },
        { text: 'Complete 3 focused pitch sessions on this skill', completed: false },
      ],
      aiTip: msg.text.slice(0, 220),
    });
    setSavedGoalId(msg.id);
    setTimeout(() => setSavedGoalId(null), 2500);
  };

  const sidebarContent = (
    <div className="flex flex-col h-full">
      <div className="grid grid-cols-2 border-b border-theme bg-theme-elevated/60">
        <button
          type="button"
          onClick={() => setDrawerTab('threads')}
          className={`py-2.5 text-[11px] font-mono-sport uppercase font-bold flex items-center justify-center gap-1.5 cursor-pointer border-b-2 transition-colors ${
            drawerTab === 'threads'
              ? 'border-[var(--accent)] text-accent bg-theme-card'
              : 'border-transparent text-theme-muted hover:text-theme-primary'
          }`}
        >
          <MessageSquare className="w-3.5 h-3.5" />
          <span>Threads ({sessions.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setDrawerTab('memory')}
          className={`py-2.5 text-[11px] font-mono-sport uppercase font-bold flex items-center justify-center gap-1.5 cursor-pointer border-b-2 transition-colors ${
            drawerTab === 'memory'
              ? 'border-[var(--accent)] text-accent bg-theme-card'
              : 'border-transparent text-theme-muted hover:text-theme-primary'
          }`}
        >
          <Brain className="w-3.5 h-3.5" />
          <span>Memory ({memories.length})</span>
        </button>
      </div>

      {drawerTab === 'threads' ? (
        <div className="flex-1 flex flex-col p-3 gap-2.5 overflow-y-auto">
          <button
            type="button"
            onClick={handleCreateSession}
            data-testid="new-conversation-btn"
            className="w-full py-2 px-3 rounded-xs btn-accent text-[11px] font-display uppercase flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>New Conversation</span>
          </button>

          <div className="space-y-1.5">
            {sessions.map((s) => {
              const active = s.id === activeSession?.id;
              return (
                <div
                  key={s.id}
                  className={`group flex items-center justify-between gap-2 p-2.5 rounded-xs border text-xs transition-colors ${
                    active
                      ? 'bg-accent-soft border-accent text-theme-primary'
                      : 'bg-theme-elevated/50 border-theme text-theme-secondary hover:text-theme-primary'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setActiveSessionId(s.id);
                      setMobileDrawerOpen(false);
                    }}
                    className="flex-1 text-left min-w-0 cursor-pointer"
                  >
                    <div className="font-bold truncate text-[11px]">{s.title}</div>
                    <div className="text-[10px] font-mono-sport text-theme-muted">
                      {s.messages.length} msgs
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteSession(s.id)}
                    className="p-1 text-theme-muted hover:text-red-500 opacity-70 group-hover:opacity-100 cursor-pointer"
                    title="Delete thread"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="flex-1 flex flex-col p-3 gap-3 overflow-y-auto">
          <p className="text-[11px] text-theme-secondary leading-relaxed">
            Facts saved here stay in your Coach&apos;s long-term context across every session.
          </p>

          <form onSubmit={handleAddMemory} className="space-y-2">
            <select
              value={newMemoryCategory}
              onChange={(e) => setNewMemoryCategory(e.target.value as CoachMemoryItem['category'])}
              className="w-full px-2.5 py-1.5 bg-theme-elevated border border-theme rounded-xs text-[11px] font-mono-sport text-theme-primary"
            >
              <option value="Goal">Goal</option>
              <option value="Position">Position</option>
              <option value="Mechanics">Mechanics</option>
              <option value="Schedule">Schedule</option>
            </select>
            <div className="flex gap-1.5">
              <input
                type="text"
                value={newMemoryText}
                onChange={(e) => setNewMemoryText(e.target.value)}
                placeholder="e.g., Trial match next Sunday"
                data-testid="coach-memory-input"
                className="flex-1 px-2.5 py-1.5 bg-theme-elevated border border-theme rounded-xs text-xs text-theme-primary focus:border-accent focus:outline-hidden"
              />
              <button
                type="submit"
                data-testid="coach-memory-add"
                className="px-2.5 py-1.5 btn-accent rounded-xs cursor-pointer"
                title="Save Coach Memory"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </form>

          <div className="space-y-1.5">
            {memories.map((m) => (
              <div
                key={m.id}
                className="p-2.5 rounded-xs bg-theme-elevated border border-theme flex items-start justify-between gap-2 text-xs"
              >
                <div className="min-w-0">
                  <span className="text-[9px] font-mono-sport uppercase font-bold text-accent block">
                    {m.category}
                  </span>
                  <span className="text-theme-primary text-[11px] leading-snug break-words">{m.text}</span>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteMemory(m.id)}
                  className="text-theme-muted hover:text-red-500 p-0.5 cursor-pointer shrink-0"
                  title="Remove memory"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="flex h-[calc(100vh-11rem)] min-h-[560px] max-w-6xl mx-auto bg-theme-card border border-theme rounded-sm overflow-hidden relative">
      {/* Desktop Left Sidebar (Sessions & Persistent Memory) */}
      <aside className="hidden md:flex md:w-64 lg:w-72 shrink-0 flex-col border-r border-theme bg-theme-card">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileDrawerOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 md:hidden flex">
          <div className="w-72 bg-theme-card border-r border-theme h-full flex flex-col">
            <div className="p-3 border-b border-theme flex items-center justify-between">
              <span className="text-xs font-mono-sport font-bold uppercase text-theme-primary">
                Sessions &amp; AI Memory
              </span>
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(false)}
                className="p-1 text-theme-muted hover:text-theme-primary"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {sidebarContent}
          </div>
          <div className="flex-1" onClick={() => setMobileDrawerOpen(false)} />
        </div>
      )}

      {/* Main Chat Pane */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Coach Header Bar */}
        <div className="px-4 sm:px-5 py-3 bg-theme-elevated border-b border-theme flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              className="md:hidden p-1.5 rounded-xs bg-theme-card border border-theme text-theme-primary cursor-pointer"
              title="Open threads and AI memory"
            >
              <PanelLeftOpen className="w-4 h-4 text-accent" />
            </button>
            <div className="w-9 h-9 rounded-sm bg-accent-solid font-black flex items-center justify-center font-display text-sm shrink-0">
              PM
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold text-theme-primary font-display uppercase tracking-wider truncate">
                  {activeSession?.title || 'PROME AI FOOTBALL COACH'}
                </span>
                <span className="text-[10px] bg-theme-card text-accent px-1.5 py-0.5 rounded-xs border border-accent font-mono-sport">
                  Gemini Live Stream
                </span>
              </div>
              <p className="text-[11px] text-theme-muted font-mono-sport truncate">
                {user.name} · {user.position} · {memories.length} Coach Memories Active
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleGenerateVisual}
              disabled={generatingVisual || loading}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-theme-card hover:border-accent text-xs text-theme-primary font-bold rounded-sm border border-theme transition-colors font-mono-sport disabled:opacity-50 cursor-pointer"
              title="Generate custom AI drill visual diagram"
            >
              <ImageIcon className="w-3.5 h-3.5 text-accent" />
              <span>{generatingVisual ? 'Drawing...' : 'Visualize Drill'}</span>
            </button>
          </div>
        </div>

        {/* Service Notice Banner */}
        {serviceNotice && (
          <div
            role="alert"
            className="px-4 py-3 bg-amber-500/10 border-b border-amber-500/40 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
          >
            <div className="flex items-start gap-2.5 text-theme-primary">
              <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold uppercase font-mono-sport text-amber-500 mr-1.5">
                  {serviceNotice.code === 'BILLING_REQUIRED' ? 'Gemini Billing Required:' : 'AI Service Notice:'}
                </span>
                <span className="text-theme-secondary">{serviceNotice.message}</span>
              </div>
            </div>
            {serviceNotice.setupUrl && (
              <a
                href={serviceNotice.setupUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-500 text-black font-bold text-[11px] rounded-xs shrink-0 self-start sm:self-center hover:bg-amber-400"
              >
                <span>Enable Billing</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>
        )}

        {/* Messages Scroll Area */}
        <div className="flex-1 p-4 lg:p-6 overflow-y-auto space-y-4">
          {messages.map((msg) => {
            const isCoach = msg.role === 'coach';
            return (
              <div
                key={msg.id}
                className={`flex gap-3 max-w-3xl ${isCoach ? 'mr-auto' : 'ml-auto flex-row-reverse'}`}
              >
                <div
                  className={`w-8 h-8 rounded-sm shrink-0 flex items-center justify-center text-xs font-bold font-mono-sport ${
                    msg.isError
                      ? 'bg-amber-500 text-black'
                      : isCoach
                      ? 'bg-accent-solid'
                      : 'bg-theme-elevated text-theme-primary border border-theme'
                  }`}
                >
                  {msg.isError ? '!' : isCoach ? 'AI' : user.name.slice(0, 1).toUpperCase()}
                </div>

                <div
                  className={`rounded-sm p-4 leading-relaxed relative group text-xs lg:text-sm ${
                    msg.isError
                      ? 'bg-amber-500/10 border border-amber-500/40 text-theme-primary'
                      : isCoach
                      ? 'bg-theme-elevated border border-theme text-theme-primary'
                      : 'bg-accent-soft border border-accent text-theme-primary'
                  }`}
                >
                  <div className="flex items-center justify-between gap-4 mb-1.5 text-[10px] font-mono-sport text-theme-muted">
                    <span className={msg.isError ? 'text-amber-500 font-bold' : isCoach ? 'text-accent font-bold' : 'text-theme-secondary font-bold'}>
                      {msg.isError ? 'PROME COACH STATUS' : isCoach ? 'PROME HEAD COACH' : user.name.toUpperCase()}
                    </span>
                    <span>{msg.timestamp}</span>
                  </div>

                  {msg.attachedImageDataUrl && (
                    <div className="mb-3 rounded-sm overflow-hidden border border-theme max-w-xs">
                      <img
                        src={msg.attachedImageDataUrl}
                        alt="Uploaded training frame"
                        className="w-full max-h-56 object-cover"
                      />
                    </div>
                  )}

                  <div className="space-y-1.5 text-theme-primary">{renderFormattedText(msg.text)}</div>

                  {msg.imageUrl && (
                    <div className="mt-3 rounded-sm overflow-hidden border border-theme bg-black/20">
                      <img
                        src={msg.imageUrl}
                        alt="PROME AI Drill Visual"
                        className="w-full max-h-72 object-cover"
                      />
                    </div>
                  )}

                  {msg.isError && msg.retryPayload && (
                    <div className="mt-3 pt-2 border-t border-amber-500/20 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleSend(msg.retryPayload, true)}
                        disabled={loading}
                        className="inline-flex items-center gap-1.5 px-3 py-1 btn-accent text-[11px] uppercase font-mono-sport rounded-xs cursor-pointer"
                      >
                        <RefreshCw className="w-3 h-3" />
                        <span>Retry Message</span>
                      </button>
                    </div>
                  )}

                  {isCoach && !msg.isError && (
                    <div className="mt-2 pt-2 border-t border-theme/50 flex items-center justify-end gap-2 opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                      <button
                        type="button"
                        onClick={() => handleSaveAsGoal(msg)}
                        className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-mono-sport text-theme-muted hover:text-accent cursor-pointer"
                      >
                        <BookmarkPlus className="w-3 h-3" />
                        <span>{savedGoalId === msg.id ? 'Saved!' : 'Save Goal'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCopy(msg.id, msg.text)}
                        className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-mono-sport text-theme-muted hover:text-theme-primary cursor-pointer"
                      >
                        {copiedId === msg.id ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-500" />
                            <span className="text-emerald-500">Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {/* Live Streaming Output Bubble */}
          {streamingReply && (
            <div className="flex gap-3 max-w-3xl mr-auto">
              <div className="w-8 h-8 rounded-sm bg-accent-solid shrink-0 flex items-center justify-center text-xs font-bold font-mono-sport">
                AI
              </div>
              <div className="rounded-sm p-4 leading-relaxed text-xs lg:text-sm bg-theme-elevated border border-accent text-theme-primary">
                <div className="text-[10px] font-mono-sport text-accent font-bold mb-1.5 uppercase">
                  PROME HEAD COACH · STREAMING
                </div>
                <div className="space-y-1.5 text-theme-primary">{renderFormattedText(streamingReply)}</div>
              </div>
            </div>
          )}

          {(loading || generatingVisual) && !streamingReply && (
            <div className="flex gap-3 mr-auto max-w-xl">
              <div className="w-8 h-8 rounded-sm bg-accent-solid shrink-0 flex items-center justify-center text-xs font-bold">
                <Sparkles className="w-4 h-4" />
              </div>
              <div className="bg-theme-elevated border border-theme rounded-sm p-3.5 text-xs text-theme-secondary flex items-center gap-2">
                <span className="font-mono-sport text-theme-muted">
                  {generatingVisual
                    ? 'Rendering custom PROME football drill diagram...'
                    : 'Analyzing player mechanics, history, and uploaded context...'}
                </span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Quick Tactical Prompt Chips */}
        <div className="px-4 py-2 bg-theme-elevated/70 border-t border-theme overflow-x-auto flex gap-2">
          {quickPrompts.map((prompt, i) => (
            <button
              key={i}
              type="button"
              onClick={() => handleSend(prompt)}
              disabled={loading}
              className="shrink-0 px-2.5 py-1 rounded-sm bg-theme-card hover:border-accent text-theme-secondary hover:text-theme-primary text-[11px] font-mono-sport border border-theme transition-colors disabled:opacity-40 cursor-pointer"
            >
              {prompt}
            </button>
          ))}
        </div>

        {/* Input & Multimodal Image Bar */}
        <div className="p-3 lg:p-4 bg-theme-elevated border-t border-theme space-y-2">
          {attachedImage && (
            <div className="flex items-center gap-2.5 p-2 rounded-xs bg-theme-card border border-accent max-w-sm">
              <img
                src={attachedImage.dataUrl}
                alt="Attachment preview"
                className="w-10 h-10 object-cover rounded-xs border border-theme"
              />
              <div className="flex-1 min-w-0">
                <div className="text-[11px] font-bold text-theme-primary truncate">{attachedImage.name}</div>
                <div className="text-[10px] font-mono-sport text-accent">Ready for multimodal Gemini analysis</div>
              </div>
              <button
                type="button"
                onClick={() => setAttachedImage(null)}
                className="p-1 text-theme-muted hover:text-red-500 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex gap-2"
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageFileSelect}
              className="hidden"
              data-testid="coach-image-upload"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={loading}
              title="Attach image (form check, pitch diagram, GPS stats)"
              className="px-3 py-2.5 bg-theme-card border border-theme hover:border-accent text-theme-secondary hover:text-accent rounded-sm flex items-center gap-1.5 text-xs font-mono-sport cursor-pointer shrink-0"
            >
              <Paperclip className="w-4 h-4" />
              <span className="hidden sm:inline">Photo</span>
            </button>

            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask PROME Coach about technique, tactics, conditioning, or upload a photo..."
              disabled={loading}
              className="flex-1 px-4 py-2.5 bg-theme-card border border-theme text-xs lg:text-sm text-theme-primary placeholder:text-theme-muted rounded-sm focus:border-accent focus:outline-hidden disabled:opacity-50"
            />

            <button
              type="submit"
              disabled={!input.trim() || loading}
              className="px-5 py-2.5 btn-accent text-xs uppercase font-display rounded-sm disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1.5 cursor-pointer"
            >
              <span>Send</span>
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>

          <div className="flex items-center justify-between text-[10px] text-theme-muted font-mono-sport">
            <span>PROME AI Coach · Multi-Session + Memory + Multimodal</span>
            <span>Engine: Gemini 4 Hydrogen</span>
          </div>
        </div>
      </div>
    </div>
  );
};
