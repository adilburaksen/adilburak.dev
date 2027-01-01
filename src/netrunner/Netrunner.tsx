import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft, ArrowRight, ChevronRight, ContactRound, DoorOpen, Headphones,
  Layers, LockKeyhole, LockKeyholeOpen, MapPin, Monitor, Terminal, Volume2, VolumeX, X,
} from 'lucide-react';
import { Link } from '../router';
import { AUTHOR_ALIAS } from '../constants';
import ConsentBanner from '../components/ConsentBanner';
import SiteBrand from '../components/SiteBrand';
import { INTRO_LINE, NodeId, SCENE_NODES, VoiceId, asset } from './scene';
import { NetrunnerAudio } from './audio';
import { BreachLogs, Contact, CvDecrypted, DataShards, Dossier } from './panels';
import IceBreaker from './IceBreaker';
import RoomConsole from './RoomConsole';
import './netrunner.css';

const VAULT_KEY = 'nr-vault';
const AUDIO_KEY = 'nr-audio';
const EXPLORED_KEY = 'nr-explored';
const NODE_IDS = SCENE_NODES.map(n => n.id);
const consolePanel = { id: 'console', index: '00', object: 'Hidden channel', label: 'Room console', line: '' };
type Vault = 'locked' | 'cracked' | 'skipped';
const icons = { terminals: Monitor, shards: Layers, dossier: ContactRound, vault: LockKeyhole, door: DoorOpen };
const localTime = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/Istanbul', hour: '2-digit', minute: '2-digit', second: '2-digit',
});

function IstanbulTime() {
  const [time, setTime] = useState('');
  useEffect(() => {
    const update = () => setTime(localTime.format(new Date()));
    update();
    const interval = window.setInterval(update, 1000);
    return () => window.clearInterval(interval);
  }, []);
  return <span className="nr-time"><MapPin size={15} aria-hidden="true"/> Istanbul, TR <time>{time}</time></span>;
}

function readLocal(key: string) {
  try { return localStorage.getItem(key); } catch { return null; }
}

function writeLocal(key: string, value: string) {
  try { localStorage.setItem(key, value); } catch { /* Optional preferences. */ }
}

function readSession(key: string) {
  try { return sessionStorage.getItem(key); } catch { return null; }
}

function writeSession(key: string, value: string) {
  try { sessionStorage.setItem(key, value); } catch { /* Optional preferences. */ }
}

function parseExplored(raw: string | null): NodeId[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((id): id is NodeId => NODE_IDS.includes(id));
  } catch {
    return [];
  }
}

export default function Netrunner() {
  const [live, setLive] = useState(false);
  const [sound, setSound] = useState(true);
  const [active, setActive] = useState<NodeId | 'console' | null>(null);
  const [storm, setStorm] = useState(false);
  const [vault, setVault] = useState<Vault>('locked');
  const [explored, setExplored] = useState<NodeId[]>([]);
  const [iceLayer, setIceLayer] = useState(0);
  const [iceMisses, setIceMisses] = useState(0);
  const [caption, setCaption] = useState('');
  const [soundError, setSoundError] = useState(false);
  const audio = useRef<NetrunnerAudio | null>(null);
  const subTimer = useRef<number>();
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const command = useRef<HTMLInputElement>(null);
  const entry = useRef<HTMLButtonElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const previousFocus = useRef<HTMLElement | null>(null);
  const reduceMotion = useRef(false);

  useEffect(() => {
    const storedVault = readSession(VAULT_KEY);
    if (storedVault === 'cracked' || storedVault === 'skipped') setVault(storedVault);
    setSound(readLocal(AUDIO_KEY) !== 'off');
    setExplored(parseExplored(readLocal(EXPLORED_KEY)));
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const syncMotion = () => { reduceMotion.current = motion.matches; };
    syncMotion();
    motion.addEventListener('change', syncMotion);
    return () => {
      motion.removeEventListener('change', syncMotion);
      audio.current?.close();
      audio.current = null;
      window.clearTimeout(subTimer.current);
    };
  }, []);

  function enableAudio() {
    try {
      if (!audio.current) audio.current = new NetrunnerAudio();
      const player = audio.current;
      player.resume();
      player.confirm();
      setSoundError(false);
      void player.startMusic().catch(() => {
        if (player === audio.current) setSoundError(true);
      });
    } catch {
      setSound(false);
      setSoundError(true);
    }
  }

  const speak = useCallback((id: VoiceId, text: string) => {
    window.clearTimeout(subTimer.current);
    setCaption(text);
    subTimer.current = window.setTimeout(() => setCaption(''), 2800 + text.length * 55);
    if (sound) void audio.current?.playVoice(id);
  }, [sound]);

  function enterRoom() {
    if (sound) enableAudio();
    setLive(true);
    speak('intro', INTRO_LINE);
  }

  const toggleSound = useCallback(() => {
    writeLocal(AUDIO_KEY, sound ? 'off' : 'on');
    setSound(!sound);
    if (!live) return;
    if (sound) {
      audio.current?.stopMusic();
      audio.current?.stopVoice();
      audio.current?.suspend();
    } else {
      enableAudio();
    }
  }, [live, sound]);

  const markExplored = useCallback((id: NodeId) => {
    setExplored(prev => {
      if (prev.includes(id)) return prev;
      const next = [...prev, id];
      writeLocal(EXPLORED_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const openNode = useCallback((id: NodeId) => {
    const node = SCENE_NODES.find(n => n.id === id);
    if (!node) return;
    if (!active) previousFocus.current = document.activeElement as HTMLElement;
    setActive(id);
    markExplored(id);
    if (sound) audio.current?.glitch(.16);
    if (id === 'vault' && vault !== 'locked') {
      window.clearTimeout(subTimer.current);
      setCaption('');
      audio.current?.stopVoice();
      return;
    }
    speak(id, node.line);
  }, [active, markExplored, sound, speak, vault]);

  const openConsole = useCallback(() => {
    previousFocus.current = document.activeElement as HTMLElement;
    audio.current?.stopVoice();
    window.clearTimeout(subTimer.current);
    setCaption('');
    setActive('console');
  }, []);

  const closePanel = useCallback(() => {
    audio.current?.stopVoice();
    dialog.current?.close();
    setActive(null);
    setCaption('');
    previousFocus.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    if (live) entry.current?.focus({ preventScroll: true });
  }, [live]);

  useEffect(() => {
    if (!active) return;
    if (!dialog.current?.open) dialog.current?.showModal();
    (command.current ?? heading.current)?.focus({ preventScroll: true });
  }, [active, vault]);

  useEffect(() => {
    const onVis = () => {
      if (document.hidden) audio.current?.suspend();
      else if (live && sound) audio.current?.resume();
    };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, [live, sound]);

  useEffect(() => {
    const el = stage.current;
    if (!el || !live) return;
    const reset = () => {
      el.style.setProperty('--nr-px', '0');
      el.style.setProperty('--nr-py', '0');
    };
    const onMove = (event: PointerEvent) => {
      if (reduceMotion.current || event.pointerType !== 'mouse') return;
      const box = el.getBoundingClientRect();
      if (!box.width || !box.height) return;
      const x = ((event.clientX - box.left) / box.width - 0.5) * 2;
      const y = ((event.clientY - box.top) / box.height - 0.5) * 2;
      el.style.setProperty('--nr-px', x.toFixed(3));
      el.style.setProperty('--nr-py', y.toFixed(3));
    };
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerleave', reset);
    return () => {
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', reset);
      reset();
    };
  }, [live]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey || event.repeat || event.isComposing || active === 'console') return;
      if (event.key.toLowerCase() === 'm') toggleSound();
      if (!live || (active === 'vault' && vault === 'locked')) return;
      if (event.key === '/' && !active) {
        event.preventDefault();
        openConsole();
        return;
      }
      const node = SCENE_NODES[Number(event.key) - 1];
      if (node) openNode(node.id);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [live, active, vault, openNode, openConsole, toggleSound]);

  function unlock(how: Exclude<Vault, 'locked'>) {
    setVault(how);
    writeSession(VAULT_KEY, how);
    if (sound) audio.current?.glitch(.3);
  }

  function replayIce() {
    setVault('locked');
    writeSession(VAULT_KEY, 'locked');
    setIceLayer(0);
    setIceMisses(0);
  }

  function panelBody() {
    switch (active) {
      case 'console':
        return (
          <RoomConsole
            input={command}
            storm={storm}
            toggleRain={() => setStorm(value => !value)}
            explored={explored}
            vaultOpen={vault !== 'locked'}
            onOpen={openNode}
          />
        );
      case 'terminals': return <BreachLogs />;
      case 'shards': return <DataShards />;
      case 'dossier': return <Dossier />;
      case 'door': return <Contact />;
      case 'vault': return vault === 'locked' ? (
        <IceBreaker
          layer={iceLayer}
          misses={iceMisses}
          onProgress={(layer, misses) => { setIceLayer(layer); setIceMisses(misses); }}
          onCracked={unlock}
          sfx={sound ? {
            confirm: () => audio.current?.confirm(),
            deny: () => audio.current?.deny(),
            glitch: () => audio.current?.glitch(),
          } : undefined}
        />
      ) : (
        <>
          <div className="nr-decrypt-banner">
            {vault === 'cracked' ? 'ICE cleared · CV unlocked' : 'Read-only CV'}
          </div>
          <CvDecrypted />
          <button type="button" className="nr-btn" onClick={replayIce}>Play ICE again</button>
        </>
      );
    }
  }

  const current = active === 'console' ? consolePanel : SCENE_NODES.find(n => n.id === active);
  const exploredCount = explored.length;
  const focusClass = live && active && active !== 'console' ? ` is-focus-${active}` : '';
  const soundControl = (
    <button type="button" className="nr-btn nr-sound" onClick={toggleSound} aria-pressed={sound}
      title="Toggle sound (M)" aria-label="Sound" aria-keyshortcuts="M">
      {sound ? <Volume2 size={18}/> : <VolumeX size={18}/>}
      <span>Sound {sound ? 'on' : 'off'}</span>
    </button>
  );

  return (
    <div className={`nr-root ${live ? 'is-live' : 'is-boot'}${focusClass}${vault !== 'locked' ? ' is-vault-open' : ''}`}>
      <header className="nr-hud">
        <SiteBrand className="nr-brand" />
        {live && (
          <span className={`nr-progress${exploredCount === 5 ? ' is-complete' : ''}`}>
            {exploredCount}/5 EXPLORED
          </span>
        )}
        <div className="nr-hud-actions">
          {live && (
            <button type="button" className="nr-btn nr-console-trigger" onClick={openConsole}
              aria-label="Open room console" title="Open room console (/)" aria-keyshortcuts="/" aria-haspopup="dialog">
              <Terminal size={19} aria-hidden="true"/><kbd aria-hidden="true">/</kbd>
            </button>
          )}
          {live && soundControl}
          <Link to="/" className="nr-btn nr-exit"><ArrowLeft size={17}/> Return to Dossier</Link>
        </div>
      </header>
      <main id="main" tabIndex={-1} className="nr-main">
        <div className="nr-viewport">
          <div className="nr-stage" ref={stage}>
            <img className="nr-scene" src={asset('istanbul.webp')} width="1672" height="941"
              alt="A rain-lit room overlooking the Bosphorus at night, with desk monitors, cartridges, a hologram, a safe and a door." />
            <div className={storm ? 'nr-rain nr-storm' : 'nr-rain'} aria-hidden="true"/>
            {live && SCENE_NODES.map(n => (
              <button key={n.id} type="button"
                className={`nr-hotspot nr-at-${n.id}${explored.includes(n.id) ? ' is-explored' : ''}${n.id === 'vault' && vault !== 'locked' ? ' is-unlocked' : ''}${active === n.id ? ' is-active' : ''}`}
                onClick={() => openNode(n.id)} aria-haspopup="dialog"
                aria-label={`${n.object} — ${n.label}`} aria-keyshortcuts={String(Number(n.index))}
                ref={n.index === '01' ? entry : undefined}
                onMouseEnter={() => sound && audio.current?.hover()}>
                <span className="nr-beacon"><span>{n.index}</span><span>{n.label}</span></span>
              </button>
            ))}
          </div>
        </div>
        {!live ? (
          <section className="nr-intro">
            <p className="nr-kicker">{AUTHOR_ALIAS} · Interactive portfolio</p>
            <h1>Netrunner</h1>
            <p>Step into my workspace above the Bosphorus. Explore five objects to find my research, projects, and CV.</p>
            <div className="nr-intro-controls">
              <button type="button" className="nr-btn nr-btn--primary" onClick={enterRoom}>Enter room <ArrowRight size={20}/></button>
              {soundControl}
            </div>
            <div className="nr-tip"><Headphones size={15} aria-hidden="true"/> Headphones recommended</div>
          </section>
        ) : (
          <>
            <h1 className="sr-only">Netrunner room</h1>
            <div role="status" className="nr-sub">
              {!active && caption ? <p><b>{AUTHOR_ALIAS}</b> {caption}</p> :
                <span>Choose an object to explore the room.</span>}
            </div>
            <nav className="nr-nodes" aria-label="Room menu">
              {SCENE_NODES.map(n => {
                const Icon = n.id === 'vault' && vault !== 'locked' ? LockKeyholeOpen : icons[n.id];
                return (
                  <button type="button" key={n.id}
                    className={`nr-node${explored.includes(n.id) ? ' is-explored' : ''}${n.id === 'vault' && vault !== 'locked' ? ' is-unlocked' : ''}`}
                    onClick={() => openNode(n.id)}
                    aria-haspopup="dialog" aria-keyshortcuts={String(Number(n.index))}
                    onMouseEnter={() => sound && audio.current?.hover()}>
                    <span className="nr-number">{n.index}</span>
                    <Icon size={19} aria-hidden="true"/>{n.label}
                    {explored.includes(n.id) && <i className="nr-done" aria-hidden="true"/>}
                    <ChevronRight size={16} className="nr-forward" aria-hidden="true"/>
                  </button>
                );
              })}
            </nav>
          </>
        )}
        {soundError && <p className="nr-warning" role="status">Audio unavailable. Captions are on.</p>}
      </main>
      <footer className="nr-footer">
        <IstanbulTime/>
        {live && <span className="nr-hints">1–5 Open &nbsp; / &nbsp; M Sound &nbsp; / &nbsp; Esc Close</span>}
        <ConsentBanner compact/>
      </footer>

      {current && (
        <dialog className={`nr-panel${active === 'vault' && vault !== 'locked' ? ' is-unlocked' : ''}`} ref={dialog}
          aria-labelledby="nr-panel-title"
          onCancel={e => { e.preventDefault(); closePanel(); }}
          onClick={e => { if (e.target === e.currentTarget) closePanel(); }}>
          <div className="nr-panel-inner">
            <header className="nr-panel-head">
              <div>
                <div className="nr-panel-kicker">{current.index} &nbsp; / &nbsp; {current.object}</div>
                <h2 id="nr-panel-title" ref={heading} tabIndex={-1}>{current.label}</h2>
              </div>
              <button type="button" className="nr-btn" onClick={closePanel} aria-label="Close panel" title="Close (Esc)"><X size={20}/></button>
            </header>
            <div className="nr-panel-body" key={current.id + vault}>
              {current.line && (current.id !== 'vault' || vault === 'locked') && (
                <p className="nr-line"><b>{AUTHOR_ALIAS}</b> {current.line}</p>
              )}
              {panelBody()}
            </div>
          </div>
        </dialog>
      )}
    </div>
  );
}
