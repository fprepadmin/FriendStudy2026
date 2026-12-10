"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Disc3,
  Music,
  Pause,
  Play,
  Plus,
  SkipBack,
  SkipForward,
  Trash2,
  Volume2,
  X,
} from "lucide-react";
import { createPortal } from "react-dom";
import type { PersonalTrack } from "@/types";

export type { PersonalTrack };

const DEFAULT_TRACKS: PersonalTrack[] = [
  {
    id: "builtin_lofi",
    title: "🎹 Nhạc Lofi êm dịu (Phát trực tiếp)",
    url: "builtin://lofi",
    kind: "builtin_lofi",
  },
  {
    id: "builtin_rain",
    title: "🌧️ Tiếng mưa nhẹ tập trung (Phát trực tiếp)",
    url: "builtin://rain",
    kind: "builtin_rain",
  },
  {
    id: "yt_lofi",
    title: "Lofi Hip Hop Radio — Beats to Study",
    url: "https://www.youtube.com/watch?v=jfKfPfyJRdk",
    kind: "youtube",
  },
];

function extractYoutubeId(url: string): string | null {
  try {
    const u = new URL(url.trim());
    if (u.hostname.includes("youtu.be")) {
      return u.pathname.replace("/", "").split("?")[0] || null;
    }
    if (u.hostname.includes("youtube.com")) {
      if (u.pathname.startsWith("/shorts/")) {
        return u.pathname.split("/")[2] || null;
      }
      return u.searchParams.get("v");
    }
  } catch {
    return null;
  }
  return null;
}

export function CassetteDeckGraphic({
  playing,
  trackTitle,
  onClick,
}: {
  playing: boolean;
  trackTitle?: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={
        playing && trackTitle
          ? `Đang phát: ${trackTitle} — Nhấn để mở cát-xét`
          : "Nhấn để bật nhạc trên máy cát-xét của bạn"
      }
      className="group relative flex flex-col items-center cursor-pointer transition-transform hover:scale-[1.03]"
    >
      {/* Realistic Retro Boombox / Cassette Deck sitting FLUSH on shelf */}
      <svg
        width="114"
        height="64"
        viewBox="0 0 136 76"
        fill="none"
        className="drop-shadow-[0_4px_6px_rgba(15,23,42,0.22)]"
        aria-hidden="true"
      >
        {/* Antenna */}
        <line x1="112" y1="14" x2="128" y2="2" stroke="#64748b" strokeWidth="2.2" strokeLinecap="round" />
        <circle cx="128" cy="2" r="2" fill="#94a3b8" />

        {/* Carry Handle */}
        <path d="M38 14 L38 7 Q38 4 42 4 L94 4 Q98 4 98 7 L98 14" stroke="#475569" strokeWidth="3.5" fill="none" />

        {/* Main Boombox Body */}
        <rect x="8" y="14" width="120" height="58" rx="9" fill="#334155" stroke="#1e293b" strokeWidth="2.5" />
        <rect x="12" y="18" width="112" height="50" rx="6" fill="#475569" />

        {/* Left Speaker Grille */}
        <circle cx="28" cy="44" r="13" fill="#1e293b" stroke="#64748b" strokeWidth="1.5" />
        <circle cx="28" cy="44" r="8" fill="#0f172a" />
        <circle cx="28" cy="44" r="2.5" fill="#475569" />

        {/* Right Speaker Grille */}
        <circle cx="108" cy="44" r="13" fill="#1e293b" stroke="#64748b" strokeWidth="1.5" />
        <circle cx="108" cy="44" r="8" fill="#0f172a" />
        <circle cx="108" cy="44" r="2.5" fill="#475569" />

        {/* Center Cassette Compartment */}
        <rect x="45" y="23" width="46" height="32" rx="4" fill="#fef3c7" stroke="#1e293b" strokeWidth="2" />
        <rect x="49" y="30" width="38" height="14" rx="4" fill="#1e293b" />

        {/* Left Spinning Toothed Reel */}
        <g
          style={{
            transformBox: "fill-box",
            transformOrigin: "center",
            animation: playing ? "spin 1.8s linear infinite" : "none",
          }}
        >
          <circle cx="58" cy="37" r="5.2" fill="#ffffff" />
          <line x1="58" y1="32.5" x2="58" y2="41.5" stroke="#334155" strokeWidth="1.4" />
          <line x1="53.5" y1="37" x2="62.5" y2="37" stroke="#334155" strokeWidth="1.4" />
          <circle cx="58" cy="37" r="1.8" fill="#0f172a" />
        </g>

        {/* Right Spinning Toothed Reel */}
        <g
          style={{
            transformBox: "fill-box",
            transformOrigin: "center",
            animation: playing ? "spin 1.8s linear infinite" : "none",
          }}
        >
          <circle cx="78" cy="37" r="5.2" fill="#ffffff" />
          <line x1="78" y1="32.5" x2="78" y2="41.5" stroke="#334155" strokeWidth="1.4" />
          <line x1="73.5" y1="37" x2="82.5" y2="37" stroke="#334155" strokeWidth="1.4" />
          <circle cx="78" cy="37" r="1.8" fill="#0f172a" />
        </g>

        {/* Status LED & Deck Buttons */}
        <circle cx="50" cy="61" r="2.2" fill={playing ? "#22c55e" : "#f59e0b"} />
        <rect x="56" y="59" width="7" height="4" rx="1" fill="#e2e8f0" />
        <rect x="65" y="59" width="7" height="4" rx="1" fill="#e2e8f0" />
        <rect x="74" y="59" width="7" height="4" rx="1" fill="#f43f5e" />
      </svg>

      {/* No pill underneath so boombox sits directly on the wooden shelf! */}
    </button>
  );
}

export function PersonalCassetteModal({
  userId,
  savedTracks,
  onSaveTracks,
  open,
  onClose,
  playing,
  setPlaying,
  currentTrack,
  setCurrentTrack,
}: {
  userId?: string;
  savedTracks?: PersonalTrack[];
  onSaveTracks?: (tracks: PersonalTrack[]) => Promise<void>;
  open: boolean;
  onClose: () => void;
  playing: boolean;
  setPlaying: (v: boolean) => void;
  currentTrack: PersonalTrack | null;
  setCurrentTrack: (t: PersonalTrack | null) => void;
}) {
  const storageKey = `friendstudy_cassette_v2_${userId || "guest"}`;
  const [tracks, setTracks] = useState<PersonalTrack[]>(DEFAULT_TRACKS);
  const [newTitle, setNewTitle] = useState("");
  const [newUrl, setNewUrl] = useState("");
  const [volume, setVolume] = useState(0.55);
  const [mounted, setMounted] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const ytIframeRef = useRef<HTMLIFrameElement | null>(null);
  const ctxRef = useRef<AudioContext | null>(null);
  const gainRef = useRef<GainNode | null>(null);
  const stopSynthRef = useRef<(() => void) | null>(null);

  function sendYtCommand(func: string, args: unknown[] = []) {
    try {
      ytIframeRef.current?.contentWindow?.postMessage(
        JSON.stringify({ event: "command", func, args }),
        "*"
      );
    } catch {
      // ignore
    }
  }

  useEffect(() => {
    setMounted(true);
    if (savedTracks && savedTracks.length > 0) {
      setTracks(savedTracks);
      if (!currentTrack) setCurrentTrack(savedTracks[0]);
      return;
    }
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) {
        const parsed = JSON.parse(raw) as PersonalTrack[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          setTracks(parsed);
          if (!currentTrack) setCurrentTrack(parsed[0]);
          return;
        }
      }
    } catch {
      // ignore
    }
    if (!currentTrack) setCurrentTrack(DEFAULT_TRACKS[0]);
  }, [storageKey, savedTracks]);

  function saveTracks(next: PersonalTrack[]) {
    setTracks(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      // ignore
    }
    if (onSaveTracks) {
      void onSaveTracks(next);
    }
  }

  // Stop any built-in Web Audio synth
  function stopBuiltinSynth() {
    if (stopSynthRef.current) {
      stopSynthRef.current();
      stopSynthRef.current = null;
    }
  }

  // Start built-in Web Audio Lofi Chord Pad or Soft Rain
  function startBuiltinSynth(kind: "builtin_lofi" | "builtin_rain") {
    stopBuiltinSynth();
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;

    if (!ctxRef.current) {
      ctxRef.current = new AudioCtx();
    }
    const ctx = ctxRef.current;
    if (ctx.state === "suspended") {
      void ctx.resume();
    }

    const masterGain = ctx.createGain();
    masterGain.gain.value = volume;
    masterGain.connect(ctx.destination);
    gainRef.current = masterGain;

    if (kind === "builtin_rain") {
      // Soft filtered pink/white noise rain ambience
      const bufferSize = ctx.sampleRate * 2;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      let b0 = 0;
      let b1 = 0;
      let b2 = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99765 * b0 + white * 0.099046;
        b1 = 0.963 * b1 + white * 0.2965164;
        b2 = 0.57 * b2 + white * 1.0526913;
        data[i] = (b0 + b1 + b2 + white * 0.1848) * 0.08;
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      noise.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 1100;

      noise.connect(filter);
      filter.connect(masterGain);
      noise.start();

      stopSynthRef.current = () => {
        try {
          noise.stop();
          noise.disconnect();
        } catch {
          // ignore
        }
      };
      return;
    }

    // Gentle warm Lofi chord progression (Cmaj7 -> Am7 -> Fmaj7 -> G6)
    const chords = [
      [261.63, 329.63, 392.0, 493.88],
      [220.0, 261.63, 329.63, 392.0],
      [174.61, 220.0, 261.63, 329.63],
      [196.0, 246.94, 293.66, 329.63],
    ];
    let chordIdx = 0;
    let activeOscs: OscillatorNode[] = [];

    const playChord = () => {
      activeOscs.forEach((o) => {
        try {
          o.stop();
          o.disconnect();
        } catch {
          // ignore
        }
      });
      activeOscs = [];

      const freqs = chords[chordIdx % chords.length];
      chordIdx += 1;

      const chordGain = ctx.createGain();
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 650;

      const now = ctx.currentTime;
      chordGain.gain.setValueAtTime(0.001, now);
      chordGain.gain.linearRampToValueAtTime(0.14, now + 0.6);
      chordGain.gain.exponentialRampToValueAtTime(0.02, now + 3.4);

      chordGain.connect(filter);
      filter.connect(masterGain);

      freqs.forEach((f) => {
        const osc = ctx.createOscillator();
        osc.type = "triangle";
        osc.frequency.value = f;
        osc.connect(chordGain);
        osc.start(now);
        osc.stop(now + 3.5);
        activeOscs.push(osc);
      });
    };

    playChord();
    const timer = setInterval(playChord, 3500);

    stopSynthRef.current = () => {
      clearInterval(timer);
      activeOscs.forEach((o) => {
        try {
          o.stop();
          o.disconnect();
        } catch {
          // ignore
        }
      });
      activeOscs = [];
    };
  }

  // Sync audio & built-in synth with playing/currentTrack
  useEffect(() => {
    if (gainRef.current) {
      gainRef.current.gain.value = volume;
    }
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }

    if (!playing || !currentTrack) {
      stopBuiltinSynth();
      if (audioRef.current) audioRef.current.pause();
      sendYtCommand("pauseVideo");
      return;
    }

    if (
      currentTrack.kind === "builtin_lofi" ||
      currentTrack.kind === "builtin_rain"
    ) {
      if (audioRef.current) audioRef.current.pause();
      sendYtCommand("pauseVideo");
      startBuiltinSynth(currentTrack.kind);
    } else if (currentTrack.kind === "audio") {
      stopBuiltinSynth();
      sendYtCommand("pauseVideo");
      audioRef.current?.play().catch(() => {});
    } else {
      stopBuiltinSynth();
      if (audioRef.current) audioRef.current.pause();
      sendYtCommand("playVideo");
      sendYtCommand("setVolume", [Math.round(volume * 100)]);
    }

    return () => {
      // cleanup only on unmount handled below
    };
  }, [playing, currentTrack]);

  useEffect(() => {
    if (gainRef.current) gainRef.current.gain.value = volume;
    if (audioRef.current) audioRef.current.volume = volume;
    sendYtCommand("setVolume", [Math.round(volume * 100)]);
  }, [volume]);

  useEffect(() => {
    return () => stopBuiltinSynth();
  }, []);

  function handleAddTrack(e: React.FormEvent) {
    e.preventDefault();
    if (!newUrl.trim()) return;
    const ytId = extractYoutubeId(newUrl);
    const track: PersonalTrack = {
      id: `trk_${Date.now()}`,
      title:
        newTitle.trim() ||
        (ytId ? "Nhạc YouTube cá nhân" : "Bản nhạc cá nhân"),
      url: newUrl.trim(),
      kind: ytId ? "youtube" : "audio",
    };
    const next = [track, ...tracks];
    saveTracks(next);
    setCurrentTrack(track);
    setPlaying(true);
    setNewTitle("");
    setNewUrl("");
  }

  function handleStep(dir: -1 | 1) {
    if (tracks.length === 0) return;
    const idx = tracks.findIndex((t) => t.id === currentTrack?.id);
    const nextIdx =
      idx === -1 ? 0 : (idx + dir + tracks.length) % tracks.length;
    setCurrentTrack(tracks[nextIdx]);
    setPlaying(true);
  }

  const ytId =
    currentTrack?.kind === "youtube"
      ? extractYoutubeId(currentTrack.url)
      : null;

  return (
    <>
      {currentTrack?.kind === "audio" && (
        <audio ref={audioRef} src={currentTrack.url} loop />
      )}

      {/* ONE single persistent YouTube iframe so opening/closing/pausing NEVER reloads or resets playback */}
      {ytId && mounted && (
        <div
          className="fixed -left-[9999px] top-0 w-[320px] h-[180px] pointer-events-none"
          aria-hidden="true"
        >
          <iframe
            key={ytId}
            ref={ytIframeRef}
            className="w-full h-full"
            src={`https://www.youtube.com/embed/${ytId}?enablejsapi=1`}
            allow="autoplay; encrypted-media"
            title="Cassette YouTube Audio"
            onLoad={() => {
              if (playing) {
                sendYtCommand("playVideo");
                sendYtCommand("setVolume", [Math.round(volume * 100)]);
              }
            }}
          />
        </div>
      )}

      {open &&
        mounted &&
        createPortal(
          <div
            className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm"
            onClick={onClose}
          >
            <div
              className="w-full max-w-lg rounded-3xl bg-white border border-slate-200 shadow-2xl overflow-hidden animate-pop-in"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="p-5 bg-gradient-to-r from-rose-50 via-amber-50 to-indigo-50 border-b border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-rose-500 to-indigo-600 text-white flex items-center justify-center shadow-sm">
                    <Music className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-extrabold text-slate-900">
                      Máy Cát-xét cá nhân của bạn
                    </h3>
                    <p className="text-xs text-slate-500">
                      Nhạc riêng chỉ phát trên thiết bị của bạn
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  className="p-2 rounded-xl hover:bg-white text-slate-500 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-5 space-y-4">
                {/* Retro Cassette Visual Deck */}
                <div className="rounded-3xl bg-slate-800 p-4 text-white space-y-3 shadow-inner">
                  <div className="rounded-2xl bg-amber-100 text-slate-900 p-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Disc3
                        className={`w-6 h-6 text-rose-600 shrink-0 ${
                          playing ? "animate-spin" : ""
                        }`}
                      />
                      <div className="min-w-0">
                        <div className="text-[10px] font-bold text-amber-700 uppercase">
                          Đang lắp băng
                        </div>
                        <div className="text-xs font-extrabold truncate">
                          {currentTrack?.title || "Chưa chọn bài"}
                        </div>
                      </div>
                    </div>
                    <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-lg bg-slate-900 text-amber-200 shrink-0">
                      {currentTrack?.kind === "youtube"
                        ? "YouTube"
                        : currentTrack?.kind === "audio"
                        ? "MP3"
                        : "Tích hợp"}
                    </span>
                  </div>

                  {/* Controls (Volume works for all tracks including YouTube!) */}
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleStep(-1)}
                        className="p-2 rounded-xl bg-slate-700 hover:bg-slate-600 cursor-pointer"
                      >
                        <SkipBack className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setPlaying(!playing)}
                        className="p-3 rounded-2xl bg-gradient-to-r from-rose-500 to-indigo-500 hover:opacity-95 cursor-pointer shadow-md"
                      >
                        {playing ? (
                          <Pause className="w-5 h-5" />
                        ) : (
                          <Play className="w-5 h-5 fill-white" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleStep(1)}
                        className="p-2 rounded-xl bg-slate-700 hover:bg-slate-600 cursor-pointer"
                      >
                        <SkipForward className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="flex items-center gap-2 text-slate-300">
                      <Volume2 className="w-4 h-4" />
                      <input
                        type="range"
                        min={0}
                        max={1}
                        step={0.05}
                        value={volume}
                        onChange={(e) => setVolume(Number(e.target.value))}
                        className="w-24 accent-rose-400"
                      />
                    </div>
                  </div>
                </div>

                {/* Add personal track form */}
                <form onSubmit={handleAddTrack} className="space-y-2">
                  <div className="text-xs font-extrabold text-slate-700">
                    Thêm nhạc vào băng cát-xét riêng
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={newTitle}
                      onChange={(e) => setNewTitle(e.target.value)}
                      placeholder="Tên bài hát / playlist..."
                      className="px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-indigo-500"
                    />
                    <div className="flex gap-1.5">
                      <input
                        type="url"
                        required
                        value={newUrl}
                        onChange={(e) => setNewUrl(e.target.value)}
                        placeholder="Link YouTube hoặc .mp3..."
                        className="flex-1 min-w-0 px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-indigo-500"
                      />
                      <button
                        type="submit"
                        className="px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold cursor-pointer shrink-0 flex items-center gap-1"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Thêm
                      </button>
                    </div>
                  </div>
                </form>

                {/* Playlist */}
                <div className="max-h-40 overflow-y-auto space-y-1.5 pr-1">
                  {tracks.map((t) => {
                    const active = currentTrack?.id === t.id;
                    return (
                      <div
                        key={t.id}
                        className={`flex items-center justify-between gap-2 p-2.5 rounded-2xl border cursor-pointer transition ${
                          active
                            ? "bg-indigo-50 border-indigo-300"
                            : "bg-slate-50 border-slate-200 hover:bg-white"
                        }`}
                        onClick={() => {
                          setCurrentTrack(t);
                          setPlaying(true);
                        }}
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-extrabold text-slate-900 truncate">
                            {active && playing ? "🔊 " : "🎵 "}
                            {t.title}
                          </div>
                          <div className="text-[10px] text-slate-400 truncate">
                            {t.kind === "builtin_lofi" || t.kind === "builtin_rain"
                              ? "Âm thanh tích hợp sẵn (không cần mạng)"
                              : t.url}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            const next = tracks.filter((x) => x.id !== t.id);
                            saveTracks(next);
                            if (active) {
                              setCurrentTrack(next[0] || null);
                              if (next.length === 0) setPlaying(false);
                            }
                          }}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
