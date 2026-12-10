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

export interface PersonalTrack {
  id: string;
  title: string;
  url: string;
  kind: "youtube" | "audio";
}

const DEFAULT_TRACKS: PersonalTrack[] = [
  {
    id: "lofi_1",
    title: "Lofi Hip Hop Radio — Beats to Study/Relax",
    url: "https://www.youtube.com/watch?v=jfKfPfyJRdk",
    kind: "youtube",
  },
  {
    id: "lofi_2",
    title: "Rainy Day Study — Piano & Rain Ambience",
    url: "https://www.youtube.com/watch?v=mPZkdNFkNps",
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
      title="Nhấn để mở máy cát-xét cá nhân của bạn"
      className="group inline-flex items-center gap-2.5 px-3 py-1.5 rounded-2xl bg-gradient-to-r from-rose-100 via-amber-50 to-indigo-100 border-2 border-rose-300/80 hover:border-indigo-400 shadow-sm hover:shadow-md transition cursor-pointer"
    >
      {/* Mini Retro Cassette SVG */}
      <svg
        width="44"
        height="30"
        viewBox="0 0 64 44"
        fill="none"
        className="shrink-0 drop-shadow-xs"
        aria-hidden="true"
      >
        <rect
          x="2"
          y="2"
          width="60"
          height="40"
          rx="7"
          fill="#334155"
          stroke="#1e293b"
          strokeWidth="2"
        />
        <rect x="7" y="7" width="50" height="22" rx="4" fill="#fef3c7" />
        <rect x="14" y="13" width="36" height="10" rx="5" fill="#1e293b" />
        {/* Left & Right Tape Reels */}
        <g
          style={{
            transformOrigin: "21px 18px",
            animation: playing ? "spin 2.2s linear infinite" : "none",
          }}
        >
          <circle cx="21" cy="18" r="4.5" fill="#ffffff" />
          <circle cx="21" cy="18" r="1.5" fill="#334155" />
        </g>
        <g
          style={{
            transformOrigin: "43px 18px",
            animation: playing ? "spin 2.2s linear infinite" : "none",
          }}
        >
          <circle cx="43" cy="18" r="4.5" fill="#ffffff" />
          <circle cx="43" cy="18" r="1.5" fill="#334155" />
        </g>
        {/* Bottom trapezoid */}
        <path d="M16 42 L20 33 L44 33 L48 42 Z" fill="#475569" />
      </svg>

      <div className="text-left max-w-[140px]">
        <div className="text-[11px] font-extrabold text-slate-900 flex items-center gap-1">
          <span>Cát-xét của bạn</span>
          {playing && (
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          )}
        </div>
        <div className="text-[10px] font-bold text-rose-700 truncate">
          {playing && trackTitle ? `♪ ${trackTitle}` : "Nhấn để bật nhạc riêng"}
        </div>
      </div>
    </button>
  );
}

export function PersonalCassetteModal({
  userId,
  open,
  onClose,
  playing,
  setPlaying,
  currentTrack,
  setCurrentTrack,
}: {
  userId?: string;
  open: boolean;
  onClose: () => void;
  playing: boolean;
  setPlaying: (v: boolean) => void;
  currentTrack: PersonalTrack | null;
  setCurrentTrack: (t: PersonalTrack | null) => void;
}) {
  const storageKey = `friendstudy_cassette_${userId || "guest"}`;
  const [tracks, setTracks] = useState<PersonalTrack[]>(DEFAULT_TRACKS);
  const [newTitle, setNewTitle] = useState("");
  const [newUrl, setNewUrl] = useState("");
  const [volume, setVolume] = useState(0.6);
  const [mounted, setMounted] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    setMounted(true);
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
  }, [storageKey]);

  function saveTracks(next: PersonalTrack[]) {
    setTracks(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      // ignore
    }
  }

  useEffect(() => {
    if (!audioRef.current) return;
    audioRef.current.volume = volume;
    if (playing && currentTrack?.kind === "audio") {
      audioRef.current.play().catch(() => {});
    } else {
      audioRef.current.pause();
    }
  }, [playing, currentTrack, volume]);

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
    playing && currentTrack?.kind === "youtube"
      ? extractYoutubeId(currentTrack.url)
      : null;

  return (
    <>
      {/* Hidden persistent audio / YouTube player even when modal is closed */}
      {currentTrack?.kind === "audio" && (
        <audio ref={audioRef} src={currentTrack.url} loop />
      )}
      {ytId && (
        <iframe
          className="fixed bottom-0 right-0 w-1 h-1 opacity-0 pointer-events-none"
          src={`https://www.youtube.com/embed/${ytId}?autoplay=1&loop=1&playlist=${ytId}`}
          allow="autoplay; encrypted-media"
          title="Cassette YouTube Audio"
        />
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
                      Danh sách nhạc riêng — chỉ phát trên máy của bạn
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
                <div className="rounded-3xl bg-slate-800 p-5 text-white space-y-4 shadow-inner">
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
                      {currentTrack?.kind === "youtube" ? "YouTube" : "Audio"}
                    </span>
                  </div>

                  {/* Controls */}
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

                    {currentTrack?.kind === "audio" && (
                      <div className="flex items-center gap-2 text-slate-300">
                        <Volume2 className="w-4 h-4" />
                        <input
                          type="range"
                          min={0}
                          max={1}
                          step={0.05}
                          value={volume}
                          onChange={(e) => setVolume(Number(e.target.value))}
                          className="w-20 accent-rose-400"
                        />
                      </div>
                    )}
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
                <div className="max-h-44 overflow-y-auto space-y-1.5 pr-1">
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
                            {t.url}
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
