"use client";

import React, { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BookOpen,
  BookOpenCheck,
  CheckSquare,
  Clock,
  Coffee,
  FileText,
  Lamp,
  Moon,
  Play,
  Plus,
  Search,
  Sparkles,
  Square,
  Sun,
  Trash2,
  X,
} from "lucide-react";
import { FriendExam, RoomMemberInfo, RoomMessage, RoomTodoItem } from "@/types";
import { formatMinutesLabel } from "@/lib/scoring";
import {
  CassetteDeckGraphic,
  PersonalCassetteModal,
  PersonalTrack,
} from "@/components/rooms/CassettePlayer";

type RoomAmbience = "auto" | "sunny" | "library" | "midnight";
type WeatherCondition = "clear" | "cloudy" | "rain" | "storm";

interface LiveWeather {
  tempC: number;
  condition: WeatherCondition;
  label: string;
  emoji: string;
}

function mapWmoWeather(code: number): Omit<LiveWeather, "tempC"> {
  if (code === 0 || code === 1) {
    return { condition: "clear", label: "Quang đãng", emoji: "☀️" };
  }
  if (code === 2 || code === 3 || code === 45 || code === 48) {
    return { condition: "cloudy", label: "Nhiều mây", emoji: "☁️" };
  }
  if (
    (code >= 51 && code <= 67) ||
    (code >= 80 && code <= 82)
  ) {
    return { condition: "rain", label: "Đang mưa", emoji: "🌧️" };
  }
  if (code >= 95) {
    return { condition: "storm", label: "Mưa dông", emoji: "⛈️" };
  }
  return { condition: "cloudy", label: "Mát mẻ", emoji: "🌤️" };
}

function getTimePhase(hour: number): "dawn" | "day" | "sunset" | "night" {
  if (hour >= 5 && hour < 7) return "dawn";
  if (hour >= 7 && hour < 16) return "day";
  if (hour >= 16 && hour < 19) return "sunset";
  return "night";
}

interface TableConfig {
  id: string;
  label: string;
  seatIndices: [number, number, number, number];
  decor: "window" | "books" | "coffee" | "study";
}

const ALL_TABLES: TableConfig[] = [
  {
    id: "t1",
    label: "Bàn 1 • Cửa Sổ",
    seatIndices: [0, 1, 2, 3],
    decor: "window",
  },
  {
    id: "t2",
    label: "Bàn 2 • Trung Tâm",
    seatIndices: [4, 5, 6, 7],
    decor: "books",
  },
  {
    id: "t3",
    label: "Bàn 3 • Cà Phê",
    seatIndices: [8, 9, 10, 11],
    decor: "coffee",
  },
  {
    id: "t4",
    label: "Bàn 4 • Ôn Thi",
    seatIndices: [12, 13, 14, 15],
    decor: "study",
  },
];

function RealisticChairSvg({
  occupied,
  cushionColor,
  cushionShade,
  frameColor,
  side,
}: {
  occupied: boolean;
  cushionColor: string;
  cushionShade: string;
  frameColor: string;
  side: "top" | "bottom";
}) {
  return (
    <svg
      width="74"
      height="66"
      viewBox="0 0 64 60"
      fill="none"
      className="drop-shadow-sm transition-transform group-hover:scale-105"
      aria-hidden="true"
    >
      {/* Floor shadow */}
      <ellipse cx="32" cy="55" rx="19" ry="4" fill="rgba(15,23,42,0.16)" />

      {/* Chair legs */}
      <path
        d="M19 38 L15 53 M45 38 L49 53 M24 38 L22 50 M40 38 L42 50"
        stroke={frameColor}
        strokeWidth="3.2"
        strokeLinecap="round"
      />

      {side === "top" ? (
        <>
          {/* Curved cushioned backrest (behind) */}
          <rect
            x="13"
            y="8"
            width="38"
            height="22"
            rx="9"
            fill={cushionShade}
            stroke={frameColor}
            strokeWidth="2"
          />
          <rect
            x="16"
            y="10"
            width="32"
            height="16"
            rx="7"
            fill={cushionColor}
          />
          {/* Armrests */}
          <rect x="10" y="24" width="6" height="12" rx="3" fill={frameColor} />
          <rect x="48" y="24" width="6" height="12" rx="3" fill={frameColor} />
          {/* Seat cushion */}
          <rect
            x="14"
            y="29"
            width="36"
            height="11"
            rx="5"
            fill={cushionColor}
            stroke={frameColor}
            strokeWidth="2"
          />
        </>
      ) : (
        <>
          {/* Seat cushion */}
          <rect
            x="14"
            y="24"
            width="36"
            height="12"
            rx="5"
            fill={cushionColor}
            stroke={frameColor}
            strokeWidth="2"
          />
          {/* Armrests */}
          <rect x="10" y="22" width="6" height="13" rx="3" fill={frameColor} />
          <rect x="48" y="22" width="6" height="13" rx="3" fill={frameColor} />
          {/* Front-facing backrest rim */}
          <rect
            x="15"
            y="32"
            width="34"
            height="13"
            rx="6"
            fill={cushionShade}
            stroke={frameColor}
            strokeWidth="2"
          />
        </>
      )}

      {!occupied && (
        <text
          x="32"
          y={side === "top" ? "21" : "33"}
          textAnchor="middle"
          fill={frameColor}
          fontSize="9"
          fontWeight="800"
        >
          + Ngồi
        </text>
      )}
    </svg>
  );
}

function RealisticDeskSvg({
  woodTop,
  woodEdge,
  woodLeg,
  lampOn,
  decor,
}: {
  woodTop: string;
  woodEdge: string;
  woodLeg: string;
  lampOn: boolean;
  decor: "window" | "books" | "coffee" | "study";
}) {
  return (
    <svg
      viewBox="0 0 360 112"
      fill="none"
      className="w-full h-auto drop-shadow-[0_14px_18px_rgba(15,23,42,0.18)]"
      aria-hidden="true"
    >
      {/* Floor shadow under desk */}
      <ellipse cx="180" cy="103" rx="158" ry="8" fill="rgba(15,23,42,0.14)" />

      {/* 4 Wooden Desk Legs */}
      <rect x="28" y="62" width="11" height="40" rx="4" fill={woodLeg} />
      <rect x="321" y="62" width="11" height="40" rx="4" fill={woodLeg} />
      <rect x="48" y="56" width="8" height="36" rx="3" fill={woodLeg} opacity="0.7" />
      <rect x="304" y="56" width="8" height="36" rx="3" fill={woodLeg} opacity="0.7" />

      {/* Front Apron / Drawer */}
      <rect x="22" y="52" width="316" height="18" rx="6" fill={woodEdge} />
      <rect x="132" y="56" width="96" height="10" rx="3" fill="rgba(0,0,0,0.12)" />
      <rect x="170" y="60" width="20" height="3" rx="1.5" fill="#fde68a" />

      {/* 3D Perspective Tabletop */}
      <path
        d="M26 14 L334 14 L352 54 L8 54 Z"
        fill={woodTop}
        stroke="rgba(255,255,255,0.45)"
        strokeWidth="2"
      />
      {/* Wood grain highlights */}
      <line x1="48" y1="26" x2="145" y2="26" stroke="rgba(255,255,255,0.18)" strokeWidth="2" strokeLinecap="round" />
      <line x1="210" y1="36" x2="315" y2="36" stroke="rgba(255,255,255,0.16)" strokeWidth="2" strokeLinecap="round" />

      {/* Architect Desk Lamp (Left) */}
      <g transform="translate(36, 2)">
        {lampOn && (
          <polygon
            points="20,16 2,48 38,48"
            fill="rgba(253,224,71,0.32)"
          />
        )}
        <ellipse cx="14" cy="36" rx="9" ry="3.5" fill="#334155" />
        <path d="M14 35 L9 20 L20 12" stroke="#475569" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M16 10 L26 15 L21 20 L14 15 Z" fill="#f59e0b" />
        <circle cx="20" cy="17" r="3" fill={lampOn ? "#fef08a" : "#fde68a"} />
      </g>

      {/* Center Notebook & Pen */}
      <g transform="translate(152, 22)">
        <rect x="0" y="4" width="38" height="22" rx="3" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
        <line x1="19" y1="4" x2="19" y2="26" stroke="#94a3b8" strokeWidth="1.2" />
        <line x1="5" y1="10" x2="15" y2="10" stroke="#818cf8" strokeWidth="1.8" strokeLinecap="round" />
        <line x1="5" y1="15" x2="14" y2="15" stroke="#cbd5e1" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="23" y1="10" x2="33" y2="10" stroke="#f472b6" strokeWidth="1.8" strokeLinecap="round" />
        <line x1="23" y1="15" x2="31" y2="15" stroke="#cbd5e1" strokeWidth="1.5" strokeLinecap="round" />
        {/* Pen */}
        <line x1="43" y1="6" x2="49" y2="24" stroke="#4f46e5" strokeWidth="2.4" strokeLinecap="round" />
      </g>

      {/* Right Table Prop based on decor */}
      {decor === "window" && (
        <g transform="translate(275, 14)">
          <rect x="6" y="16" width="16" height="14" rx="3" fill="#fb923c" />
          <ellipse cx="11" cy="12" rx="6" ry="8" fill="#22c55e" />
          <ellipse cx="18" cy="13" rx="5" ry="6" fill="#16a34a" />
        </g>
      )}
      {decor === "books" && (
        <g transform="translate(268, 16)">
          <rect x="0" y="14" width="32" height="7" rx="2" fill="#6366f1" />
          <rect x="3" y="8" width="28" height="7" rx="2" fill="#10b981" />
          <rect x="6" y="2" width="24" height="7" rx="2" fill="#f43f5e" />
        </g>
      )}
      {decor === "coffee" && (
        <g transform="translate(274, 16)">
          <ellipse cx="14" cy="24" rx="12" ry="4" fill="#e2e8f0" />
          <rect x="6" y="11" width="16" height="13" rx="4" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
          <path d="M22 14 Q27 14 27 18 Q27 21 22 21" stroke="#cbd5e1" strokeWidth="2" fill="none" />
          <ellipse cx="14" cy="12" rx="6" ry="2" fill="#78350f" />
        </g>
      )}
      {decor === "study" && (
        <g transform="translate(272, 15)">
          <rect x="0" y="8" width="28" height="18" rx="3" fill="#334155" />
          <rect x="3" y="10" width="22" height="12" rx="1.5" fill="#bae6fd" />
        </g>
      )}
    </svg>
  );
}

export function VirtualStudyRoom({
  roomName,
  subject,
  tableCount = 2,
  members,
  currentUserId,
  messages,
  exams,
  onSelectSeat,
  onAssignExam,
  onChangeTableCount,
  onQuickImportExam,
  savedCassetteTracks,
  onSaveCassetteTracks,
  todos = [],
  myTotalMinutes = 0,
  roomTotalMinutes = 0,
  onAddTodo,
  onToggleTodo,
  onDeleteTodo,
}: {
  roomName: string;
  subject: string;
  tableCount?: number;
  members: RoomMemberInfo[];
  currentUserId?: string;
  messages: RoomMessage[];
  exams: FriendExam[];
  onSelectSeat?: (seatIndex: number) => void;
  onAssignExam?: (exam: FriendExam | null) => void;
  onChangeTableCount?: (count: number) => void;
  onQuickImportExam?: (jsonText: string) => Promise<FriendExam>;
  savedCassetteTracks?: PersonalTrack[];
  onSaveCassetteTracks?: (tracks: PersonalTrack[]) => Promise<void>;
  todos?: RoomTodoItem[];
  myTotalMinutes?: number;
  roomTotalMinutes?: number;
  onAddTodo?: (text: string) => Promise<void>;
  onToggleTodo?: (todoId: string) => Promise<void>;
  onDeleteTodo?: (todoId: string) => Promise<void>;
}) {
  const router = useRouter();
  const [ambience, setAmbience] = useState<RoomAmbience>("auto");
  const [shelfOpen, setShelfOpen] = useState(false);
  const [examSearch, setExamSearch] = useState("");
  const [mounted, setMounted] = useState(false);
  const [showInlineJson, setShowInlineJson] = useState(false);
  const [inlineJson, setInlineJson] = useState("");
  const [inlineError, setInlineError] = useState<string | null>(null);
  const [importing, setImporting] = useState(false);

  // Smart Wall Board (3 screens: time | hours | todos)
  const [boardScreen, setBoardScreen] = useState<"todos" | "hours" | "time">("todos");
  const [todoModalOpen, setTodoModalOpen] = useState(false);
  const [todoDraft, setTodoDraft] = useState("");
  const [clockText, setClockText] = useState(() =>
    new Date().toLocaleTimeString("vi-VN", { hour12: false })
  );

  // Real-time clock & live weather
  const [nowHour, setNowHour] = useState(() => new Date().getHours());
  const [weather, setWeather] = useState<LiveWeather | null>(null);

  // Personal Cassette Player state
  const [cassetteOpen, setCassetteOpen] = useState(false);
  const [cassettePlaying, setCassettePlaying] = useState(false);
  const [currentTrack, setCurrentTrack] = useState<PersonalTrack | null>(null);

  useEffect(() => {
    setMounted(true);
    const clockTimer = setInterval(() => {
      const d = new Date();
      setNowHour(d.getHours());
      setClockText(d.toLocaleTimeString("vi-VN", { hour12: false }));
    }, 1000);

    async function fetchWeather(lat: number, lon: number) {
      try {
        const res = await fetch(
          `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code`
        );
        if (!res.ok) return;
        const data = await res.json();
        const code = Number(data?.current?.weather_code ?? 1);
        const tempC = Math.round(Number(data?.current?.temperature_2m ?? 28));
        const mapped = mapWmoWeather(code);
        setWeather({ tempC, ...mapped });
      } catch {
        // Fallback silently if offline
      }
    }

    if (typeof navigator !== "undefined" && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) =>
          void fetchWeather(pos.coords.latitude, pos.coords.longitude),
        () => void fetchWeather(10.8231, 106.6297),
        { timeout: 4000 }
      );
    } else {
      void fetchWeather(10.8231, 106.6297);
    }

    return () => clearInterval(clockTimer);
  }, []);

  const activeTableCount = Math.min(4, Math.max(1, tableCount || 2));
  const visibleTables = useMemo(
    () => ALL_TABLES.slice(0, activeTableCount),
    [activeTableCount]
  );
  const maxSeats = activeTableCount * 4;

  const latestBubbleByUser = useMemo(() => {
    const map: Record<string, string> = {};
    const now = Date.now();
    for (const m of messages) {
      const age = now - new Date(m.createdAt).getTime();
      if (age < 120_000) {
        map[m.senderId] = m.text;
      }
    }
    return map;
  }, [messages]);

  const seatMap = useMemo(() => {
    const map: Record<number, RoomMemberInfo> = {};
    const unseated: RoomMemberInfo[] = [];

    for (const m of members) {
      if (
        typeof m.seatIndex === "number" &&
        m.seatIndex >= 0 &&
        m.seatIndex < maxSeats &&
        !map[m.seatIndex]
      ) {
        map[m.seatIndex] = m;
      } else {
        unseated.push(m);
      }
    }

    let cursor = 0;
    for (const m of unseated) {
      while (map[cursor] && cursor < maxSeats) cursor += 1;
      if (cursor < maxSeats) {
        map[cursor] = m;
      }
    }
    return map;
  }, [members, maxSeats]);

  const filteredExams = useMemo(() => {
    const q = examSearch.trim().toLowerCase();
    return exams.filter((e) =>
      !q
        ? true
        : e.title.toLowerCase().includes(q) ||
          e.subject.toLowerCase().includes(q)
    );
  }, [exams, examSearch]);

  const myMember = members.find((m) => m.uid === currentUserId);

  const effectivePhase = useMemo(() => {
    if (ambience === "midnight") return "night" as const;
    if (ambience === "sunny") return "day" as const;
    if (ambience === "library") return "sunset" as const;
    return getTimePhase(nowHour);
  }, [ambience, nowHour]);

  const effectiveWeather: WeatherCondition =
    ambience === "auto" && weather ? weather.condition : "clear";

  const palette = useMemo(() => {
    if (effectivePhase === "night") {
      return {
        wall: "from-slate-900 via-indigo-950 to-slate-900",
        floor: "#1e1b4b",
        rug: "rgba(99, 102, 241, 0.16)",
        sky: "#0f172a",
        woodTop: "#9a6644",
        woodEdge: "#6e4429",
        woodLeg: "#472a18",
        chairCushion: "#6366f1",
        chairShade: "#4f46e5",
        chairFrame: "#312e81",
        lampOn: true,
        labelBg: "bg-slate-800/90 text-indigo-100 border-slate-700",
      };
    }
    if (effectivePhase === "sunset") {
      return {
        wall: "from-amber-50 via-orange-50/80 to-rose-50/70",
        floor: "#f6ead7",
        rug: "rgba(251, 146, 60, 0.16)",
        sky: "#fdba74",
        woodTop: "#c98c57",
        woodEdge: "#a16736",
        woodLeg: "#784821",
        chairCushion: "#fde68a",
        chairShade: "#fcd34d",
        chairFrame: "#92400e",
        lampOn: true,
        labelBg: "bg-white/95 text-amber-900 border-amber-200",
      };
    }
    if (effectivePhase === "dawn") {
      return {
        wall: "from-rose-50 via-amber-50/70 to-sky-50/60",
        floor: "#f5eae0",
        rug: "rgba(244, 114, 182, 0.1)",
        sky: "#fbcfe8",
        woodTop: "#dfa472",
        woodEdge: "#b87946",
        woodLeg: "#85522b",
        chairCushion: "#fce7f3",
        chairShade: "#fbcfe8",
        chairFrame: "#be185d",
        lampOn: false,
        labelBg: "bg-white/95 text-rose-900 border-rose-100",
      };
    }
    return {
      wall: "from-sky-50 via-indigo-50/70 to-pink-50/60",
      floor: "#f3e7d8",
      rug: "rgba(99, 102, 241, 0.1)",
      sky:
        effectiveWeather === "rain" || effectiveWeather === "storm"
          ? "#64748b"
          : effectiveWeather === "cloudy"
          ? "#93c5fd"
          : "#7dd3fc",
      woodTop: "#dfa472",
      woodEdge: "#b87946",
      woodLeg: "#85522b",
      chairCushion: "#e0e7ff",
      chairShade: "#c7d2fe",
      chairFrame: "#4f46e5",
      lampOn: effectiveWeather === "rain" || effectiveWeather === "storm",
      labelBg: "bg-white/95 text-slate-800 border-indigo-100",
    };
  }, [effectivePhase, effectiveWeather]);

  function renderDeskPaper(seatIdx: number, positionClass: string) {
    const member = seatMap[seatIdx];
    if (!member?.sharedExam) return null;
    const isMe = member.uid === currentUserId;
    const ex = member.sharedExam;

    return (
      <div
        key={`paper_${seatIdx}`}
        className={`absolute ${positionClass} z-30 group/paper`}
      >
        <Link
          href={`/exams/${ex.id}/take`}
          title={`Đề của ${member.displayName}: ${ex.title} — Nhấn để làm bài!`}
          className="relative flex items-center gap-1.5 px-2 py-1 rounded-md bg-white border border-amber-300 shadow-[0_3px_8px_rgba(15,23,42,0.24)] hover:scale-110 hover:border-indigo-500 transition-all cursor-pointer max-w-[116px]"
        >
          <div className="w-4 h-5 rounded-[3px] bg-indigo-50 border border-indigo-200 flex items-center justify-center shrink-0">
            <FileText className="w-2.5 h-2.5 text-indigo-600" />
          </div>
          <div className="min-w-0">
            <div className="text-[7px] font-black text-amber-700 uppercase leading-none">
              Đề thi • Làm ngay
            </div>
            <div className="text-[9px] font-extrabold text-slate-800 truncate leading-tight">
              {ex.title}
            </div>
          </div>
        </Link>

        {isMe && onAssignExam && (
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onAssignExam(null);
            }}
            title="Thu hồi tờ đề trên bàn"
            className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center shadow cursor-pointer opacity-0 group-hover/paper:opacity-100 transition"
          >
            ×
          </button>
        )}
      </div>
    );
  }

  function renderChair(seatIdx: number, side: "top" | "bottom") {
    const member = seatMap[seatIdx];
    const isMe = member?.uid === currentUserId;
    const bubbleText = member ? latestBubbleByUser[member.uid] : undefined;

    if (!member) {
      return (
        <button
          key={seatIdx}
          type="button"
          onClick={() => onSelectSeat?.(seatIdx)}
          title="Nhấn để ngồi vào ghế này"
          className="group flex flex-col items-center cursor-pointer"
        >
          <RealisticChairSvg
            occupied={false}
            cushionColor={palette.chairCushion}
            cushionShade={palette.chairShade}
            frameColor={palette.chairFrame}
            side={side}
          />
        </button>
      );
    }

    return (
      <div key={seatIdx} className="relative flex flex-col items-center group">
        {bubbleText && (
          <div className="absolute -top-11 whitespace-nowrap max-w-[155px] truncate px-2.5 py-1 rounded-xl bg-white text-slate-800 text-[10px] font-extrabold shadow-md border border-indigo-100 animate-pop-in z-40">
            {bubbleText}
          </div>
        )}

        {/* Chair BEHIND Seated Avatar so they sit in a real chair */}
        <div className="relative flex flex-col items-center">
          <div className="opacity-90">
            <RealisticChairSvg
              occupied={true}
              cushionColor={palette.chairCushion}
              cushionShade={palette.chairShade}
              frameColor={palette.chairFrame}
              side={side}
            />
          </div>

          <div
            className={`absolute top-1 z-10 w-11 h-11 rounded-2xl p-0.5 shadow-lg transition-transform group-hover:scale-105 ${
              member.status === "studying"
                ? "bg-gradient-to-tr from-indigo-500 via-violet-500 to-pink-500"
                : member.status === "break"
                ? "bg-amber-400"
                : "bg-emerald-400"
            }`}
          >
            {member.photoURL ? (
              <img
                src={member.photoURL}
                alt={member.displayName}
                className="w-full h-full rounded-[14px] object-cover bg-white"
              />
            ) : (
              <div className="w-full h-full rounded-[14px] bg-indigo-50 text-indigo-700 font-extrabold text-sm flex items-center justify-center">
                {member.displayName[0]}
              </div>
            )}

            <span
              className={`absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full border-2 border-white flex items-center justify-center ${
                member.status === "break" ? "bg-amber-400" : "bg-emerald-500"
              }`}
            >
              {member.status === "break" && (
                <Coffee className="w-2 h-2 text-white" />
              )}
            </span>
          </div>

          <div
            className={`relative z-30 -mt-3 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold shadow-xs border whitespace-nowrap max-w-[96px] truncate ${
              isMe
                ? "bg-indigo-600 text-white border-indigo-500"
                : "bg-white/95 text-slate-800 border-slate-200"
            }`}
          >
            {member.displayName}
            {isMe ? " (Bạn)" : ""}
          </div>
        </div>
      </div>
    );
  }

  const gridColsClass =
    activeTableCount === 1
      ? "grid-cols-1 max-w-[380px] mx-auto"
      : activeTableCount === 2
      ? "grid-cols-1 md:grid-cols-2 max-w-3xl mx-auto"
      : activeTableCount === 3
      ? "grid-cols-1 md:grid-cols-3"
      : "grid-cols-1 md:grid-cols-2";

  return (
    <div className="space-y-2">
      {/* Top Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-extrabold text-slate-700">
          <Sparkles className="w-4 h-4 text-amber-500" />
          {members.length}/{maxSeats} chỗ ngồi • Nhấn vào ghế để ngồi chung bàn!
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {onChangeTableCount && (
            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200/80">
              <span className="text-[11px] font-bold text-slate-500 px-1.5">
                Số bàn:
              </span>
              {[1, 2, 3, 4].map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => onChangeTableCount(num)}
                  className={`w-6 h-6 rounded-lg text-[11px] font-extrabold cursor-pointer transition ${
                    activeTableCount === num
                      ? "bg-indigo-600 text-white shadow-xs"
                      : "text-slate-600 hover:bg-white"
                  }`}
                >
                  {num}
                </button>
              ))}
            </div>
          )}

          <button
            type="button"
            onClick={() => setShelfOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200 hover:bg-amber-100 text-amber-800 text-xs font-extrabold cursor-pointer shadow-xs transition"
          >
            <BookOpenCheck className="w-4 h-4 text-amber-600" />
            Tủ đề ({exams.length})
          </button>

          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200/80">
            <button
              type="button"
              onClick={() => setAmbience("auto")}
              className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-bold cursor-pointer transition ${
                ambience === "auto"
                  ? "bg-white text-emerald-700 shadow-xs"
                  : "text-slate-500 hover:text-slate-800"
              }`}
              title="Đổi bầu trời theo giờ thực & dự báo thời tiết"
            >
              <Sparkles className="w-3.5 h-3.5 text-emerald-500" />
              Thực tế
            </button>
            <button
              type="button"
              onClick={() => setAmbience("sunny")}
              className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-bold cursor-pointer transition ${
                ambience === "sunny"
                  ? "bg-white text-indigo-600 shadow-xs"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              <Sun className="w-3.5 h-3.5 text-amber-500" />
              Sáng
            </button>
            <button
              type="button"
              onClick={() => setAmbience("library")}
              className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-bold cursor-pointer transition ${
                ambience === "library"
                  ? "bg-white text-amber-700 shadow-xs"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              <Lamp className="w-3.5 h-3.5 text-orange-500" />
              Ấm
            </button>
            <button
              type="button"
              onClick={() => setAmbience("midnight")}
              className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-bold cursor-pointer transition ${
                ambience === "midnight"
                  ? "bg-slate-800 text-indigo-200 shadow-xs"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              <Moon className="w-3.5 h-3.5 text-indigo-400" />
              Đêm
            </button>
          </div>
        </div>
      </div>

      {/* Real Room Canvas */}
      <div
        className={`relative w-full rounded-[28px] border-2 border-indigo-200/80 overflow-hidden shadow-lg bg-gradient-to-b ${palette.wall} select-none p-3 sm:p-4`}
      >
        <svg
          viewBox="0 0 1000 590"
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 w-full h-full pointer-events-none"
          aria-hidden="true"
        >
          {/* Wooden Floor lowered so the wall & window are much more visible */}
          <rect x="0" y="230" width="1000" height="360" fill={palette.floor} />
          <line
            x1="0"
            y1="230"
            x2="1000"
            y2="230"
            stroke={ambience === "midnight" ? "#312e81" : "#dfd0bc"}
            strokeWidth="4"
          />
          {[280, 345, 415, 495].map((y) => (
            <line
              key={y}
              x1="0"
              y1={y}
              x2="1000"
              y2={y}
              stroke={
                ambience === "midnight"
                  ? "rgba(255,255,255,0.04)"
                  : "rgba(180,140,100,0.13)"
              }
              strokeWidth="2"
            />
          ))}

          {/* Cozy Woven Rug */}
          <rect
            x="65"
            y="258"
            width="870"
            height="295"
            rx="48"
            fill={palette.rug}
            stroke={
              ambience === "midnight"
                ? "rgba(165,180,252,0.18)"
                : "rgba(255,255,255,0.72)"
            }
            strokeWidth="3"
          />

          {/* Center Window (Real-Time Moving Sky, Butterflies, Falling Leaves & Real Rain!) */}
          <g transform="translate(365, 22)">
            <defs>
              <clipPath id="roomWindowClip">
                <rect x="4" y="4" width="262" height="127" rx="22" />
              </clipPath>
            </defs>

            <rect
              x="0"
              y="0"
              width="270"
              height="135"
              rx="26"
              fill={palette.sky}
              stroke={effectivePhase === "night" ? "#475569" : "#ffffff"}
              strokeWidth="8"
            />

            <g clipPath="url(#roomWindowClip)">
              {effectivePhase === "night" ? (
                <>
                  <circle cx="212" cy="38" r="15" fill="#fef08a" opacity="0.92" />
                  <circle cx="58" cy="34" r="2.2" fill="#ffffff" className="animate-twinkle" />
                  <circle cx="115" cy="52" r="2" fill="#ffffff" className="animate-twinkle" style={{ animationDelay: "0.7s" }} />
                  <circle cx="165" cy="26" r="2.5" fill="#fde047" className="animate-twinkle" style={{ animationDelay: "1.3s" }} />
                  <circle cx="88" cy="78" r="1.8" fill="#ffffff" className="animate-twinkle" style={{ animationDelay: "0.4s" }} />
                  {/* Night Hills Silhouette */}
                  <path
                    d="M4 116 Q78 86 150 112 T266 104 L266 131 L4 131 Z"
                    fill="#1e293b"
                    opacity="0.85"
                  />
                  {/* Glowing Fireflies at Night */}
                  {[
                    { x: 44, y: 98, d: "0s" },
                    { x: 92, y: 108, d: "-1.4s" },
                    { x: 146, y: 92, d: "-2.8s" },
                    { x: 188, y: 106, d: "-0.8s" },
                    { x: 228, y: 95, d: "-3.6s" },
                    { x: 70, y: 82, d: "-2.1s" },
                  ].map((ff, idx) => (
                    <g key={idx} transform={`translate(${ff.x}, ${ff.y})`}>
                      <g className="animate-firefly" style={{ animationDelay: ff.d }}>
                        <circle cx="0" cy="0" r="6" fill="#bef264" opacity="0.28" />
                        <circle cx="0" cy="0" r="2.2" fill="#fde047" />
                      </g>
                    </g>
                  ))}
                </>
              ) : (
                <>
                  {effectiveWeather === "clear" && (
                    <circle cx="214" cy="38" r="16" fill="#fde047" opacity="0.95" />
                  )}

                  {/* Drifting Clouds */}
                  <g className="animate-cloud-slow">
                    <ellipse cx="80" cy="40" rx="30" ry="12" fill="#ffffff" opacity="0.9" />
                    <ellipse cx="96" cy="35" rx="18" ry="10" fill="#ffffff" opacity="0.92" />
                  </g>
                  <g className="animate-cloud-fast">
                    <ellipse cx="185" cy="60" rx="26" ry="10" fill="#ffffff" opacity="0.86" />
                    <ellipse cx="168" cy="56" rx="16" ry="8" fill="#ffffff" opacity="0.88" />
                  </g>

                  {/* Green Hills */}
                  <path
                    d="M4 114 Q78 82 150 108 T266 100 L266 131 L4 131 Z"
                    fill="#86efac"
                    opacity="0.78"
                  />

                  {/* Flying Butterflies whenever it is not raining */}
                  {effectiveWeather !== "rain" && effectiveWeather !== "storm" && (
                    <>
                      <g transform="translate(52, 74)">
                        <g className="animate-butterfly">
                          <g className="animate-wing">
                            <ellipse cx="-3" cy="0" rx="4.5" ry="3" fill="#f472b6" />
                            <ellipse cx="3" cy="0" rx="4.5" ry="3" fill="#ec4899" />
                          </g>
                          <line x1="0" y1="-3" x2="0" y2="3" stroke="#312e81" strokeWidth="1.2" />
                        </g>
                      </g>
                      <g transform="translate(142, 64)">
                        <g className="animate-butterfly" style={{ animationDelay: "-4s" }}>
                          <g className="animate-wing">
                            <ellipse cx="-3" cy="0" rx="4" ry="2.6" fill="#fbbf24" />
                            <ellipse cx="3" cy="0" rx="4" ry="2.6" fill="#f59e0b" />
                          </g>
                          <line x1="0" y1="-2.5" x2="0" y2="2.5" stroke="#312e81" strokeWidth="1.1" />
                        </g>
                      </g>
                    </>
                  )}

                  {/* Falling Leaves when cloudy / sunset / clear */}
                  {effectiveWeather !== "rain" && effectiveWeather !== "storm" && (
                    <g>
                      {[
                        { x: 48, delay: "0s", color: "#fb923c" },
                        { x: 118, delay: "-2.5s", color: "#f59e0b" },
                        { x: 196, delay: "-4.8s", color: "#f472b6" },
                        { x: 235, delay: "-1.4s", color: "#4ade80" },
                      ].map((leaf, i) => (
                        <g key={i} transform={`translate(${leaf.x}, 0)`}>
                          <ellipse
                            cx="0"
                            cy="0"
                            rx="4.2"
                            ry="2.2"
                            fill={leaf.color}
                            className="animate-leaf"
                            style={{ animationDelay: leaf.delay }}
                          />
                        </g>
                      ))}
                    </g>
                  )}
                </>
              )}

              {/* Real Falling Rain */}
              {(effectiveWeather === "rain" || effectiveWeather === "storm") && (
                <g stroke="#bae6fd" strokeWidth="1.8" strokeLinecap="round">
                  {[
                    { x: 25, d: "0s" },
                    { x: 52, d: "-0.3s" },
                    { x: 80, d: "-0.7s" },
                    { x: 108, d: "-0.15s" },
                    { x: 136, d: "-0.55s" },
                    { x: 164, d: "-0.85s" },
                    { x: 192, d: "-0.4s" },
                    { x: 220, d: "-0.65s" },
                    { x: 248, d: "-0.2s" },
                  ].map((drop, idx) => (
                    <line
                      key={idx}
                      x1={drop.x}
                      y1="0"
                      x2={drop.x - 5}
                      y2="16"
                      className="animate-rain"
                      style={{ animationDelay: drop.d }}
                    />
                  ))}
                </g>
              )}
            </g>

            <line
              x1="135"
              y1="0"
              x2="135"
              y2="135"
              stroke={effectivePhase === "night" ? "#475569" : "#ffffff"}
              strokeWidth="6"
            />
            <line
              x1="0"
              y1="72"
              x2="270"
              y2="72"
              stroke={effectivePhase === "night" ? "#475569" : "#ffffff"}
              strokeWidth="5"
            />
            <path d="M0 0 Q16 65 6 135 L-12 135 L-12 0 Z" fill="#fbcfe8" opacity="0.65" />
            <path d="M270 0 Q254 65 264 135 L282 135 L282 0 Z" fill="#fbcfe8" opacity="0.65" />
          </g>

          {/* Left Potted Plant standing on the lower wooden floor (clear of wall shelf!) */}
          <g transform="translate(18, 355)">
            <ellipse cx="37" cy="118" rx="22" ry="5" fill="rgba(15,23,42,0.12)" />
            <rect x="18" y="82" width="38" height="34" rx="8" fill="#fb923c" />
            <ellipse cx="28" cy="66" rx="13" ry="19" fill="#10b981" />
            <ellipse cx="48" cy="70" rx="11" ry="15" fill="#059669" />
          </g>

          {/* Right Potted Plant standing on the wooden floor */}
          <g transform="translate(902, 230)">
            <ellipse cx="46" cy="114" rx="22" ry="5" fill="rgba(15,23,42,0.12)" />
            <rect x="26" y="76" width="40" height="36" rx="8" fill="#fb923c" />
            <ellipse cx="36" cy="58" rx="14" ry="20" fill="#10b981" />
            <ellipse cx="58" cy="64" rx="12" ry="16" fill="#059669" />
          </g>

          {/* Hanging Fairy Lights */}
          <path
            d="M0 14 Q250 42 500 18 T1000 16"
            stroke={ambience === "midnight" ? "#94a3b8" : "#cbd5e1"}
            strokeWidth="2"
            fill="none"
          />
          {[70, 190, 310, 440, 560, 690, 810, 930].map((cx, i) => (
            <circle
              key={cx}
              cx={cx}
              cy={i % 2 === 0 ? 25 : 18}
              r={ambience === "midnight" ? "5" : "4"}
              fill={i % 2 === 0 ? "#fde047" : "#fbcfe8"}
              opacity={ambience === "midnight" ? "0.95" : "0.8"}
            />
          ))}
        </svg>

        {/* Upper Wall Row */}
        <div className="relative z-10 flex flex-wrap items-start justify-between gap-2 mb-1">
          <div className="flex flex-col gap-2 max-w-[330px]">
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-2xl bg-white/90 backdrop-blur-md border border-white shadow-sm">
                <BookOpen className="w-4 h-4 text-indigo-600" />
                <span className="text-xs font-extrabold text-slate-800">
                  {roomName}
                </span>
                <span className="text-[11px] font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-lg">
                  {subject}
                </span>
              </div>

              {weather && (
                <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-white/85 backdrop-blur-md border border-white shadow-xs text-[11px] font-extrabold text-slate-700">
                  <span>{weather.emoji}</span>
                  <span>{weather.tempC}°C</span>
                  <span className="text-slate-400">•</span>
                  <span>{weather.label}</span>
                </div>
              )}
            </div>

            {/* Real 2-Tier Wooden Wall Shelf: Top = Boombox sitting flush on wood, Bottom = Exam Books */}
            <div className="flex flex-col gap-2 w-[210px]">
              {/* Tier 1: Wooden Shelf with Cassette Boombox sitting FLUSH on it */}
              <div className="flex flex-col items-center">
                <div className="-mb-1 z-10">
                  <CassetteDeckGraphic
                    playing={cassettePlaying}
                    trackTitle={currentTrack?.title}
                    onClick={() => setCassetteOpen(true)}
                  />
                </div>
                <div className="w-full h-3 rounded-sm bg-gradient-to-b from-[#d99b66] to-[#9c6334] border-b-2 border-[#6e4429] shadow-md flex items-center justify-center">
                  <span className="text-[8px] font-black text-amber-100/90 tracking-wide uppercase">
                    {cassettePlaying && currentTrack ? `♪ ${currentTrack.title.slice(0, 22)}` : "Cát-xét cá nhân"}
                  </span>
                </div>
                <div className="w-[82%] flex justify-between px-2">
                  <div className="w-2.5 h-2.5 bg-[#7c4a2d] rounded-b-sm" />
                  <div className="w-2.5 h-2.5 bg-[#7c4a2d] rounded-b-sm" />
                </div>
              </div>

              {/* Tier 2: Wooden Shelf with Standing Exam Books */}
              <button
                type="button"
                onClick={() => setShelfOpen(true)}
                title="Nhấn để mở Kệ Đề Thi Chung"
                className="group flex flex-col items-center cursor-pointer"
              >
                <div className="flex items-end justify-center gap-1 -mb-0.5 z-10 px-2">
                  <div className="w-3.5 h-7 rounded-t-xs bg-indigo-500 border border-indigo-700/30 shadow-xs group-hover:-translate-y-1 transition" />
                  <div className="w-3.5 h-9 rounded-t-xs bg-pink-500 border border-pink-700/30 shadow-xs group-hover:-translate-y-1.5 transition" />
                  <div className="w-3.5 h-6 rounded-t-xs bg-emerald-500 border border-emerald-700/30 shadow-xs group-hover:-translate-y-1 transition" />
                  <div className="w-3.5 h-8 rounded-t-xs bg-amber-400 border border-amber-700/30 shadow-xs group-hover:-translate-y-1 transition" />
                  <div className="w-3.5 h-7 rounded-t-xs bg-sky-500 border border-sky-700/30 shadow-xs group-hover:-translate-y-1 transition" />
                  <span className="ml-1.5 mb-0.5 px-2 py-0.5 rounded bg-amber-50 border border-amber-300 text-[9.5px] font-extrabold text-amber-950 group-hover:text-indigo-700 shadow-xs">
                    Đề ({exams.length})
                  </span>
                </div>
                <div className="w-full h-3 rounded-sm bg-gradient-to-b from-[#d99b66] to-[#9c6334] border-b-2 border-[#6e4429] shadow-md flex items-center justify-center">
                  <span className="text-[8px] font-black text-amber-100/90 tracking-wide uppercase">
                    Kệ Đề Thi Chung
                  </span>
                </div>
                <div className="w-[82%] flex justify-between px-2">
                  <div className="w-2.5 h-2.5 bg-[#7c4a2d] rounded-b-sm" />
                  <div className="w-2.5 h-2.5 bg-[#7c4a2d] rounded-b-sm" />
                </div>
              </button>
            </div>
          </div>

          {/* Right Wall: Realistic Wooden-Framed Chalkboard (Fixed Larger Size) */}
          <div className="relative w-[360px] shrink-0 mt-1">
            <div className="rounded-xl border-[6px] border-[#9c6334] bg-[#1e3a2f] text-white p-3.5 shadow-[0_12px_24px_rgba(15,23,42,0.3)] flex flex-col justify-between h-[160px] relative">
              <div className="flex items-center justify-between gap-1.5">
                <div className="flex gap-1 bg-black/25 p-0.5 rounded-lg whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => setBoardScreen("todos")}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-extrabold cursor-pointer transition whitespace-nowrap ${
                      boardScreen === "todos"
                        ? "bg-emerald-500 text-slate-950"
                        : "text-emerald-100/80 hover:text-white"
                    }`}
                  >
                    ✅ Việc ({todos.filter((t) => !t.done).length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setBoardScreen("hours")}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-extrabold cursor-pointer transition whitespace-nowrap ${
                      boardScreen === "hours"
                        ? "bg-emerald-500 text-slate-950"
                        : "text-emerald-100/80 hover:text-white"
                    }`}
                  >
                    ⏱️ Giờ học
                  </button>
                  <button
                    type="button"
                    onClick={() => setBoardScreen("time")}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-extrabold cursor-pointer transition whitespace-nowrap ${
                      boardScreen === "time"
                        ? "bg-emerald-500 text-slate-950"
                        : "text-emerald-100/80 hover:text-white"
                    }`}
                  >
                    🕒 Giờ
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setTodoModalOpen(true)}
                  className="text-[11px] font-extrabold text-amber-200 hover:underline cursor-pointer whitespace-nowrap"
                >
                  Chi tiết
                </button>
              </div>

              {boardScreen === "todos" && (
                <div className="flex-1 mt-2 space-y-1.5 bg-black/20 rounded-xl p-2.5 overflow-y-auto flex flex-col justify-center">
                  {todos.length === 0 ? (
                    <button
                      type="button"
                      onClick={() => setTodoModalOpen(true)}
                      className="w-full py-2 rounded-lg text-xs font-bold text-emerald-100/85 hover:text-amber-200 cursor-pointer"
                    >
                      + Ghi công việc lên bảng...
                    </button>
                  ) : (
                    todos.slice(0, 3).map((td) => (
                      <button
                        key={td.id}
                        type="button"
                        onClick={() => void onToggleTodo?.(td.id)}
                        className="w-full flex items-center gap-2 text-left text-xs font-bold text-emerald-50 hover:text-amber-200 cursor-pointer truncate"
                      >
                        {td.done ? (
                          <CheckSquare className="w-4 h-4 text-emerald-300 shrink-0" />
                        ) : (
                          <Square className="w-4 h-4 text-emerald-200/70 shrink-0" />
                        )}
                        <span className={td.done ? "line-through opacity-55 truncate" : "truncate"}>
                          {td.text}
                        </span>
                      </button>
                    ))
                  )}
                </div>
              )}

              {boardScreen === "hours" && (
                <div className="flex-1 mt-2 grid grid-cols-2 gap-2.5 text-center items-center">
                  <div className="h-full rounded-xl bg-black/25 p-2.5 flex flex-col justify-center">
                    <div className="text-[11px] font-bold text-emerald-200">Của bạn</div>
                    <div className="text-base font-extrabold text-white mt-0.5">
                      {formatMinutesLabel(myTotalMinutes)}
                    </div>
                  </div>
                  <div className="h-full rounded-xl bg-black/25 p-2.5 flex flex-col justify-center">
                    <div className="text-[11px] font-bold text-amber-200">Cả phòng</div>
                    <div className="text-base font-extrabold text-white mt-0.5">
                      {formatMinutesLabel(roomTotalMinutes)}
                    </div>
                  </div>
                </div>
              )}

              {boardScreen === "time" && (
                <div className="flex-1 mt-2 flex items-center justify-between px-4 py-2 rounded-xl bg-black/25">
                  <div>
                    <div className="text-[10px] font-bold text-emerald-200">
                      Thời gian hiện tại
                    </div>
                    <div className="font-mono text-2xl font-black tracking-wider text-amber-200">
                      {clockText}
                    </div>
                  </div>
                  <div className="text-xs font-bold text-emerald-100 text-right">
                    {new Date().toLocaleDateString("vi-VN")}
                  </div>
                </div>
              )}
            </div>
            {/* Wooden chalk ledge at bottom of board */}
            <div className="mx-3 h-2.5 rounded-b-md bg-[#7c4a2d] shadow-sm flex items-center justify-end px-4 gap-2">
              <span className="w-4 h-1 rounded-full bg-white/90 inline-block -mt-1" />
              <span className="w-3 h-1 rounded-full bg-amber-200/90 inline-block -mt-1" />
            </div>
          </div>
        </div>

        {/* Realistic 3D-Perspective Desks & Chairs */}
        <div className={`relative z-10 grid gap-8 items-center ${gridColsClass}`}>
          {visibleTables.map((table) => {
            const [tLeft, tRight, bLeft, bRight] = table.seatIndices;
            return (
              <div key={table.id} className="flex flex-col items-center">
                {/* Top Chairs (behind desk) */}
                <div className="flex items-end justify-around w-full px-6 -mb-2 relative z-10 min-h-[56px]">
                  {renderChair(tLeft, "top")}
                  {renderChair(tRight, "top")}
                </div>

                {/* 3D Perspective Wooden Desk with Exam Paper Sheets ON the tabletop */}
                <div className="w-full relative z-20">
                  <RealisticDeskSvg
                    woodTop={palette.woodTop}
                    woodEdge={palette.woodEdge}
                    woodLeg={palette.woodLeg}
                    lampOn={palette.lampOn}
                    decor={table.decor}
                  />
                  {/* Exam papers lying neatly ON the wooden tabletop without covering names */}
                  {renderDeskPaper(tLeft, "top-[14%] left-[12%] -rotate-2")}
                  {renderDeskPaper(tRight, "top-[14%] right-[12%] rotate-2")}
                  {renderDeskPaper(bLeft, "top-[32%] left-[15%] rotate-1")}
                  {renderDeskPaper(bRight, "top-[32%] right-[15%] -rotate-1")}

                  <div className="text-center -mt-6 mb-1 relative z-20">
                    <span
                      className={`inline-block text-[10px] font-extrabold px-2.5 py-0.5 rounded-full border shadow-xs ${palette.labelBg}`}
                    >
                      {table.label}
                    </span>
                  </div>
                </div>

                {/* Bottom Chairs (tucked closely in front of desk) */}
                <div className="flex items-start justify-around w-full px-6 -mt-3 relative z-30 min-h-[56px]">
                  {renderChair(bLeft, "bottom")}
                  {renderChair(bRight, "bottom")}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Full Task & Multi-Screen Dashboard Modal */}
      {todoModalOpen &&
        mounted &&
        createPortal(
          <div
            className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm"
            onClick={() => setTodoModalOpen(false)}
          >
            <div
              className="w-full max-w-lg rounded-3xl bg-white border border-slate-200 shadow-2xl overflow-hidden animate-pop-in"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-5 bg-gradient-to-r from-indigo-50 via-sky-50 to-emerald-50 border-b border-slate-100 flex items-center justify-between">
                <div>
                  <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                    <CheckSquare className="w-5 h-5 text-indigo-600" />
                    Bảng Công Việc & Thống Kê Phòng
                  </h3>
                  <p className="text-xs text-slate-500">
                    Theo dõi thời gian, tổng giờ học và check công việc chung của phòng
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setTodoModalOpen(false)}
                  className="p-2 rounded-xl hover:bg-white text-slate-500 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-5 space-y-4">
                {/* 3 Live Info Cards */}
                <div className="grid grid-cols-3 gap-2.5 text-center">
                  <div className="rounded-2xl bg-slate-900 text-white p-3">
                    <div className="text-[10px] font-bold text-slate-400 flex items-center justify-center gap-1">
                      <Clock className="w-3 h-3" /> Hiện tại
                    </div>
                    <div className="font-mono text-sm font-black mt-1">
                      {clockText}
                    </div>
                  </div>
                  <div className="rounded-2xl bg-indigo-50 border border-indigo-100 p-3">
                    <div className="text-[10px] font-bold text-indigo-600">
                      Giờ của bạn
                    </div>
                    <div className="text-sm font-extrabold text-indigo-900 mt-1">
                      {formatMinutesLabel(myTotalMinutes)}
                    </div>
                  </div>
                  <div className="rounded-2xl bg-emerald-50 border border-emerald-100 p-3">
                    <div className="text-[10px] font-bold text-emerald-600">
                      Tổng giờ phòng
                    </div>
                    <div className="text-sm font-extrabold text-emerald-900 mt-1">
                      {formatMinutesLabel(roomTotalMinutes)}
                    </div>
                  </div>
                </div>

                {/* Add Todo Form */}
                {onAddTodo && (
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      if (!todoDraft.trim()) return;
                      const txt = todoDraft;
                      setTodoDraft("");
                      await onAddTodo(txt);
                    }}
                    className="flex gap-2"
                  >
                    <input
                      type="text"
                      value={todoDraft}
                      onChange={(e) => setTodoDraft(e.target.value)}
                      placeholder="Thêm công việc cần hoàn thành (VD: Xong 20 câu Toán)..."
                      className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-indigo-500"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold cursor-pointer flex items-center gap-1"
                    >
                      <Plus className="w-4 h-4" />
                      Thêm
                    </button>
                  </form>
                )}

                {/* Todo List */}
                <div className="max-h-60 overflow-y-auto space-y-2 pr-1">
                  {todos.length === 0 ? (
                    <p className="text-xs text-slate-400 text-center py-6">
                      Chưa có công việc nào trong phòng. Hãy thêm mục tiêu đầu tiên!
                    </p>
                  ) : (
                    todos.map((td) => (
                      <div
                        key={td.id}
                        className={`flex items-center justify-between gap-2 p-3 rounded-2xl border ${
                          td.done
                            ? "bg-emerald-50/60 border-emerald-200"
                            : "bg-slate-50 border-slate-200"
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => void onToggleTodo?.(td.id)}
                          className="flex items-center gap-2.5 text-left min-w-0 flex-1 cursor-pointer"
                        >
                          {td.done ? (
                            <CheckSquare className="w-4 h-4 text-emerald-600 shrink-0" />
                          ) : (
                            <Square className="w-4 h-4 text-slate-400 shrink-0" />
                          )}
                          <div className="min-w-0">
                            <div
                              className={`text-xs font-extrabold truncate ${
                                td.done
                                  ? "line-through text-slate-400"
                                  : "text-slate-800"
                              }`}
                            >
                              {td.text}
                            </div>
                            <div className="text-[10px] text-slate-400">
                              Thêm bởi {td.createdByName}
                            </div>
                          </div>
                        </button>

                        {onDeleteTodo && (
                          <button
                            type="button"
                            onClick={() => void onDeleteTodo(td.id)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer shrink-0"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* Personal Cassette Modal */}
      <PersonalCassetteModal
        userId={currentUserId}
        savedTracks={savedCassetteTracks}
        onSaveTracks={onSaveCassetteTracks}
        open={cassetteOpen}
        onClose={() => setCassetteOpen(false)}
        playing={cassettePlaying}
        setPlaying={setCassettePlaying}
        currentTrack={currentTrack}
        setCurrentTrack={setCurrentTrack}
      />

      {/* Interactive Exam Cabinet Modal via Portal so it is never trapped by parent stacking contexts */}
      {shelfOpen &&
        mounted &&
        createPortal(
          <div
            className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm"
            onClick={() => setShelfOpen(false)}
          >
            <div
              className="w-full max-w-2xl rounded-3xl bg-white border border-slate-200 shadow-2xl overflow-hidden animate-pop-in pointer-events-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-gradient-to-r from-indigo-50 to-amber-50">
                <div>
                  <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                    <BookOpenCheck className="w-5 h-5 text-indigo-600" />
                    Kệ Đề Thi Chung trong phòng
                  </h3>
                  <p className="text-xs text-slate-500">
                    Chọn đề để làm ngay, đặt lên bàn học hoặc nhập nhanh JSON ngay tại đây!
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShelfOpen(false)}
                  className="p-2 rounded-xl hover:bg-white text-slate-500 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-4 border-b border-slate-100 flex flex-wrap items-center gap-2">
                <div className="relative flex-1 min-w-[200px]">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={examSearch}
                    onChange={(e) => setExamSearch(e.target.value)}
                    placeholder="Tìm đề thi theo tên hoặc môn học..."
                    className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs focus:outline-none focus:border-indigo-500"
                  />
                </div>
                {onQuickImportExam && (
                  <button
                    type="button"
                    onClick={() => {
                      setShowInlineJson((v) => !v);
                      setInlineError(null);
                    }}
                    className="px-3.5 py-2.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-extrabold cursor-pointer transition"
                  >
                    {showInlineJson ? "Đóng nhập JSON" : "+ Nhập JSON nhanh"}
                  </button>
                )}
              </div>

              {showInlineJson && onQuickImportExam ? (
                <div className="p-4 space-y-3 bg-slate-50/70">
                  <textarea
                    rows={8}
                    value={inlineJson}
                    onChange={(e) => {
                      setInlineJson(e.target.value);
                      setInlineError(null);
                    }}
                    placeholder="Dán JSON đề thi vào đây để thêm ngay vào phòng..."
                    className="w-full p-3 rounded-2xl bg-white border border-slate-200 font-mono text-xs focus:outline-none focus:border-indigo-500"
                  />
                  {inlineError && (
                    <div className="text-xs font-bold text-rose-600 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
                      {inlineError}
                    </div>
                  )}
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setShelfOpen(false);
                        router.push("/import");
                      }}
                      className="text-xs font-bold text-indigo-600 hover:underline cursor-pointer"
                    >
                      Mở trang Nhập JSON đầy đủ →
                    </button>
                    <button
                      type="button"
                      disabled={importing || !inlineJson.trim()}
                      onClick={async () => {
                        setImporting(true);
                        setInlineError(null);
                        try {
                          const saved = await onQuickImportExam(inlineJson);
                          setInlineJson("");
                          setShowInlineJson(false);
                          if (onAssignExam) {
                            onAssignExam(saved);
                            setShelfOpen(false);
                          }
                        } catch (err) {
                          setInlineError(
                            err instanceof Error
                              ? err.message
                              : "JSON không hợp lệ."
                          );
                        } finally {
                          setImporting(false);
                        }
                      }}
                      className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold cursor-pointer disabled:opacity-50"
                    >
                      {importing ? "Đang lưu..." : "Lưu & Đặt lên bàn"}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="p-4 max-h-[360px] overflow-y-auto space-y-2.5">
                  {filteredExams.length === 0 ? (
                    <div className="text-center py-8 space-y-3">
                      <p className="text-xs font-bold text-slate-500">
                        Chưa có đề nào trong ngân hàng đề chung.
                      </p>
                      <div className="flex flex-wrap justify-center gap-2">
                        {onQuickImportExam && (
                          <button
                            type="button"
                            onClick={() => setShowInlineJson(true)}
                            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold cursor-pointer"
                          >
                            + Nhập đề JSON ngay
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setShelfOpen(false);
                            router.push("/manage");
                          }}
                          className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
                        >
                          + Tạo đề thủ công
                        </button>
                      </div>
                    </div>
                  ) : (
                    filteredExams.map((ex) => {
                      const isAssignedOnMyDesk =
                        myMember?.sharedExam?.id === ex.id;
                      return (
                        <div
                          key={ex.id}
                          className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-2xl border border-slate-200 hover:border-indigo-300 bg-white"
                        >
                          <div className="min-w-0">
                            <div className="text-sm font-extrabold text-slate-900 truncate">
                              {ex.title}
                            </div>
                            <div className="text-[11px] text-slate-500">
                              {ex.subject} • {ex.questions.length} câu •{" "}
                              {ex.durationMinutes} phút
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            {onAssignExam && (
                              <button
                                type="button"
                                onClick={() => {
                                  onAssignExam(isAssignedOnMyDesk ? null : ex);
                                  setShelfOpen(false);
                                }}
                                className={`px-3 py-2 rounded-xl text-xs font-extrabold cursor-pointer transition ${
                                  isAssignedOnMyDesk
                                    ? "bg-amber-100 text-amber-800 border border-amber-300"
                                    : "bg-indigo-50 text-indigo-700 hover:bg-indigo-100"
                                }`}
                              >
                                {isAssignedOnMyDesk
                                  ? "Gỡ khỏi bàn"
                                  : "📄 Đặt lên bàn"}
                              </button>
                            )}
                            <Link
                              href={`/exams/${ex.id}/take`}
                              onClick={() => setShelfOpen(false)}
                              className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-indigo-600 text-white text-xs font-extrabold hover:bg-indigo-700"
                            >
                              <Play className="w-3.5 h-3.5 fill-white" />
                              Làm bài
                            </Link>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              )}
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
