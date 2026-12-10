"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock,
  ExternalLink,
  Flame,
  History,
  Link2,
  MessageCircle,
  Pause,
  Play,
  Plus,
  Send,
  Sparkles,
  Trash2,
  Users,
} from "lucide-react";
import confetti from "canvas-confetti";
import { collection, limit, onSnapshot, orderBy, query } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { isUserRecentlyOnline, useFriend } from "@/context/FriendContext";
import { LINK_CATEGORY_MAP, SUBJECT_SUGGESTIONS } from "@/lib/constants";
import { formatDurationClock, formatMinutesLabel, formatTimeAgo, getLocalDateKey } from "@/lib/scoring";
import { LinkCategory, RoomMessage, StudyRoom } from "@/types";
import { FriendMascot } from "@/components/svg/FriendGraphics";
import { VirtualStudyRoom } from "@/components/rooms/VirtualStudyRoom";

const QUICK_CHEERS = [
  "🔥 Cố lên!",
  "📚 Tập trung!",
  "☕ Nghỉ 5p!",
  "✨ Xong 1 phần!",
];

export default function RoomsPage() {
  const {
    user,
    myProfile,
    users,
    rooms,
    studyLogs,
    exams,
    links,
    schedules,
    createRoom,
    updateRoomTableCount,
    joinRoom,
    selectSeat,
    assignExamInRoom,
    leaveRoom,
    updateMyStudyStatus,
    saveCassetteTracks,
    recordStudySession,
    sendRoomMessage,
    addRoomTodo,
    toggleRoomTodo,
    deleteRoomTodo,
    deleteRoom,
    saveExam,
    createLink,
    toggleCompleteLink,
    incrementLinkClick,
    createSchedule,
    toggleJoinSchedule,
  } = useFriend();

  const [showCreate, setShowCreate] = useState(false);
  const [name, setName] = useState("");
  const [subject, setSubject] = useState("Toán học");
  const [description, setDescription] = useState("");
  const [pomodoroMinutes, setPomodoroMinutes] = useState(25);
  const [tableCount, setTableCount] = useState(2);
  const [creating, setCreating] = useState(false);

  const [activeRoomId, setActiveRoomId] = useState<string | null>(null);
  const [messages, setMessages] = useState<RoomMessage[]>([]);
  const [chatText, setChatText] = useState("");
  const [dockTab, setDockTab] = useState<
    "chat" | "links" | "schedules" | "members" | "logs"
  >("chat");

  // Quick Add Link inside room
  const [quickLinkOpen, setQuickLinkOpen] = useState(false);
  const [qLinkTitle, setQLinkTitle] = useState("");
  const [qLinkUrl, setQLinkUrl] = useState("");
  const [qLinkCat, setQLinkCat] = useState<LinkCategory>("material");

  // Quick Add Schedule inside room
  const [quickSchOpen, setQuickSchOpen] = useState(false);
  const [qSchTitle, setQSchTitle] = useState("");
  const [qSchDate, setQSchDate] = useState(() => getLocalDateKey());
  const [qSchStart, setQSchStart] = useState("20:00");
  const [qSchEnd, setQSchEnd] = useState("21:30");

  // Focus Timer (wall-clock based so background tab throttling never loses time)
  const [timerRunning, setTimerRunning] = useState(true);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [savingLog, setSavingLog] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const startedAtRef = useRef<number | null>(null);
  const savedMinutesRef = useRef<number>(0);
  const lastActiveTickRef = useRef<number>(Date.now());

  const currentRoom: StudyRoom | undefined = useMemo(
    () =>
      rooms.find((r) => r.id === (activeRoomId || myProfile?.currentRoomId)) ||
      undefined,
    [rooms, activeRoomId, myProfile?.currentRoomId]
  );

  useEffect(() => {
    if (myProfile?.currentRoomId && !activeRoomId) {
      setActiveRoomId(myProfile.currentRoomId);
    }
  }, [myProfile?.currentRoomId, activeRoomId]);

  useEffect(() => {
    if (!currentRoom || !db) {
      setMessages([]);
      return;
    }
    const q = query(
      collection(db, "friendRooms", currentRoom.id, "messages"),
      orderBy("createdAt", "asc"),
      limit(60)
    );
    const unsub = onSnapshot(q, (snap) => {
      setMessages(snap.docs.map((d) => d.data() as RoomMessage));
    });
    return () => unsub();
  }, [currentRoom]);

  // Initialize a fresh study session when entering a room
  useEffect(() => {
    if (!currentRoom) {
      startedAtRef.current = null;
      savedMinutesRef.current = 0;
      setElapsedSeconds(0);
      return;
    }
    const key = `friendstudy_room_timer_${currentRoom.id}`;
    const now = Date.now();
    lastActiveTickRef.current = now;
    try {
      const saved = sessionStorage.getItem(key);
      if (saved) {
        const parsed = JSON.parse(saved) as {
          startedAt: number;
          savedMins: number;
          lastTickAt?: number;
        };
        // If inactive/offline > 5 minutes, treat previous session as ended and start a fresh ca học
        const gapMs = now - (parsed.lastTickAt || parsed.startedAt);
        if (gapMs <= 5 * 60 * 1000) {
          startedAtRef.current = parsed.startedAt;
          savedMinutesRef.current = parsed.savedMins || 0;
          setElapsedSeconds(
            Math.max(0, Math.floor((now - parsed.startedAt) / 1000))
          );
          setTimerRunning(true);
          return;
        }
      }
      startedAtRef.current = now;
      savedMinutesRef.current = 0;
      sessionStorage.setItem(
        key,
        JSON.stringify({ startedAt: now, savedMins: 0, lastTickAt: now })
      );
      setElapsedSeconds(0);
    } catch {
      startedAtRef.current = now;
    }
    setTimerRunning(true);
  }, [currentRoom?.id]);

  // Tick active session; if device slept/went offline > 5 mins, close old session & start new ca học
  useEffect(() => {
    if (!timerRunning || !currentRoom) return;
    const id = setInterval(() => {
      const now = Date.now();
      const gapSinceLastTick = now - lastActiveTickRef.current;

      // Device slept or went offline for > 5 minutes -> end old session, start fresh ca học
      if (gapSinceLastTick > 5 * 60 * 1000 && startedAtRef.current) {
        const activeMins = Math.floor(
          (lastActiveTickRef.current - startedAtRef.current) / 60000
        );
        const unsaved = activeMins - savedMinutesRef.current;
        if (unsaved >= 1) {
          void recordStudySession({
            roomId: currentRoom.id,
            roomName: currentRoom.name,
            subject: currentRoom.subject,
            minutes: unsaved,
          });
        }
        startedAtRef.current = now;
        savedMinutesRef.current = 0;
        lastActiveTickRef.current = now;
        setElapsedSeconds(0);
        try {
          sessionStorage.setItem(
            `friendstudy_room_timer_${currentRoom.id}`,
            JSON.stringify({ startedAt: now, savedMins: 0, lastTickAt: now })
          );
        } catch {
          // ignore
        }
        return;
      }

      lastActiveTickRef.current = now;
      if (startedAtRef.current) {
        const secs = Math.max(
          0,
          Math.floor((now - startedAtRef.current) / 1000)
        );
        setElapsedSeconds(secs);

        const totalMins = Math.floor(secs / 60);
        const unsaved = totalMins - savedMinutesRef.current;
        if (unsaved >= 5) {
          savedMinutesRef.current += unsaved;
          void recordStudySession({
            roomId: currentRoom.id,
            roomName: currentRoom.name,
            subject: currentRoom.subject,
            minutes: unsaved,
          });
        }
        try {
          sessionStorage.setItem(
            `friendstudy_room_timer_${currentRoom.id}`,
            JSON.stringify({
              startedAt: startedAtRef.current,
              savedMins: savedMinutesRef.current,
              lastTickAt: now,
            })
          );
        } catch {
          // ignore
        }
      }
    }, 1000);
    return () => clearInterval(id);
  }, [timerRunning, currentRoom, recordStudySession]);

  // Auto-end ca học & clear timer on offline / tab close
  useEffect(() => {
    if (!currentRoom) return;
    const endSessionOnOffline = () => {
      if (!startedAtRef.current) return;
      const totalMins = Math.floor(
        (Date.now() - startedAtRef.current) / 60000
      );
      const unsaved = totalMins - savedMinutesRef.current;
      if (unsaved >= 1) {
        savedMinutesRef.current += unsaved;
        void recordStudySession({
          roomId: currentRoom.id,
          roomName: currentRoom.name,
          subject: currentRoom.subject,
          minutes: unsaved,
        });
      }
      // Clear timer so returning from offline starts a brand new ca học
      try {
        sessionStorage.removeItem(`friendstudy_room_timer_${currentRoom.id}`);
      } catch {
        // ignore
      }
    };
    window.addEventListener("beforeunload", endSessionOnOffline);
    window.addEventListener("pagehide", endSessionOnOffline);
    return () => {
      window.removeEventListener("beforeunload", endSessionOnOffline);
      window.removeEventListener("pagehide", endSessionOnOffline);
    };
  }, [currentRoom, recordStudySession]);

  async function handleCreateRoom(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    setCreating(true);
    try {
      const created = await createRoom({
        name,
        subject,
        description,
        pomodoroMinutes,
        tableCount,
      });
      setActiveRoomId(created.id);
      setName("");
      setDescription("");
      setShowCreate(false);
      setElapsedSeconds(0);
      setTimerRunning(true);
    } finally {
      setCreating(false);
    }
  }

  async function handleJoinRoom(room: StudyRoom) {
    await joinRoom(room.id, room.subject);
    setActiveRoomId(room.id);
    setElapsedSeconds(0);
    setTimerRunning(true);
  }

  async function handleLeaveRoom() {
    if (!currentRoom) return;
    setTimerRunning(false);
    // Auto-record any remaining unsaved minutes when leaving / going offline
    const totalMins = startedAtRef.current
      ? Math.floor((Date.now() - startedAtRef.current) / 60000)
      : Math.floor(elapsedSeconds / 60);
    const unsaved = totalMins - savedMinutesRef.current;
    if (unsaved >= 1) {
      await recordStudySession({
        roomId: currentRoom.id,
        roomName: currentRoom.name,
        subject: currentRoom.subject,
        minutes: unsaved,
      });
      await sendRoomMessage(
        currentRoom.id,
        `🎉 Đã tự động ghi nhận ${unsaved} phút học môn ${currentRoom.subject}!`,
        "milestone"
      );
    }
    try {
      sessionStorage.removeItem(`friendstudy_room_timer_${currentRoom.id}`);
    } catch {
      // ignore
    }
    await leaveRoom(currentRoom.id);
    setActiveRoomId(null);
  }

  async function handleSaveStudyTime() {
    if (!currentRoom) return;
    const totalMins = startedAtRef.current
      ? Math.floor((Date.now() - startedAtRef.current) / 60000)
      : Math.floor(elapsedSeconds / 60);
    const unsaved = Math.max(1, totalMins - savedMinutesRef.current);
    setSavingLog(true);
    setSavedNotice(null);
    try {
      await recordStudySession({
        roomId: currentRoom.id,
        roomName: currentRoom.name,
        subject: currentRoom.subject,
        minutes: unsaved,
      });
      await sendRoomMessage(
        currentRoom.id,
        `🎉 Đã hoàn thành ${unsaved} phút học môn ${currentRoom.subject}!`,
        "milestone"
      );
      confetti({ particleCount: 70, spread: 60, origin: { y: 0.7 } });
      savedMinutesRef.current += unsaved;
      setSavedNotice(`+${unsaved} phút đã lưu!`);
      setTimeout(() => setSavedNotice(null), 3500);
    } finally {
      setSavingLog(false);
    }
  }

  async function handleSendChat(e: React.FormEvent) {
    e.preventDefault();
    if (!currentRoom || !chatText.trim()) return;
    const txt = chatText;
    setChatText("");
    await sendRoomMessage(currentRoom.id, txt, "chat");
  }

  // =========================================================================
  // VIEW 1: IMMERSIVE ACTIVE ROOM STUDIO
  // =========================================================================
  if (currentRoom) {
    const membersList = Object.values(currentRoom.activeMembers || {});
    return (
      <div className="space-y-2.5 stagger-children">
        {/* Compact Top Studio Control Bar */}
        <header className="rounded-2xl glass border px-4 py-2 flex flex-wrap items-center justify-between gap-2 shadow-xs">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => void handleLeaveRoom()}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-rose-50 text-slate-700 hover:text-rose-600 text-xs font-extrabold cursor-pointer transition"
              title="Rời phòng học"
            >
              <ArrowLeft className="w-4 h-4" />
              Rời phòng
            </button>

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="text-sm sm:text-base font-extrabold text-slate-900 truncate">
                  {currentRoom.name}
                </h1>
                <span className="hidden sm:inline-block px-2 py-0.5 rounded-lg bg-indigo-50 text-indigo-700 text-[10px] font-extrabold">
                  #{currentRoom.roomCode}
                </span>
              </div>
              <div className="text-[11px] text-slate-500 flex items-center gap-2">
                <span>{currentRoom.subject}</span>
                <span>•</span>
                <span>{membersList.length} người trong phòng</span>
                <span>•</span>
                <span className="text-indigo-600 font-bold">
                  Tổng: {formatMinutesLabel(currentRoom.totalMinutes || 0)}
                </span>
              </div>
            </div>
          </div>

          {/* Right Controls: Status Switch + Compact Live Timer Pill */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200/70">
              <button
                type="button"
                onClick={() =>
                  void updateMyStudyStatus("studying", currentRoom.subject)
                }
                className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold cursor-pointer transition ${
                  myProfile?.status === "studying"
                    ? "bg-indigo-600 text-white shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                📚 Đang học
              </button>
              <button
                type="button"
                onClick={() => void updateMyStudyStatus("break", "")}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold cursor-pointer transition ${
                  myProfile?.status === "break"
                    ? "bg-amber-500 text-white shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                ☕ Giải lao
              </button>
            </div>

            {/* Compact Live Focus Timer Pill (Auto-records on offline / leave) */}
            <div
              className="flex items-center gap-2 px-3 py-1.5 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md"
              title="Tự động ghi nhận giờ học khi bạn rời phòng hoặc offline"
            >
              <Clock className="w-4 h-4 text-indigo-200" />
              <span className="font-mono text-sm font-black tracking-tight">
                {formatDurationClock(elapsedSeconds)}
              </span>

              <button
                type="button"
                onClick={() => setTimerRunning((v) => !v)}
                className="p-1.5 rounded-xl bg-white/20 hover:bg-white/30 cursor-pointer transition"
                title={timerRunning ? "Tạm dừng" : "Tiếp tục"}
              >
                {timerRunning ? (
                  <Pause className="w-3.5 h-3.5" />
                ) : (
                  <Play className="w-3.5 h-3.5 fill-white" />
                )}
              </button>

              <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-white/15 text-[10px] font-bold text-emerald-200">
                <CheckCircle2 className="w-3 h-3" />
                Tự ghi giờ
              </span>
            </div>

            {savedNotice && (
              <span className="text-xs font-extrabold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-xl">
                {savedNotice}
              </span>
            )}
          </div>
        </header>

        {/* Main Studio Grid: Left = Virtual Room Stage (9 cols), Right = Tabbed Dock (3 cols) */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
          <div className="xl:col-span-9">
            <VirtualStudyRoom
              roomName={currentRoom.name}
              subject={currentRoom.subject}
              tableCount={currentRoom.tableCount || 2}
              members={membersList}
              currentUserId={user?.uid}
              messages={messages}
              exams={exams}
              onSelectSeat={(seatIdx) => void selectSeat(currentRoom.id, seatIdx)}
              onChangeTableCount={(n) => void updateRoomTableCount(currentRoom.id, n)}
              savedCassetteTracks={myProfile?.cassetteTracks}
              onSaveCassetteTracks={saveCassetteTracks}
              todos={currentRoom.todos || []}
              myTotalMinutes={myProfile?.totalStudyMinutes || 0}
              roomTotalMinutes={currentRoom.totalMinutes || 0}
              onAddTodo={(txt) => addRoomTodo(currentRoom.id, txt)}
              onToggleTodo={(id) => toggleRoomTodo(currentRoom.id, id)}
              onDeleteTodo={(id) => deleteRoomTodo(currentRoom.id, id)}
              onQuickImportExam={async (rawJson) => {
                const data = JSON.parse(rawJson);
                if (!data.title || !Array.isArray(data.questions) || data.questions.length === 0) {
                  throw new Error("JSON phải có `title` và mảng `questions` (ít nhất 1 câu).");
                }
                const questions = data.questions.map((q: Record<string, unknown>, idx: number) => ({
                  id: (q.id as string) || `q_${Date.now()}_${idx + 1}`,
                  number: (q.number as number) || idx + 1,
                  type: (q.type as "multiple_choice" | "true_false" | "short_answer" | "essay") || "multiple_choice",
                  passageTitle: q.passageTitle as string | undefined,
                  passage: q.passage as string | undefined,
                  content: (q.content as string) || "",
                  imageUrl: q.imageUrl as string | undefined,
                  imageCaption: q.imageCaption as string | undefined,
                  options: q.options as { id: string; text: string; imageUrl?: string }[] | undefined,
                  statements: q.statements as { id: string; text: string; isTrue: boolean; imageUrl?: string }[] | undefined,
                  correctAnswer: q.correctAnswer as string | undefined,
                  acceptedAnswers: q.acceptedAnswers as string[] | undefined,
                  rubric: q.rubric as string | undefined,
                  explanation: (q.explanation as string) || "",
                  explanationImageUrl: q.explanationImageUrl as string | undefined,
                  topic: (q.topic as string) || "Tổng hợp",
                  difficulty: (q.difficulty as "easy" | "medium" | "hard") || "medium",
                }));
                return await saveExam({
                  title: String(data.title),
                  subject: String(data.subject || "Tổng hợp"),
                  category: data.category || "ON_TAP",
                  durationMinutes: Number(data.durationMinutes) || 45,
                  description: data.description ? String(data.description) : "",
                  questions,
                });
              }}
              onAssignExam={(ex) => {
                const payload = ex
                  ? {
                      id: ex.id,
                      title: ex.title,
                      subject: ex.subject,
                      questionCount: ex.questions.length,
                      durationMinutes: ex.durationMinutes,
                    }
                  : null;
                void assignExamInRoom(currentRoom.id, payload);
                if (ex) {
                  void sendRoomMessage(
                    currentRoom.id,
                    `📄 Đã đặt đề "${ex.title}" lên bàn học!`,
                    "milestone"
                  );
                }
              }}
            />
          </div>

          {/* Right Docked Panel */}
          <aside className="xl:col-span-3 rounded-3xl glass border p-3.5 flex flex-col h-[calc(100vh-148px)] min-h-[440px] max-h-[580px]">
            {/* Dock Tabs */}
            <div className="grid grid-cols-5 gap-1 p-1 rounded-2xl bg-slate-100 border border-slate-200/70 mb-3">
              <button
                type="button"
                onClick={() => setDockTab("chat")}
                title="Chat phòng học"
                className={`flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-xl text-[10px] font-extrabold cursor-pointer transition ${
                  dockTab === "chat"
                    ? "bg-white text-indigo-600 shadow-xs"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                <MessageCircle className="w-3.5 h-3.5" />
                Chat
              </button>
              <button
                type="button"
                onClick={() => setDockTab("links")}
                title="Link bài tập & Tài liệu"
                className={`flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-xl text-[10px] font-extrabold cursor-pointer transition ${
                  dockTab === "links"
                    ? "bg-white text-sky-600 shadow-xs"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                <Link2 className="w-3.5 h-3.5" />
                Link
              </button>
              <button
                type="button"
                onClick={() => setDockTab("schedules")}
                title="Lịch học chung"
                className={`flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-xl text-[10px] font-extrabold cursor-pointer transition ${
                  dockTab === "schedules"
                    ? "bg-white text-amber-600 shadow-xs"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                <CalendarDays className="w-3.5 h-3.5" />
                Lịch
              </button>
              <button
                type="button"
                onClick={() => setDockTab("members")}
                title="Bạn bè online"
                className={`flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-xl text-[10px] font-extrabold cursor-pointer transition ${
                  dockTab === "members"
                    ? "bg-white text-emerald-600 shadow-xs"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                <Users className="w-3.5 h-3.5" />
                Bạn ({users.filter(isUserRecentlyOnline).length})
              </button>
              <button
                type="button"
                onClick={() => setDockTab("logs")}
                title="Nhật ký giờ học"
                className={`flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-xl text-[10px] font-extrabold cursor-pointer transition ${
                  dockTab === "logs"
                    ? "bg-white text-indigo-600 shadow-xs"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                <History className="w-3.5 h-3.5" />
                Giờ
              </button>
            </div>

            {dockTab === "chat" && (
              <>
                <div className="flex-1 overflow-y-auto space-y-2 pr-1">
                  {messages.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-center text-xs text-slate-400 gap-2">
                      <FriendMascot size={44} mood="happy" />
                      <span>Gửi lời chào hoặc cổ vũ mọi người nào!</span>
                    </div>
                  ) : (
                    messages.map((m) => (
                      <div
                        key={m.id}
                        className={`p-2.5 rounded-2xl text-xs ${
                          m.kind === "milestone"
                            ? "bg-emerald-50 border border-emerald-200 text-emerald-800 font-bold"
                            : m.senderId === user?.uid
                            ? "bg-indigo-600 text-white ml-6"
                            : "bg-white border border-slate-200 text-slate-800 mr-6"
                        }`}
                      >
                        <div className="font-extrabold text-[10px] opacity-80 mb-0.5">
                          {m.senderName}
                        </div>
                        <div>{m.text}</div>
                      </div>
                    ))
                  )}
                </div>

                <div className="flex flex-wrap gap-1 my-2">
                  {QUICK_CHEERS.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() =>
                        void sendRoomMessage(currentRoom.id, c, "cheer")
                      }
                      className="text-[10px] font-bold px-2 py-1 rounded-lg bg-white border border-slate-200 hover:border-indigo-300 text-slate-600 cursor-pointer"
                    >
                      {c}
                    </button>
                  ))}
                </div>

                <form onSubmit={handleSendChat} className="flex gap-1.5">
                  <input
                    type="text"
                    value={chatText}
                    onChange={(e) => setChatText(e.target.value)}
                    placeholder="Nhắn tin..."
                    className="flex-1 min-w-0 px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs focus:outline-none focus:border-indigo-500"
                  />
                  <button
                    type="submit"
                    className="px-3 py-2 rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 cursor-pointer shrink-0"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              </>
            )}

            {dockTab === "links" && (
              <div className="flex-1 flex flex-col min-h-0 space-y-2.5">
                <button
                  type="button"
                  onClick={() => setQuickLinkOpen((v) => !v)}
                  className="w-full py-2 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-sky-700 text-xs font-extrabold cursor-pointer"
                >
                  {quickLinkOpen ? "Đóng form" : "+ Thêm link tài liệu / bài tập"}
                </button>

                {quickLinkOpen && (
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      if (!qLinkTitle.trim() || !qLinkUrl.trim()) return;
                      await createLink({
                        title: qLinkTitle,
                        url: qLinkUrl,
                        category: qLinkCat,
                        subject: currentRoom.subject,
                      });
                      setQLinkTitle("");
                      setQLinkUrl("");
                      setQuickLinkOpen(false);
                    }}
                    className="p-2.5 rounded-2xl bg-white border border-sky-200 space-y-2"
                  >
                    <input
                      type="text"
                      required
                      value={qLinkTitle}
                      onChange={(e) => setQLinkTitle(e.target.value)}
                      placeholder="Tên link tài liệu..."
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs"
                    />
                    <input
                      type="url"
                      required
                      value={qLinkUrl}
                      onChange={(e) => setQLinkUrl(e.target.value)}
                      placeholder="https://..."
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs"
                    />
                    <div className="flex gap-1.5">
                      <select
                        value={qLinkCat}
                        onChange={(e) => setQLinkCat(e.target.value as LinkCategory)}
                        className="flex-1 px-2 py-1.5 rounded-lg border border-slate-200 text-xs bg-white"
                      >
                        <option value="homework">📝 Bài tập</option>
                        <option value="review">🔁 Ôn bài</option>
                        <option value="material">📚 Tài liệu</option>
                        <option value="other">🔗 Khác</option>
                      </select>
                      <button
                        type="submit"
                        className="px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-extrabold cursor-pointer"
                      >
                        Lưu
                      </button>
                    </div>
                  </form>
                )}

                <div className="flex-1 overflow-y-auto space-y-2 pr-1">
                  {links.length === 0 ? (
                    <p className="text-xs text-slate-400 text-center py-6">
                      Chưa có link tài liệu nào.
                    </p>
                  ) : (
                    links.map((item) => {
                      const cat = LINK_CATEGORY_MAP[item.category];
                      const isDone = Boolean(
                        user && item.completedBy?.includes(user.uid)
                      );
                      return (
                        <div
                          key={item.id}
                          className="p-2.5 rounded-2xl bg-white border border-slate-200/80 space-y-1.5"
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span
                              className={`text-[9px] font-extrabold px-1.5 py-0.5 rounded border ${cat.bg} ${cat.color} ${cat.border}`}
                            >
                              {cat.emoji} {cat.label}
                            </span>
                            <button
                              type="button"
                              onClick={() => void toggleCompleteLink(item.id)}
                              className={`text-[10px] font-extrabold px-2 py-0.5 rounded-lg cursor-pointer ${
                                isDone
                                  ? "bg-emerald-100 text-emerald-700"
                                  : "bg-slate-100 text-slate-500"
                              }`}
                            >
                              {isDone ? "✓ Đã làm" : "Xong?"}
                            </button>
                          </div>
                          <a
                            href={item.url}
                            target="_blank"
                            rel="noreferrer"
                            onClick={() => void incrementLinkClick(item.id)}
                            className="flex items-center gap-1 text-xs font-extrabold text-slate-800 hover:text-indigo-600 truncate"
                          >
                            <span className="truncate">{item.title}</span>
                            <ExternalLink className="w-3 h-3 shrink-0" />
                          </a>
                          <div className="text-[10px] text-slate-400">
                            {item.subject} • {item.createdByName}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            )}

            {dockTab === "schedules" && (
              <div className="flex-1 flex flex-col min-h-0 space-y-2.5">
                <button
                  type="button"
                  onClick={() => setQuickSchOpen((v) => !v)}
                  className="w-full py-2 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-800 text-xs font-extrabold cursor-pointer"
                >
                  {quickSchOpen ? "Đóng form" : "+ Tạo lịch học chung"}
                </button>

                {quickSchOpen && (
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      if (!qSchTitle.trim()) return;
                      await createSchedule({
                        title: qSchTitle,
                        subject: currentRoom.subject,
                        date: qSchDate,
                        startTime: qSchStart,
                        endTime: qSchEnd,
                      });
                      setQSchTitle("");
                      setQuickSchOpen(false);
                    }}
                    className="p-2.5 rounded-2xl bg-white border border-amber-200 space-y-2"
                  >
                    <input
                      type="text"
                      required
                      value={qSchTitle}
                      onChange={(e) => setQSchTitle(e.target.value)}
                      placeholder="Tên buổi học..."
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs"
                    />
                    <input
                      type="date"
                      required
                      value={qSchDate}
                      onChange={(e) => setQSchDate(e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs"
                    />
                    <div className="flex gap-1.5 items-center">
                      <input
                        type="time"
                        value={qSchStart}
                        onChange={(e) => setQSchStart(e.target.value)}
                        className="flex-1 px-2 py-1 rounded-lg border border-slate-200 text-xs"
                      />
                      <input
                        type="time"
                        value={qSchEnd}
                        onChange={(e) => setQSchEnd(e.target.value)}
                        className="flex-1 px-2 py-1 rounded-lg border border-slate-200 text-xs"
                      />
                      <button
                        type="submit"
                        className="px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-extrabold cursor-pointer"
                      >
                        Lưu
                      </button>
                    </div>
                  </form>
                )}

                <div className="flex-1 overflow-y-auto space-y-2 pr-1">
                  {schedules.length === 0 ? (
                    <p className="text-xs text-slate-400 text-center py-6">
                      Chưa có lịch học chung nào.
                    </p>
                  ) : (
                    schedules.map((s) => {
                      const joined = Boolean(
                        user && s.participants.includes(user.uid)
                      );
                      return (
                        <div
                          key={s.id}
                          className="p-2.5 rounded-2xl bg-white border border-slate-200/80 space-y-1.5"
                        >
                          <div className="text-[10px] font-extrabold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md inline-block">
                            {s.date} • {s.startTime} - {s.endTime}
                          </div>
                          <div className="text-xs font-extrabold text-slate-900">
                            {s.title}
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] text-slate-500">
                              {s.participants.length} bạn tham gia
                            </span>
                            <button
                              type="button"
                              onClick={() => void toggleJoinSchedule(s.id)}
                              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-extrabold cursor-pointer ${
                                joined
                                  ? "bg-emerald-100 text-emerald-700"
                                  : "bg-indigo-600 text-white"
                              }`}
                            >
                              {joined ? (
                                <>
                                  <Check className="w-3 h-3" /> Đã hẹn
                                </>
                              ) : (
                                "Tham gia"
                              )}
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            )}

            {dockTab === "members" && (
              <div className="flex-1 overflow-y-auto space-y-2 pr-1">
                {users.map((u) => {
                  const online = isUserRecentlyOnline(u);
                  return (
                    <div
                      key={u.uid}
                      className="flex items-center justify-between gap-2 p-2.5 rounded-2xl bg-white border border-slate-200/80"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                            online
                              ? u.status === "studying"
                                ? "bg-indigo-500 animate-pulse"
                                : u.status === "break"
                                ? "bg-amber-400"
                                : "bg-emerald-500"
                              : "bg-slate-300"
                          }`}
                        />
                        <div className="min-w-0">
                          <div className="text-xs font-extrabold text-slate-800 truncate">
                            {u.displayName}
                          </div>
                          <div className="text-[10px] text-slate-500 truncate">
                            {online
                              ? u.status === "studying"
                                ? `Đang học ${u.currentSubject || ""}`
                                : u.status === "break"
                                ? "Giải lao"
                                : "Online"
                              : `Off • ${formatTimeAgo(u.lastSeenAt)}`}
                          </div>
                        </div>
                      </div>
                      <span className="text-[10px] font-extrabold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-lg shrink-0">
                        {formatMinutesLabel(u.totalStudyMinutes || 0)}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}

            {dockTab === "logs" && (
              <div className="flex-1 overflow-y-auto space-y-2 pr-1">
                {studyLogs.length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-8">
                    Chưa có phiên học nào được ghi nhận.
                  </p>
                ) : (
                  studyLogs.slice(0, 20).map((log) => (
                    <div
                      key={log.id}
                      className="flex items-center justify-between gap-2 p-2.5 rounded-2xl bg-white border border-slate-200/80"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-extrabold text-slate-800 truncate">
                          {log.userName}
                        </div>
                        <div className="text-[10px] text-slate-500 truncate">
                          {log.subject} • {formatTimeAgo(log.completedAt)}
                        </div>
                      </div>
                      <span className="text-[11px] font-extrabold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-lg shrink-0">
                        +{log.minutes}p
                      </span>
                    </div>
                  ))
                )}
              </div>
            )}
          </aside>
        </div>
      </div>
    );
  }

  // =========================================================================
  // VIEW 2: ROOM LOBBY (CHOOSE OR CREATE A ROOM)
  // =========================================================================
  return (
    <div className="space-y-6 stagger-children">
      {/* Lobby Hero */}
      <section className="rounded-[28px] glass border p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500 via-violet-500 to-pink-500 flex items-center justify-center shadow-md shrink-0">
            <FriendMascot size={42} mood="cheering" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">
              Sảnh Phòng Học Chung
            </h1>
            <p className="text-xs sm:text-sm text-slate-500">
              Chọn 1 phòng để ngồi vào bàn học ảo cùng bạn bè hoặc tự mở phòng mới!
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowCreate((v) => !v)}
          className="btn-shine inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-sm font-extrabold shadow-md shadow-indigo-200/70 cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          Mở phòng học mới
        </button>
      </section>

      {/* Online Friends Bar */}
      <section className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-extrabold text-slate-600 mr-1">
          Đang hoạt động ({users.filter(isUserRecentlyOnline).length}):
        </span>
        {users.map((u) => {
          const online = isUserRecentlyOnline(u);
          return (
            <div
              key={u.uid}
              className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs ${
                online
                  ? "bg-white border-emerald-200 shadow-xs"
                  : "bg-slate-50/70 border-slate-200/70 opacity-65"
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  online
                    ? u.status === "studying"
                      ? "bg-indigo-500 animate-pulse"
                      : "bg-emerald-500"
                    : "bg-slate-300"
                }`}
              />
              <span className="font-bold text-slate-800">{u.displayName}</span>
            </div>
          );
        })}
      </section>

      {/* Create Room Modal/Card */}
      {showCreate && (
        <form
          onSubmit={handleCreateRoom}
          className="rounded-3xl bg-white border-2 border-indigo-200 p-5 sm:p-6 shadow-md space-y-4"
        >
          <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-500" />
            Mở phòng học chung mới
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2 space-y-1.5">
              <label className="text-xs font-bold text-slate-600">
                Tên phòng học *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="VD: Cày đề Toán THPTQG tối nay"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-600">Môn học</label>
              <select
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
              >
                {SUBJECT_SUGGESTIONS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="sm:col-span-2 space-y-1.5">
              <label className="text-xs font-bold text-slate-600">Mô tả</label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Mục tiêu buổi học..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-600">
                Số bàn học (1-4)
              </label>
              <select
                value={tableCount}
                onChange={(e) => setTableCount(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
              >
                <option value={1}>1 bàn (4 chỗ)</option>
                <option value={2}>2 bàn (8 chỗ)</option>
                <option value={3}>3 bàn (12 chỗ)</option>
                <option value={4}>4 bàn (16 chỗ)</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-600">
                Pomodoro (phút)
              </label>
              <input
                type="number"
                min={5}
                max={120}
                value={pomodoroMinutes}
                onChange={(e) => setPomodoroMinutes(Number(e.target.value) || 25)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowCreate(false)}
              className="px-4 py-2 rounded-xl text-xs font-bold text-slate-500 hover:bg-slate-100 cursor-pointer"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={creating}
              className="px-5 py-2 rounded-xl bg-indigo-600 text-white text-xs font-extrabold hover:bg-indigo-700 cursor-pointer"
            >
              {creating ? "Đang tạo..." : "Vào phòng ngay"}
            </button>
          </div>
        </form>
      )}

      {/* Lobby Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 space-y-4">
          {rooms.length === 0 ? (
            <div className="rounded-3xl glass border p-10 text-center space-y-3">
              <FriendMascot size={60} mood="happy" className="mx-auto" />
              <p className="text-sm font-bold text-slate-600">
                Chưa có phòng học nào. Hãy bấm &ldquo;Mở phòng học mới&rdquo; để bắt đầu!
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {rooms.map((room) => {
                const members = Object.values(room.activeMembers || {});
                return (
                  <div
                    key={room.id}
                    className="card-lift rounded-3xl glass border p-5 flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="px-2.5 py-1 rounded-xl bg-indigo-50 text-indigo-700 text-[11px] font-extrabold">
                          {room.subject}
                        </span>
                        <span className="text-[11px] font-bold text-emerald-600 flex items-center gap-1">
                          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                          {members.length}/12 chỗ
                        </span>
                      </div>

                      <h3 className="text-base font-extrabold text-slate-900">
                        {room.name}
                      </h3>

                      {room.description && (
                        <p className="text-xs text-slate-500 line-clamp-2">
                          {room.description}
                        </p>
                      )}

                      {/* Avatar Stack of people currently inside */}
                      <div className="flex items-center gap-1.5 pt-1">
                        {members.length === 0 ? (
                          <span className="text-[11px] text-slate-400">
                            Phòng đang trống — vào ngồi trước nhé!
                          </span>
                        ) : (
                          <>
                            <div className="flex -space-x-2">
                              {members.slice(0, 5).map((m) =>
                                m.photoURL ? (
                                  <img
                                    key={m.uid}
                                    src={m.photoURL}
                                    alt={m.displayName}
                                    className="w-7 h-7 rounded-full border-2 border-white object-cover"
                                  />
                                ) : (
                                  <div
                                    key={m.uid}
                                    className="w-7 h-7 rounded-full border-2 border-white bg-indigo-100 text-indigo-700 text-[10px] font-extrabold flex items-center justify-center"
                                  >
                                    {m.displayName[0]}
                                  </div>
                                )
                              )}
                            </div>
                            <span className="text-[11px] font-bold text-slate-600 truncate">
                              {members.map((m) => m.displayName).join(", ")}
                            </span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-500 flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-indigo-500" />
                        {formatMinutesLabel(room.totalMinutes || 0)}
                      </span>
                      <div className="flex items-center gap-2">
                        {room.createdBy === user?.uid && (
                          <button
                            type="button"
                            onClick={() => void deleteRoom(room.id)}
                            className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                            title="Xóa phòng"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => void handleJoinRoom(room)}
                          className="btn-shine px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold cursor-pointer"
                        >
                          Vào phòng →
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: Recent Study Hours Feed */}
        <div className="lg:col-span-4 rounded-3xl glass border p-5 space-y-3 h-fit">
          <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
            <Flame className="w-4 h-4 text-orange-500" />
            Nhật ký giờ học gần đây
          </h2>
          <div className="space-y-2 max-h-[380px] overflow-y-auto">
            {studyLogs.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-6">
                Chưa có phiên học nào được ghi nhận.
              </p>
            ) : (
              studyLogs.slice(0, 10).map((log) => (
                <div
                  key={log.id}
                  className="flex items-center justify-between gap-2 p-2.5 rounded-2xl bg-white border border-slate-200/70"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-extrabold text-slate-900 truncate">
                      {log.userName}
                    </div>
                    <div className="text-[11px] text-slate-500 truncate">
                      {log.roomName} • {formatTimeAgo(log.completedAt)}
                    </div>
                  </div>
                  <span className="text-xs font-extrabold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-xl shrink-0">
                    +{log.minutes}p
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
