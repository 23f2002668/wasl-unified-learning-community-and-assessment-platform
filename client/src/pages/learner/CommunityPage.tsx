import { useState } from 'react';
import {
  Bookmark,
  Heart,
  Image as ImageIcon,
  MessageCircle,
  MessageSquare,
  Send,
  Share2,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { FilterTabs, PageHeader, StatusBadge } from '../../components/ui/Shared';
import { useToast } from '../../context/ToastContext';
import { INITIAL_POSTS, INITIAL_THREADS, type ChatThread, type CommunityPost } from '../../data/learnerData';

export function CommunityPage() {
  const { showToast } = useToast();
  const [view, setView] = useState<'feed' | 'messages'>('feed');
  const [tab, setTab] = useState<'for-you' | 'following' | 'questions' | 'wins'>('for-you');
  const [posts, setPosts] = useState<CommunityPost[]>(INITIAL_POSTS);
  const [liked, setLiked] = useState<Record<string, boolean>>({});
  const [saved, setSaved] = useState<Record<string, boolean>>({});
  const [draft, setDraft] = useState('');
  const [draftTag, setDraftTag] = useState('#StudyWins');
  const [openComments, setOpenComments] = useState<Record<string, boolean>>({});
  const [commentText, setCommentText] = useState<Record<string, string>>({});

  // Messages state
  const [threads, setThreads] = useState<ChatThread[]>(INITIAL_THREADS);
  const [activeThreadId, setActiveThreadId] = useState(INITIAL_THREADS[0].id);
  const [msgInput, setMsgInput] = useState('');
  const [typing, setTyping] = useState(false);

  const visiblePosts = tab === 'for-you' ? posts : posts.filter((p) => p.tab === tab);
  const activeThread = threads.find((t) => t.id === activeThreadId) || threads[0];

  const handlePost = () => {
    if (!draft.trim()) {
      showToast('Write a quick update before posting.', 'danger');
      return;
    }
    const next: CommunityPost = {
      id: `cp-${Date.now()}`,
      author: 'Amina Yusuf',
      initials: 'AY',
      role: 'Frontend Pathway',
      time: 'Just now',
      tab: tab === 'for-you' ? 'wins' : tab,
      tag: draftTag,
      body: draft.trim(),
      likes: 1,
      comments: [],
      shares: 0,
      gradient: 'linear-gradient(135deg,#1D3E8F,#6C8BF5)',
    };
    setPosts([next, ...posts]);
    setDraft('');
    showToast('Published to community feed.', 'success');
  };

  const addComment = (postId: string) => {
    const text = (commentText[postId] || '').trim();
    if (!text) return;
    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId
          ? { ...p, comments: [...p.comments, { author: 'Amina Yusuf', text, time: 'Just now' }] }
          : p
      )
    );
    setCommentText((prev) => ({ ...prev, [postId]: '' }));
    showToast('Comment added.');
  };

  const sendMessage = () => {
    if (!msgInput.trim()) return;
    const text = msgInput.trim();
    const tid = activeThread.id;
    setThreads((prev) =>
      prev.map((t) =>
        t.id === tid
          ? { ...t, unread: 0, messages: [...t.messages, { from: 'me', text, time: 'Now' }] }
          : t
      )
    );
    setMsgInput('');
    setTyping(true);
    window.setTimeout(() => {
      setTyping(false);
      setThreads((prev) =>
        prev.map((t) =>
          t.id === tid
            ? { ...t, messages: [...t.messages, { from: 'them', text: 'Sounds great — happy to review that with you shortly!', time: 'Now' }] }
            : t
        )
      );
    }, 950);
  };

  return (
    <div className="space-y-6 animate-rise">
      <PageHeader
        eyebrow="Community & Peer Chat"
        title="Learner"
        accent="Community"
        subtitle="Share progress, ask cohort questions, and message mentors directly inside WASL."
        actions={
          <div className="inline-flex rounded-xl border p-1" style={{ background: 'var(--surface)', borderColor: 'var(--line)' }}>
            <button
              type="button"
              onClick={() => setView('feed')}
              className="inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-[13px] font-semibold"
              style={{
                background: view === 'feed' ? 'var(--brand-soft)' : 'transparent',
                color: view === 'feed' ? 'var(--brand-deep)' : 'var(--muted)',
              }}
            >
              <Sparkles className="w-3.5 h-3.5" /> Feed
            </button>
            <button
              type="button"
              onClick={() => setView('messages')}
              className="inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-[13px] font-semibold"
              style={{
                background: view === 'messages' ? 'var(--brand-soft)' : 'transparent',
                color: view === 'messages' ? 'var(--brand-deep)' : 'var(--muted)',
              }}
            >
              <MessageSquare className="w-3.5 h-3.5" /> Messages
            </button>
          </div>
        }
      />

      {view === 'feed' ? (
        <div className="grid grid-cols-1 lg:grid-cols-[260px_minmax(0,1fr)_280px] gap-5">
          {/* Profile Rail */}
          <aside className="space-y-4 hidden lg:block">
            <div className="wasl-card-flat p-5 text-center">
              <div
                className="w-16 h-16 rounded-full mx-auto grid place-items-center text-white text-[20px] font-bold"
                style={{ background: 'linear-gradient(135deg,#1D3E8F,#6C8BF5)' }}
              >
                AY
              </div>
              <div className="mt-3 font-semibold text-[15px]" style={{ color: 'var(--ink)' }}>Amina Yusuf</div>
              <div className="text-[12px]" style={{ color: 'var(--muted)' }}>Frontend Pathway · Samarkand</div>
              <div className="grid grid-cols-3 gap-2 mt-4 pt-4 border-t" style={{ borderColor: 'var(--line)' }}>
                <div><div className="font-bold text-[15px] tabular-nums">14</div><div className="text-[11px]" style={{ color: 'var(--faint)' }}>Posts</div></div>
                <div><div className="font-bold text-[15px] tabular-nums">182</div><div className="text-[11px]" style={{ color: 'var(--faint)' }}>Peers</div></div>
                <div><div className="font-bold text-[15px] tabular-nums">640</div><div className="text-[11px]" style={{ color: 'var(--faint)' }}>Pts</div></div>
              </div>
            </div>
          </aside>

          {/* Feed Center */}
          <div className="space-y-4 min-w-0">
            {/* Stories strip */}
            <div className="wasl-card-flat p-4 flex items-center gap-3 overflow-x-auto wasl-scroll">
              {[
                { name: 'Layla', initials: 'LH', g: 'linear-gradient(135deg,#1D3E8F,#6C8BF5)' },
                { name: 'Karim', initials: 'KN', g: 'linear-gradient(135deg,#1D7A4C,#52B788)' },
                { name: 'Sara', initials: 'SQ', g: 'linear-gradient(135deg,#C6782B,#E9B478)' },
                { name: 'Omar', initials: 'OZ', g: 'linear-gradient(135deg,#3A0CA3,#7209B7)' },
                { name: 'Maya', initials: 'MK', g: 'linear-gradient(135deg,#6A1B2E,#B5445E)' },
              ].map((s) => (
                <button
                  key={s.name}
                  type="button"
                  onClick={() => showToast(`Viewing ${s.name}'s daily study note.`)}
                  className="flex flex-col items-center gap-1.5 shrink-0"
                >
                  <span className="p-[2px] rounded-full" style={{ background: 'linear-gradient(135deg, var(--brand), var(--signal))' }}>
                    <span className="w-12 h-12 rounded-full grid place-items-center text-white font-bold text-[13px] border-2" style={{ background: s.g, borderColor: 'var(--surface)' }}>
                      {s.initials}
                    </span>
                  </span>
                  <span className="text-[11.5px] font-medium" style={{ color: 'var(--ink-2)' }}>{s.name}</span>
                </button>
              ))}
            </div>

            {/* Composer */}
            <div className="wasl-card-flat p-4 space-y-3">
              <textarea
                rows={3}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Share a breakthrough, ask a technical question, or post your latest build…"
                className="wasl-input resize-none"
              />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <select value={draftTag} onChange={(e) => setDraftTag(e.target.value)} className="wasl-input w-auto py-1.5 text-[12.5px]">
                    <option>#StudyWins</option>
                    <option>#PostgreSQL</option>
                    <option>#DesignSystems</option>
                    <option>#React19</option>
                    <option>#CareerReady</option>
                  </select>
                  <button type="button" onClick={() => showToast('Image attachments ready.')} className="wasl-btn-ghost py-1.5 px-3 text-[12.5px]">
                    <ImageIcon className="w-3.5 h-3.5" /> Media
                  </button>
                </div>
                <button type="button" onClick={handlePost} className="wasl-btn-primary py-1.5 px-4 text-[13px]">
                  Publish
                </button>
              </div>
            </div>

            <FilterTabs
              active={tab}
              onChange={setTab}
              tabs={[
                { value: 'for-you', label: 'For you' },
                { value: 'following', label: 'Following' },
                { value: 'questions', label: 'Questions' },
                { value: 'wins', label: 'Wins' },
              ]}
            />

            {/* Posts */}
            <div className="space-y-4">
              {visiblePosts.map((post) => {
                const isLiked = Boolean(liked[post.id]);
                const isSaved = Boolean(saved[post.id]);
                const showC = Boolean(openComments[post.id]);
                return (
                  <article key={post.id} className="wasl-card-flat p-5 space-y-3.5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full grid place-items-center text-white text-[13px] font-bold shrink-0" style={{ background: post.gradient }}>
                          {post.initials}
                        </div>
                        <div>
                          <div className="font-semibold text-[14px]" style={{ color: 'var(--ink)' }}>{post.author}</div>
                          <div className="text-[12px]" style={{ color: 'var(--muted)' }}>{post.role} · {post.time}</div>
                        </div>
                      </div>
                      <StatusBadge tone="brand">{post.tag}</StatusBadge>
                    </div>
                    <p className="text-[14px] leading-relaxed" style={{ color: 'var(--ink-2)' }}>{post.body}</p>
                    <div className="flex items-center gap-5 pt-2 border-t text-[12.8px] font-medium" style={{ borderColor: 'var(--line)', color: 'var(--muted)' }}>
                      <button
                        type="button"
                        onClick={() => setLiked((p) => ({ ...p, [post.id]: !p[post.id] }))}
                        className="inline-flex items-center gap-1.5 hover:text-[var(--danger)] transition-colors"
                        style={{ color: isLiked ? 'var(--danger)' : undefined }}
                      >
                        <Heart className="w-4 h-4" fill={isLiked ? 'currentColor' : 'none'} /> {post.likes + (isLiked ? 1 : 0)}
                      </button>
                      <button
                        type="button"
                        onClick={() => setOpenComments((p) => ({ ...p, [post.id]: !p[post.id] }))}
                        className="inline-flex items-center gap-1.5 hover:text-[var(--brand)]"
                      >
                        <MessageCircle className="w-4 h-4" /> {post.comments.length}
                      </button>
                      <button
                        type="button"
                        onClick={() => showToast('Post link copied to clipboard.')}
                        className="inline-flex items-center gap-1.5 hover:text-[var(--brand)]"
                      >
                        <Share2 className="w-4 h-4" /> {post.shares}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setSaved((p) => ({ ...p, [post.id]: !p[post.id] }));
                          showToast(isSaved ? 'Removed from bookmarks.' : 'Saved to bookmarks.');
                        }}
                        className="ml-auto inline-flex items-center gap-1 hover:text-[var(--brand)]"
                        style={{ color: isSaved ? 'var(--brand)' : undefined }}
                      >
                        <Bookmark className="w-4 h-4" fill={isSaved ? 'currentColor' : 'none'} />
                      </button>
                    </div>
                    {showC && (
                      <div className="pt-3 border-t space-y-2.5" style={{ borderColor: 'var(--line)' }}>
                        {post.comments.map((c, idx) => (
                          <div key={idx} className="rounded-lg p-2.5 text-[12.8px]" style={{ background: 'var(--surface-2)' }}>
                            <span className="font-semibold" style={{ color: 'var(--ink)' }}>{c.author}</span>{' '}
                            <span style={{ color: 'var(--faint)' }}>· {c.time}</span>
                            <div className="mt-0.5" style={{ color: 'var(--ink-2)' }}>{c.text}</div>
                          </div>
                        ))}
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={commentText[post.id] || ''}
                            onChange={(e) => setCommentText((p) => ({ ...p, [post.id]: e.target.value }))}
                            onKeyDown={(e) => e.key === 'Enter' && addComment(post.id)}
                            placeholder="Write a reply…"
                            className="wasl-input py-1.5 text-[13px]"
                          />
                          <button type="button" onClick={() => addComment(post.id)} className="wasl-btn-primary py-1.5 px-3">
                            <Send className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          </div>

          {/* Right Rail */}
          <aside className="space-y-4">
            <div className="wasl-card-flat p-5">
              <div className="flex items-center gap-2 mb-3 font-semibold text-[13.5px]" style={{ color: 'var(--ink)' }}>
                <TrendingUp className="w-4 h-4" style={{ color: 'var(--brand)' }} /> Trending Tags
              </div>
              <div className="space-y-2.5">
                {[['#PostgreSQL', '42 posts'], ['#DesignSystems', '38 posts'], ['#React19', '61 posts'], ['#CareerReady', '29 posts']].map(([tag, cnt]) => (
                  <div key={tag} className="flex items-center justify-between text-[13px]">
                    <span className="font-semibold" style={{ color: 'var(--brand)' }}>{tag}</span>
                    <span style={{ color: 'var(--faint)' }}>{cnt}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="wasl-card-flat p-5">
              <div className="font-semibold text-[13.5px] mb-3" style={{ color: 'var(--ink)' }}>Peers to Follow</div>
              <div className="space-y-3">
                {[{ n: 'Tariq Mansoor', r: 'SQL Faculty', i: 'TM' }, { n: 'Maya Al-Khatib', r: 'UI Systems', i: 'MK' }].map((p) => (
                  <div key={p.n} className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-8 h-8 rounded-full grid place-items-center text-[11px] font-bold shrink-0" style={{ background: 'var(--brand-soft)', color: 'var(--brand-deep)' }}>{p.i}</span>
                      <div className="min-w-0">
                        <div className="text-[13px] font-semibold truncate">{p.n}</div>
                        <div className="text-[11px] truncate" style={{ color: 'var(--muted)' }}>{p.r}</div>
                      </div>
                    </div>
                    <button type="button" onClick={() => showToast(`Following ${p.n}.`, 'success')} className="wasl-btn-ghost py-1 px-2.5 text-[11.5px]">
                      Follow
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </aside>
        </div>
      ) : (
        <div className="wasl-card-flat grid grid-cols-1 md:grid-cols-[290px_minmax(0,1fr)] overflow-hidden min-h-[520px]">
          <div className="border-r flex flex-col" style={{ borderColor: 'var(--line)' }}>
            <div className="p-3.5 border-b font-semibold text-[13.5px]" style={{ borderColor: 'var(--line)' }}>Conversations</div>
            <div className="divide-y flex-1 overflow-y-auto" style={{ borderColor: 'var(--line)' }}>
              {threads.map((t) => {
                const active = t.id === activeThread.id;
                const last = t.messages[t.messages.length - 1];
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      setActiveThreadId(t.id);
                      setThreads((prev) => prev.map((x) => (x.id === t.id ? { ...x, unread: 0 } : x)));
                    }}
                    className="w-full p-3.5 flex items-center gap-3 text-left transition-colors hover:bg-[var(--surface-2)]"
                    style={{ background: active ? 'var(--brand-soft)' : undefined }}
                  >
                    <div className="relative shrink-0">
                      <span className="w-10 h-10 rounded-full grid place-items-center text-white text-[12.5px] font-bold" style={{ background: t.gradient }}>{t.initials}</span>
                      {t.online && <span className="absolute right-0 bottom-0 w-2.5 h-2.5 rounded-full border-2" style={{ background: 'var(--success)', borderColor: 'var(--surface)' }} />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-[13.5px] truncate">{t.name}</span>
                        {t.unread > 0 && <span className="rounded-full px-1.5 py-0.5 text-[10px] font-bold text-white" style={{ background: 'var(--signal)' }}>{t.unread}</span>}
                      </div>
                      <div className="text-[12px] truncate" style={{ color: 'var(--muted)' }}>{last?.text}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col">
            <div className="flex items-center gap-3 p-4 border-b" style={{ borderColor: 'var(--line)' }}>
              <span className="w-9 h-9 rounded-full grid place-items-center text-white text-[12px] font-bold" style={{ background: activeThread.gradient }}>{activeThread.initials}</span>
              <div>
                <div className="font-semibold text-[14px]">{activeThread.name}</div>
                <div className="text-[11.5px]" style={{ color: 'var(--muted)' }}>{activeThread.role} · {activeThread.online ? 'Online' : 'Away'}</div>
              </div>
            </div>
            <div className="flex-1 p-4 space-y-3 overflow-y-auto wasl-scroll">
              {activeThread.messages.map((m, i) => (
                <div key={i} className={`flex ${m.from === 'me' ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className="max-w-[75%] rounded-2xl px-3.5 py-2.5 text-[13.5px]"
                    style={{
                      background: m.from === 'me' ? 'var(--brand)' : 'var(--surface-2)',
                      color: m.from === 'me' ? 'var(--toast-fg)' : 'var(--ink)',
                    }}
                  >
                    <div>{m.text}</div>
                    <div className="mt-1 text-[10px] opacity-70 text-right">{m.time}</div>
                  </div>
                </div>
              ))}
              {typing && (
                <div className="text-[12px] italic animate-pulse-soft" style={{ color: 'var(--muted)' }}>
                  {activeThread.name} is typing…
                </div>
              )}
            </div>
            <div className="p-3.5 border-t flex gap-2" style={{ borderColor: 'var(--line)' }}>
              <input
                type="text"
                value={msgInput}
                onChange={(e) => setMsgInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
                placeholder={`Message ${activeThread.name}…`}
                className="wasl-input"
              />
              <button type="button" onClick={sendMessage} className="wasl-btn-primary px-4">
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
