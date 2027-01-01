import { useState, type KeyboardEvent, type RefObject } from 'react';
import { ArrowRight, ChevronRight } from 'lucide-react';
import { eye } from '../brand';
import { NodeId, SCENE_NODES } from './scene';

interface Props {
  input: RefObject<HTMLInputElement>;
  storm: boolean;
  toggleRain: () => void;
  explored: NodeId[];
  vaultOpen: boolean;
  onOpen: (id: NodeId) => void;
}

const buttons = ['help', 'ls', 'rain', 'istanbul'] as const;

type ReplyKind =
  | 'welcome'
  | 'help'
  | 'rain'
  | 'istanbul'
  | 'oracle'
  | 'cat'
  | 'ls'
  | 'opened'
  | 'cleared'
  | 'usage'
  | 'unknown';

interface ReplyState {
  kind: ReplyKind;
  detail?: string;
}

function resolveNode(query: string): NodeId | null {
  const q = query.trim().toLowerCase();
  if (!q) return null;
  const padded = q.length === 1 ? q.padStart(2, '0') : q;
  const match = SCENE_NODES.find(n =>
    n.id === q
    || n.index === q
    || n.index === padded
    || String(Number(n.index)) === q
    || n.label.toLowerCase() === q
    || n.object.toLowerCase() === q
  );
  return match?.id ?? null;
}

function Reply({
  reply, storm, explored, vaultOpen,
}: {
  reply: ReplyState;
  storm: boolean;
  explored: NodeId[];
  vaultOpen: boolean;
}) {
  switch (reply.kind) {
    case 'welcome':
      return <>You found channel <b>00</b>. Type a command or pick one below. Try <b>help</b> for a clue.</>;
    case 'help':
      return (
        <>
          Commands: <b>ls</b>, <b>open</b> 1–5 or a name, <b>clear</b>, <b>rain</b>, <b>istanbul</b>, <b>cat</b>.
          The room also knows my alias. Up and Down recall earlier commands.
        </>
      );
    case 'rain':
      return storm ? 'Heavy rain on the Bosphorus. Run rain again to bring back the drizzle.' : 'Back to a light drizzle.';
    case 'istanbul':
      return (
        <div className="nr-ferry">
          <span>Night ferry &nbsp; / &nbsp; Ticket 034</span>
          <strong>Karaköy → Kadıköy</strong>
          <small>Window seat. Mind the cat.</small>
        </div>
      );
    case 'oracle':
      return (
        <div className="nr-reveal">
          <svg width="72" height="44" viewBox="0 10 72 44" fill="currentColor" aria-hidden="true">
            <path d={eye.bracket} />
            <path transform="rotate(180 36 32)" d={eye.bracket} />
            <path fillRule="evenodd" fill="var(--brass)" d={eye.iris} />
            <path fill="var(--brass)" d={eye.slash} />
          </svg>
          <span>A zero between two brackets. Now you know who’s watching the water.</span>
        </div>
      );
    case 'cat':
      return (
        <div className="nr-reveal">
          <svg width="68" height="48" viewBox="0 0 17 12" shapeRendering="crispEdges" aria-hidden="true">
            <path fill="#d4a359" d="M2 0h2v1h1v1h1v1h5V2h1V1h1V0h2v10h-2v1H4v-1H2Z"/>
            <path fill="#b8843d" d="M3 2h1v1h1v1H3Zm11 0h-1v1h-1v1h2ZM6 3h1v2H6Zm2 0h1v3H8Zm2 0h1v2h-1Z"/>
            <path fill="#111114" d="M5 6h1v2H5Zm6 0h1v2h-1ZM8 8h1v1H8ZM7 9h1v1H7Zm2 0h1v1H9Z"/>
            <path fill="#f3efe6" d="M0 7h4v1H0Zm13 0h4v1h-4ZM1 9h3v1H1Zm12 0h3v1h-3Z"/>
          </svg>
          <span>Too late. The cat took your window seat.</span>
        </div>
      );
    case 'ls':
      return (
        <ul className="nr-console-ls">
          {SCENE_NODES.map(n => {
            const seen = explored.includes(n.id);
            const extra = n.id === 'vault' ? (vaultOpen ? ' · unlocked' : ' · ICE') : '';
            return (
              <li key={n.id}>
                <span>{n.index}</span>
                <span>{n.label}</span>
                <em className={seen ? 'is-explored' : undefined}>{seen ? 'explored' : 'unseen'}{extra}</em>
              </li>
            );
          })}
        </ul>
      );
    case 'opened':
      return <>Opening <b>{reply.detail}</b>.</>;
    case 'cleared':
      return <>Channel cleared.</>;
    case 'usage':
      return <>Usage: <b>open</b> 1–5, or a name such as <b>open vault</b>.</>;
    case 'unknown':
      return <>No reply. Type <b>help</b> for a clue.</>;
  }
}

export default function RoomConsole({ input, storm, toggleRain, explored, vaultOpen, onOpen }: Props) {
  const [reply, setReply] = useState<ReplyState>({ kind: 'welcome' });
  const [history, setHistory] = useState<string[]>([]);
  const [cursor, setCursor] = useState(-1);

  function run(value: string) {
    const raw = value.trim();
    const name = raw.toLowerCase().replace('i\u0307', 'i');
    if (raw) {
      setHistory(prev => [...prev.filter(item => item !== raw), raw].slice(-40));
      setCursor(-1);
    }

    if (name === 'rain') {
      toggleRain();
      setReply({ kind: 'rain' });
    } else if (name === 'help' || name === 'istanbul' || name === 'cat' || name === 'ls') {
      setReply({ kind: name });
    } else if (name === 'clear') {
      setReply({ kind: 'cleared' });
    } else if (name === '0racle' || name === 'oracle') {
      setReply({ kind: 'oracle' });
    } else if (name === 'open' || name.startsWith('open ')) {
      const target = resolveNode(name.slice(4));
      if (!target) setReply({ kind: 'usage' });
      else {
        const node = SCENE_NODES.find(n => n.id === target);
        setReply({ kind: 'opened', detail: node?.label ?? target });
        onOpen(target);
      }
    } else if (!name) {
      setReply({ kind: 'welcome' });
    } else {
      setReply({ kind: 'unknown' });
    }
    if (input.current) input.current.value = '';
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
    if (!history.length) return;
    event.preventDefault();
    const next = event.key === 'ArrowUp'
      ? (cursor < 0 ? history.length - 1 : Math.max(0, cursor - 1))
      : (cursor < 0 ? -1 : cursor + 1 >= history.length ? -1 : cursor + 1);
    setCursor(next);
    if (input.current) input.current.value = next < 0 ? '' : history[next];
  }

  return (
    <div className="nr-console">
      <div className="nr-reply" id="nr-reply" role="status" aria-atomic="true">
        <Reply reply={reply} storm={storm} explored={explored} vaultOpen={vaultOpen} />
      </div>
      <form onSubmit={e => { e.preventDefault(); run(input.current?.value ?? ''); }}>
        <ChevronRight aria-hidden="true" size={18} />
        <input
          ref={input}
          aria-label="Room command"
          aria-describedby="nr-reply"
          placeholder="Type a command"
          maxLength={48}
          autoComplete="off"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="go"
          onKeyDown={onKeyDown}
        />
        <button type="submit" className="nr-btn nr-btn--primary" aria-label="Run command"><ArrowRight aria-hidden="true" size={18} /></button>
      </form>
      <div className="nr-suggestions">
        {buttons.map(name => (
          <button key={name} type="button" className="nr-btn" aria-pressed={name === 'rain' ? storm : undefined}
            onClick={() => run(name)}>{name}</button>
        ))}
      </div>
    </div>
  );
}
