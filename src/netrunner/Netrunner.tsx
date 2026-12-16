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

function save(key: string, value: string) {
  try { sessionStorage.setItem(key, value); } catch { /* Optional preferences. */ }
}

export default function Netrunner() {
  const [live, setLive] = useState(false);
  const [sound, setSound] = useState(true);
  const [active, setActive] = useState<NodeId | 'console' | null>(null);
  const [storm, setStorm] = useState(false);
  const [vault, setVault] = useState<Vault>('locked');
  const [caption, setCaption] = useState('');
  const [soundError, setSoundError] = useState(false);
  const audio = useRef<NetrunnerAudio | null>(null);
  const subTimer = useRef<number>();
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const command = useRef<HTMLInputElement>(null);
  const entry = useRef<HTMLButtonElement>(null);
  const previousFocus = useRef<HTMLElement | null>(null);

  useEffect(() => {
    try {
      const v = sessionStorage.getItem(VAULT_KEY);
      if (v === 'cracked' || v === 'skipped') setVault(v);
      setSound(sessionStorage.getItem(AUDIO_KEY) !== 'off');
    } catch { /* Leave defaults when storage is unavailable. */ }
    return () => {
      audio.current?.close();
      audio.current = null;
      window.clearTimeout(subTimer.current);
    };
  }, []);

  // Never start an audio context until the visitor enters the room with sound.
  function enableAudio() {
    try {
      if (!audio.current) {
        audio.current = new NetrunnerAudio();
        audio.current.preloadVoices();
      }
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
    save(AUDIO_KEY, sound ? 'off' : 'on');
    setSound(!sound);
    if (!live) return;
    if (sound) {
      audio.current?.stopMusic();
      audio.current?.stopVoice();
    } else {
      enableAudio();
    }
  }, [live, sound]);

  const openNode = useCallback((id: NodeId) => {
    const node = SCENE_NODES.find(n => n.id === id);
    if (!node || active === id) return;
    if (!active) previousFocus.current = document.activeElement as HTMLElement;
    setActive(id);
    if (sound) audio.current?.glitch(.16);
    speak(id, node.line);
  }, [active, sound, speak]);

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
    save(VAULT_KEY, how);
    if (sound) audio.current?.glitch(.3);
  }

  function panelBody() {
    switch (active) {
      case 'console': return <RoomConsole input={command} storm={storm} toggleRain={() => setStorm(value => !value)} />;
      case 'terminals': return <BreachLogs />;
      case 'shards': return <DataShards />;
      case 'dossier': return <Dossier />;
      case 'door': return <Contact />;
      case 'vault': return vault === 'locked' ? (
        <IceBreaker onCracked={unlock} sfx={sound ? {
          confirm: () => audio.current?.confirm(),
          deny: () => audio.current?.deny(),
          glitch: () => audio.current?.glitch(),
        } : undefined}/>
      ) : (
        <>
          <div className="nr-decrypt-banner">
            {vault === 'cracked' ? 'ICE cleared • CV unlocked' : 'Read-only CV'}
          </div>
          <CvDecrypted />
          <button type="button" className="nr-btn" onClick={() => {
            setVault('locked');
            save(VAULT_KEY, 'locked');
          }}>Play ICE again</button>
        </>
      );
    }
  }

  const current = active === 'console' ? consolePanel : SCENE_NODES.find(n => n.id === active);
  const soundControl = (
    <button type="button" className="nr-btn nr-sound" onClick={toggleSound} aria-pressed={sound}
      title="Toggle sound (M)" aria-label="Sound" aria-keyshortcuts="M">
      {sound ? <Volume2 size={18}/> : <VolumeX size={18}/>}
      <span>Sound {sound ? 'on' : 'off'}</span>
    </button>
  );

  return (
    <div className={`nr-root ${live ? 'is-live' : 'is-boot'}`}>
      <header className="nr-hud">
        <SiteBrand className="nr-brand" />
        {live && <span className="nr-mode">Netrunner</span>}
        <div className="nr-hud-actions">
          {live && (
            <button type="button" className="nr-btn nr-console-trigger" onClick={openConsole}
              aria-label="Open room console" title="Open room console (/)" aria-keyshortcuts="/" aria-haspopup="dialog">
              <Terminal size={19} aria-hidden="true"/><kbd aria-hidden="true">/</kbd>
            </button>
          )}
          {live && soundControl}
          <Link to="/" className="nr-btn nr-exit"><ArrowLeft size={17}/> Back to site</Link>
        </div>
      </header>
      <main id="main" tabIndex={-1} className="nr-main">
        <div className="nr-stage">
          <img className="nr-scene" src={asset('istanbul.webp')} width="1672" height="941"
            alt="A neon-lit room overlooking the Bosphorus at night, with desk monitors, glowing cartridges, a hologram, a safe and a door." />
          <div className={storm ? 'nr-rain nr-storm' : 'nr-rain'} aria-hidden="true"/>
          {live && SCENE_NODES.map(n => (
            <button key={n.id} type="button" className={`nr-hotspot nr-at-${n.id}`}
              onClick={() => openNode(n.id)} aria-haspopup="dialog"
              aria-label={`${n.object} — ${n.label}`} aria-keyshortcuts={String(Number(n.index))}
              ref={n.index === '01' ? entry : undefined}
              onMouseEnter={() => sound && audio.current?.hover()}>
              <span className="nr-beacon"><span>{n.index}</span><span>{n.label}</span></span>
            </button>
          ))}
        </div>
        {!live ? (
          <section className="nr-intro">
            <div className="nr-kicker"><i aria-hidden="true"/>{AUTHOR_ALIAS} &nbsp; / &nbsp; Interactive portfolio</div>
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
                  <button type="button" key={n.id} className="nr-node" onClick={() => openNode(n.id)}
                    aria-haspopup="dialog" aria-keyshortcuts={String(Number(n.index))}
                    onMouseEnter={() => sound && audio.current?.hover()}>
                    <span className="nr-number">{n.index}</span>
                    <Icon size={19} aria-hidden="true"/>{n.label}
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
        <dialog className="nr-panel" ref={dialog} aria-labelledby="nr-panel-title"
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
