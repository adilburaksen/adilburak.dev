import { useState, type RefObject } from 'react';
import { ArrowRight, ChevronRight } from 'lucide-react';
import { eye } from '../brand';

interface Props {
  input: RefObject<HTMLInputElement>;
  storm: boolean;
  toggleRain: () => void;
}

const buttons = ['help', 'rain', 'istanbul'] as const;
type Result = typeof buttons[number] | 'welcome' | 'oracle' | 'cat' | 'unknown';

function Reply({ result, storm }: { result: Result; storm: boolean }) {
  switch (result) {
    case 'welcome':
      return <>You found channel <b>00</b>. Type a command or pick one below. Try <b>help</b> for a clue.</>;
    case 'help':
      return <>Try <b>rain</b> to change the weather or <b>istanbul</b> for a ferry ride. The room also knows my alias.</>;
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
            <path fillRule="evenodd" fill="var(--nr-cyan)" d={eye.iris} />
            <path fill="var(--nr-cyan)" d={eye.slash} />
          </svg>
          <span>A zero between two brackets. Now you know who’s watching the water.</span>
        </div>
      );
    case 'cat':
      return (
        <div className="nr-reveal">
          <svg width="68" height="48" viewBox="0 0 17 12" shapeRendering="crispEdges" aria-hidden="true">
            <path fill="#ffbb70" d="M2 0h2v1h1v1h1v1h5V2h1V1h1V0h2v10h-2v1H4v-1H2Z"/>
            <path fill="#f68756" d="M3 2h1v1h1v1H3Zm11 0h-1v1h-1v1h2ZM6 3h1v2H6Zm2 0h1v3H8Zm2 0h1v2h-1Z"/>
            <path fill="#16162e" d="M5 6h1v2H5Zm6 0h1v2h-1ZM8 8h1v1H8ZM7 9h1v1H7Zm2 0h1v1H9Z"/>
            <path fill="#fff6db" d="M0 7h4v1H0Zm13 0h4v1h-4ZM1 9h3v1H1Zm12 0h3v1h-3Z"/>
          </svg>
          <span>Too late. The cat took your window seat.</span>
        </div>
      );
    case 'unknown':
      return <>No reply. Type <b>help</b> for a clue.</>;
  }
}

export default function RoomConsole({ input, storm, toggleRain }: Props) {
  const [result, setResult] = useState<Result>('welcome');

  function run(value: string) {
    const name = value.trim().toLowerCase().replace('i\u0307', 'i');
    switch (name) {
      case 'rain':
        toggleRain();
        setResult('rain');
        break;
      case 'help':
      case 'istanbul':
      case 'cat':
        setResult(name);
        break;
      case '0racle':
      case 'oracle':
        setResult('oracle');
        break;
      default:
        setResult('unknown');
    }
    if (input.current) input.current.value = '';
  }

  return (
    <div className="nr-console">
      <div className="nr-reply" id="nr-reply" role="status" aria-atomic="true">
        <Reply result={result} storm={storm} />
      </div>
      <form onSubmit={e => { e.preventDefault(); run(input.current?.value ?? ''); }}>
        <ChevronRight aria-hidden="true" size={18} />
        <input ref={input} aria-label="Room command" aria-describedby="nr-reply" placeholder="Type a command" maxLength={32}
          autoComplete="off" autoCapitalize="none" autoCorrect="off" spellCheck={false} enterKeyHint="go" />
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
