"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signOut as fbSignOut,
} from "firebase/auth";
import {
  collection,
  deleteDoc,
  doc,
  increment,
  limit,
  onSnapshot,
  orderBy,
  query,
  setDoc,
  updateDoc,
} from "firebase/firestore";
import {
  auth,
  db,
  googleProvider,
  isFirebaseConfigured,
} from "@/lib/firebase";
import {
  FriendAttempt,
  FriendExam,
  FriendUser,
  LinkCategory,
  PersonalTrack,
  RoomMemberInfo,
  RoomTodoItem,
  SharedLink,
  SharedSchedule,
  StudyRoom,
  StudySessionLog,
} from "@/types";

interface FriendContextValue {
  user: User | null;
  myProfile: FriendUser | null;
  users: FriendUser[];
  onlineUsers: FriendUser[];
  rooms: StudyRoom[];
  studyLogs: StudySessionLog[];
  schedules: SharedSchedule[];
  links: SharedLink[];
  exams: FriendExam[];
  attempts: FriendAttempt[];
  authLoading: boolean;
  dataLoading: boolean;
  authError: string | null;
  clearAuthError: () => void;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;

  // Rooms & Presence
  createRoom: (input: {
    name: string;
    subject: string;
    description?: string;
    pomodoroMinutes?: number;
    tableCount?: number;
  }) => Promise<StudyRoom>;
  updateRoomTableCount: (roomId: string, tableCount: number) => Promise<void>;
  joinRoom: (roomId: string, subject?: string) => Promise<void>;
  selectSeat: (roomId: string, seatIndex: number) => Promise<void>;
  assignExamInRoom: (
    roomId: string,
    exam: {
      id: string;
      title: string;
      subject: string;
      questionCount: number;
      durationMinutes: number;
    } | null
  ) => Promise<void>;
  leaveRoom: (roomId: string) => Promise<void>;
  updateMyStudyStatus: (
    status: "online" | "studying" | "break",
    subject?: string,
    roomId?: string | null
  ) => Promise<void>;
  saveCassetteTracks: (tracks: PersonalTrack[]) => Promise<void>;
  recordStudySession: (input: {
    roomId: string;
    roomName: string;
    subject: string;
    minutes: number;
    note?: string;
  }) => Promise<void>;
  sendRoomMessage: (
    roomId: string,
    text: string,
    kind?: "chat" | "cheer" | "milestone"
  ) => Promise<void>;
  addRoomTodo: (roomId: string, text: string) => Promise<void>;
  toggleRoomTodo: (roomId: string, todoId: string) => Promise<void>;
  deleteRoomTodo: (roomId: string, todoId: string) => Promise<void>;
  deleteRoom: (roomId: string) => Promise<void>;

  // Schedules
  createSchedule: (input: {
    title: string;
    subject: string;
    date: string;
    startTime: string;
    endTime: string;
    meetingLink?: string;
    note?: string;
  }) => Promise<void>;
  toggleJoinSchedule: (scheduleId: string) => Promise<void>;
  deleteSchedule: (scheduleId: string) => Promise<void>;

  // Links
  createLink: (input: {
    title: string;
    url: string;
    category: LinkCategory;
    subject: string;
    description?: string;
    attachmentUrl?: string;
    tags?: string[];
  }) => Promise<void>;
  toggleCompleteLink: (linkId: string) => Promise<void>;
  incrementLinkClick: (linkId: string) => Promise<void>;
  togglePinLink: (linkId: string) => Promise<void>;
  deleteLink: (linkId: string) => Promise<void>;

  // Exams & Attempts
  saveExam: (
    exam: Omit<
      FriendExam,
      "id" | "createdBy" | "createdByName" | "createdByPhoto" | "createdAt" | "updatedAt"
    > & { id?: string }
  ) => Promise<FriendExam>;
  updateExam: (exam: FriendExam) => Promise<void>;
  deleteExam: (examId: string) => Promise<void>;
  saveAttempt: (attempt: FriendAttempt) => Promise<void>;
}

const FriendContext = createContext<FriendContextValue | null>(null);

export function isUserRecentlyOnline(u: FriendUser): boolean {
  if (!u.isOnline || u.status === "offline") return false;
  const lastSeen = new Date(u.lastSeenAt).getTime();
  // Consider online if heartbeat within last 4 minutes
  return Date.now() - lastSeen < 4 * 60 * 1000;
}

export function FriendProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [dataLoading, setDataLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);
  const hasInitialLoadedRef = React.useRef(false);

  const [users, setUsers] = useState<FriendUser[]>([]);
  const [rooms, setRooms] = useState<StudyRoom[]>([]);
  const [studyLogs, setStudyLogs] = useState<StudySessionLog[]>([]);
  const [schedules, setSchedules] = useState<SharedSchedule[]>([]);
  const [links, setLinks] = useState<SharedLink[]>([]);
  const [exams, setExams] = useState<FriendExam[]>([]);
  const [attempts, setAttempts] = useState<FriendAttempt[]>([]);

  const clearAuthError = useCallback(() => setAuthError(null), []);

  // Auth listener
  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      setAuthLoading(false);
      setDataLoading(false);
      return;
    }

    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthLoading(false);
      if (!u) {
        setDataLoading(false);
      }
    });

    return () => unsub();
  }, []);

  // Upsert user profile & heartbeat presence
  useEffect(() => {
    if (!user || !db) return;
    const userRef = doc(db, "friendUsers", user.uid);
    const now = new Date().toISOString();

    const ensureUser = async () => {
      try {
        await setDoc(
          userRef,
          {
            uid: user.uid,
            displayName: user.displayName || user.email?.split("@")[0] || "Bạn học",
            email: user.email || "",
            photoURL: user.photoURL || "",
            isOnline: true,
            status: "online",
            lastSeenAt: now,
            updatedAt: now,
          },
          { merge: true }
        );
      } catch (err) {
        console.error("Presence init error:", err);
      }
    };

    void ensureUser();

    const interval = setInterval(() => {
      updateDoc(userRef, {
        isOnline: true,
        lastSeenAt: new Date().toISOString(),
      }).catch(() => {});
    }, 60 * 1000);

    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        updateDoc(userRef, {
          isOnline: true,
          lastSeenAt: new Date().toISOString(),
        }).catch(() => {});
      }
    };

    const handleBeforeUnload = () => {
      updateDoc(userRef, {
        isOnline: false,
        status: "offline",
        lastSeenAt: new Date().toISOString(),
      }).catch(() => {});
    };

    document.addEventListener("visibilitychange", handleVisibility);
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [user]);

  // Real-time Firestore subscriptions (never re-trigger loading screen on tab return)
  useEffect(() => {
    if (!user || !db) return;

    if (!hasInitialLoadedRef.current) {
      setDataLoading(true);
    }
    let loadedCount = 0;
    const markLoaded = () => {
      loadedCount += 1;
      if (loadedCount >= 7) {
        hasInitialLoadedRef.current = true;
        setDataLoading(false);
      }
    };

    const unsubs: (() => void)[] = [];

    unsubs.push(
      onSnapshot(
        collection(db, "friendUsers"),
        (snap) => {
          const list = snap.docs.map((d) => {
            const data = d.data() as FriendUser;
            return {
              ...data,
              totalStudyMinutes: data.totalStudyMinutes ?? 0,
            };
          });
          setUsers(list);
          markLoaded();
        },
        () => markLoaded()
      )
    );

    unsubs.push(
      onSnapshot(
        query(collection(db, "friendRooms"), orderBy("updatedAt", "desc")),
        (snap) => {
          setRooms(snap.docs.map((d) => d.data() as StudyRoom));
          markLoaded();
        },
        () => markLoaded()
      )
    );

    unsubs.push(
      onSnapshot(
        query(
          collection(db, "friendStudyLogs"),
          orderBy("completedAt", "desc"),
          limit(60)
        ),
        (snap) => {
          setStudyLogs(snap.docs.map((d) => d.data() as StudySessionLog));
          markLoaded();
        },
        () => markLoaded()
      )
    );

    unsubs.push(
      onSnapshot(
        query(collection(db, "friendSchedules"), orderBy("date", "asc")),
        (snap) => {
          setSchedules(snap.docs.map((d) => d.data() as SharedSchedule));
          markLoaded();
        },
        () => markLoaded()
      )
    );

    unsubs.push(
      onSnapshot(
        query(collection(db, "friendLinks"), orderBy("createdAt", "desc")),
        (snap) => {
          setLinks(snap.docs.map((d) => d.data() as SharedLink));
          markLoaded();
        },
        () => markLoaded()
      )
    );

    unsubs.push(
      onSnapshot(
        query(collection(db, "friendExams"), orderBy("createdAt", "desc")),
        (snap) => {
          setExams(snap.docs.map((d) => d.data() as FriendExam));
          markLoaded();
        },
        () => markLoaded()
      )
    );

    unsubs.push(
      onSnapshot(
        query(
          collection(db, "friendAttempts"),
          orderBy("completedAt", "desc"),
          limit(100)
        ),
        (snap) => {
          setAttempts(snap.docs.map((d) => d.data() as FriendAttempt));
          markLoaded();
        },
        () => markLoaded()
      )
    );

    // Fallback safety in case any snapshot takes too long
    const fallbackTimer = setTimeout(() => setDataLoading(false), 3000);

    return () => {
      clearTimeout(fallbackTimer);
      unsubs.forEach((u) => u());
    };
  }, [user]);

  const myProfile = useMemo(
    () => users.find((u) => u.uid === user?.uid) || null,
    [users, user]
  );

  const onlineUsers = useMemo(
    () => users.filter(isUserRecentlyOnline),
    [users]
  );

  const signInWithGoogle = useCallback(async () => {
    if (!auth || !googleProvider) {
      throw new Error("Chưa cấu hình Firebase Auth.");
    }
    setAuthError(null);
    await signInWithPopup(auth, googleProvider);
  }, []);

  const signOut = useCallback(async () => {
    if (!auth) return;
    if (user && db) {
      await updateDoc(doc(db, "friendUsers", user.uid), {
        isOnline: false,
        status: "offline",
        currentRoomId: null,
        lastSeenAt: new Date().toISOString(),
      }).catch(() => {});
    }
    await fbSignOut(auth);
  }, [user]);

  const updateMyStudyStatus = useCallback(
    async (
      status: "online" | "studying" | "break",
      subject?: string,
      roomId?: string | null
    ) => {
      if (!user || !db) return;
      const now = new Date().toISOString();
      const targetRoomId =
        roomId === undefined ? myProfile?.currentRoomId ?? null : roomId;
      await updateDoc(doc(db, "friendUsers", user.uid), {
        isOnline: true,
        status,
        currentSubject: subject || "",
        currentRoomId: targetRoomId,
        lastSeenAt: now,
        updatedAt: now,
      });
      if (targetRoomId) {
        await updateDoc(doc(db, "friendRooms", targetRoomId), {
          [`activeMembers.${user.uid}.status`]: status,
          updatedAt: now,
        }).catch(() => {});
      }
    },
    [user, myProfile]
  );

  const saveCassetteTracks = useCallback(
    async (tracks: PersonalTrack[]) => {
      if (!user || !db) return;
      await updateDoc(doc(db, "friendUsers", user.uid), {
        cassetteTracks: tracks,
        updatedAt: new Date().toISOString(),
      });
    },
    [user]
  );

  const createRoom = useCallback(
    async (input: {
      name: string;
      subject: string;
      description?: string;
      pomodoroMinutes?: number;
      tableCount?: number;
    }) => {
      if (!user || !db) throw new Error("Cần đăng nhập.");
      const id = `room_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      const roomCode = Math.random().toString(36).substring(2, 8).toUpperCase();
      const now = new Date().toISOString();
      const memberInfo: RoomMemberInfo = {
        uid: user.uid,
        displayName: user.displayName || "Bạn học",
        photoURL: user.photoURL || "",
        status: "studying",
        subject: input.subject,
        seatIndex: 0,
        joinedAt: now,
      };
      const room: StudyRoom = {
        id,
        name: input.name.trim(),
        subject: input.subject.trim() || "Tổng hợp",
        description: input.description?.trim() || "",
        roomCode,
        pomodoroMinutes: input.pomodoroMinutes || 25,
        tableCount: Math.min(4, Math.max(1, input.tableCount || 2)),
        createdBy: user.uid,
        createdByName: user.displayName || "Bạn học",
        activeMembers: { [user.uid]: memberInfo },
        totalMinutes: 0,
        isActive: true,
        createdAt: now,
        updatedAt: now,
      };
      await setDoc(doc(db, "friendRooms", id), room);
      await updateMyStudyStatus("studying", room.subject, id);
      return room;
    },
    [user, updateMyStudyStatus]
  );

  const updateRoomTableCount = useCallback(
    async (roomId: string, tableCount: number) => {
      if (!db) return;
      const clamped = Math.min(4, Math.max(1, tableCount));
      await updateDoc(doc(db, "friendRooms", roomId), {
        tableCount: clamped,
        updatedAt: new Date().toISOString(),
      });
    },
    []
  );

  const joinRoom = useCallback(
    async (roomId: string, subject?: string) => {
      if (!user || !db) return;
      const room = rooms.find((r) => r.id === roomId);
      const now = new Date().toISOString();
      const takenSeats = new Set(
        Object.values(room?.activeMembers || {})
          .map((m) => m.seatIndex)
          .filter((s): s is number => typeof s === "number")
      );
      let freeSeat = 0;
      while (takenSeats.has(freeSeat) && freeSeat < 12) freeSeat += 1;
      const memberInfo: RoomMemberInfo = {
        uid: user.uid,
        displayName: user.displayName || "Bạn học",
        photoURL: user.photoURL || "",
        status: "studying",
        subject: subject || room?.subject || "Tổng hợp",
        seatIndex: freeSeat,
        joinedAt: now,
      };
      await updateDoc(doc(db, "friendRooms", roomId), {
        [`activeMembers.${user.uid}`]: memberInfo,
        updatedAt: now,
      });
      await updateMyStudyStatus("studying", memberInfo.subject, roomId);
    },
    [user, rooms, updateMyStudyStatus]
  );

  const selectSeat = useCallback(
    async (roomId: string, seatIndex: number) => {
      if (!user || !db) return;
      const now = new Date().toISOString();
      await updateDoc(doc(db, "friendRooms", roomId), {
        [`activeMembers.${user.uid}.seatIndex`]: seatIndex,
        updatedAt: now,
      });
    },
    [user]
  );

  const assignExamInRoom = useCallback(
    async (
      roomId: string,
      exam: {
        id: string;
        title: string;
        subject: string;
        questionCount: number;
        durationMinutes: number;
      } | null
    ) => {
      if (!user || !db) return;
      const now = new Date().toISOString();
      await updateDoc(doc(db, "friendRooms", roomId), {
        [`activeMembers.${user.uid}.sharedExam`]: exam,
        updatedAt: now,
      });
    },
    [user]
  );

  const leaveRoom = useCallback(
    async (roomId: string) => {
      if (!user || !db) return;
      const room = rooms.find((r) => r.id === roomId);
      if (room) {
        const nextMembers = { ...(room.activeMembers || {}) };
        delete nextMembers[user.uid];
        await updateDoc(doc(db, "friendRooms", roomId), {
          activeMembers: nextMembers,
          updatedAt: new Date().toISOString(),
        });
      }
      await updateMyStudyStatus("online", "", null);
    },
    [user, rooms, updateMyStudyStatus]
  );

  const recordStudySession = useCallback(
    async (input: {
      roomId: string;
      roomName: string;
      subject: string;
      minutes: number;
      note?: string;
    }) => {
      if (!user || !db) return;
      const mins = Math.max(1, Math.round(input.minutes));
      const logId = `log_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      const now = new Date().toISOString();
      const log: StudySessionLog = {
        id: logId,
        roomId: input.roomId,
        roomName: input.roomName,
        userId: user.uid,
        userName: user.displayName || "Bạn học",
        userPhoto: user.photoURL || "",
        subject: input.subject,
        minutes: mins,
        note: input.note || "",
        completedAt: now,
      };
      await setDoc(doc(db, "friendStudyLogs", logId), log);
      await updateDoc(doc(db, "friendUsers", user.uid), {
        totalStudyMinutes: increment(mins),
        lastSeenAt: now,
        updatedAt: now,
      });
      if (input.roomId) {
        await updateDoc(doc(db, "friendRooms", input.roomId), {
          totalMinutes: increment(mins),
          updatedAt: now,
        }).catch(() => {});
      }
    },
    [user]
  );

  const sendRoomMessage = useCallback(
    async (
      roomId: string,
      text: string,
      kind: "chat" | "cheer" | "milestone" = "chat"
    ) => {
      if (!user || !db || !text.trim()) return;
      const msgId = `msg_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      await setDoc(doc(db, "friendRooms", roomId, "messages", msgId), {
        id: msgId,
        senderId: user.uid,
        senderName: user.displayName || "Bạn học",
        senderPhoto: user.photoURL || "",
        text: text.trim().slice(0, 1000),
        kind,
        createdAt: new Date().toISOString(),
      });
    },
    [user]
  );

  const deleteRoom = useCallback(async (roomId: string) => {
    if (!db) return;
    await deleteDoc(doc(db, "friendRooms", roomId));
  }, []);

  const addRoomTodo = useCallback(
    async (roomId: string, text: string) => {
      if (!user || !db || !text.trim()) return;
      const room = rooms.find((r) => r.id === roomId);
      const current = room?.todos || [];
      const item: RoomTodoItem = {
        id: `todo_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
        text: text.trim().slice(0, 140),
        done: false,
        createdBy: user.uid,
        createdByName: user.displayName || "Bạn học",
      };
      await updateDoc(doc(db, "friendRooms", roomId), {
        todos: [item, ...current],
        updatedAt: new Date().toISOString(),
      });
    },
    [user, rooms]
  );

  const toggleRoomTodo = useCallback(
    async (roomId: string, todoId: string) => {
      if (!db) return;
      const room = rooms.find((r) => r.id === roomId);
      const current = room?.todos || [];
      const next = current.map((t) =>
        t.id === todoId ? { ...t, done: !t.done } : t
      );
      await updateDoc(doc(db, "friendRooms", roomId), {
        todos: next,
        updatedAt: new Date().toISOString(),
      });
    },
    [rooms]
  );

  const deleteRoomTodo = useCallback(
    async (roomId: string, todoId: string) => {
      if (!db) return;
      const room = rooms.find((r) => r.id === roomId);
      const current = room?.todos || [];
      const next = current.filter((t) => t.id !== todoId);
      await updateDoc(doc(db, "friendRooms", roomId), {
        todos: next,
        updatedAt: new Date().toISOString(),
      });
    },
    [rooms]
  );

  const createSchedule = useCallback(
    async (input: {
      title: string;
      subject: string;
      date: string;
      startTime: string;
      endTime: string;
      meetingLink?: string;
      note?: string;
    }) => {
      if (!user || !db) return;
      const id = `sch_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      const now = new Date().toISOString();
      const schedule: SharedSchedule = {
        id,
        title: input.title.trim(),
        subject: input.subject.trim() || "Tổng hợp",
        date: input.date,
        startTime: input.startTime,
        endTime: input.endTime,
        meetingLink: input.meetingLink?.trim() || "",
        note: input.note?.trim() || "",
        createdBy: user.uid,
        createdByName: user.displayName || "Bạn học",
        createdByPhoto: user.photoURL || "",
        participants: [user.uid],
        participantNames: { [user.uid]: user.displayName || "Bạn học" },
        createdAt: now,
        updatedAt: now,
      };
      await setDoc(doc(db, "friendSchedules", id), schedule);
    },
    [user]
  );

  const toggleJoinSchedule = useCallback(
    async (scheduleId: string) => {
      if (!user || !db) return;
      const sch = schedules.find((s) => s.id === scheduleId);
      if (!sch) return;
      const joined = sch.participants.includes(user.uid);
      const nextParticipants = joined
        ? sch.participants.filter((id) => id !== user.uid)
        : [...sch.participants, user.uid];
      const nextNames = { ...(sch.participantNames || {}) };
      if (joined) {
        delete nextNames[user.uid];
      } else {
        nextNames[user.uid] = user.displayName || "Bạn học";
      }
      await updateDoc(doc(db, "friendSchedules", scheduleId), {
        participants: nextParticipants,
        participantNames: nextNames,
        updatedAt: new Date().toISOString(),
      });
    },
    [user, schedules]
  );

  const deleteSchedule = useCallback(async (scheduleId: string) => {
    if (!db) return;
    await deleteDoc(doc(db, "friendSchedules", scheduleId));
  }, []);

  const createLink = useCallback(
    async (input: {
      title: string;
      url: string;
      category: LinkCategory;
      subject: string;
      description?: string;
      attachmentUrl?: string;
      tags?: string[];
    }) => {
      if (!user || !db) return;
      const id = `lnk_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      const now = new Date().toISOString();
      const link: SharedLink = {
        id,
        title: input.title.trim(),
        url: input.url.trim(),
        category: input.category,
        subject: input.subject.trim() || "Tổng hợp",
        description: input.description?.trim() || "",
        attachmentUrl: input.attachmentUrl || "",
        tags: input.tags || [],
        pinned: false,
        completedBy: [],
        clicks: 0,
        createdBy: user.uid,
        createdByName: user.displayName || "Bạn học",
        createdByPhoto: user.photoURL || "",
        createdAt: now,
        updatedAt: now,
      };
      await setDoc(doc(db, "friendLinks", id), link);
    },
    [user]
  );

  const toggleCompleteLink = useCallback(
    async (linkId: string) => {
      if (!user || !db) return;
      const item = links.find((l) => l.id === linkId);
      if (!item) return;
      const doneList = item.completedBy || [];
      const next = doneList.includes(user.uid)
        ? doneList.filter((id) => id !== user.uid)
        : [...doneList, user.uid];
      await updateDoc(doc(db, "friendLinks", linkId), {
        completedBy: next,
        updatedAt: new Date().toISOString(),
      });
    },
    [user, links]
  );

  const incrementLinkClick = useCallback(async (linkId: string) => {
    if (!db) return;
    await updateDoc(doc(db, "friendLinks", linkId), {
      clicks: increment(1),
    }).catch(() => {});
  }, []);

  const togglePinLink = useCallback(
    async (linkId: string) => {
      if (!db) return;
      const item = links.find((l) => l.id === linkId);
      if (!item) return;
      await updateDoc(doc(db, "friendLinks", linkId), {
        pinned: !item.pinned,
        updatedAt: new Date().toISOString(),
      });
    },
    [links]
  );

  const deleteLink = useCallback(async (linkId: string) => {
    if (!db) return;
    await deleteDoc(doc(db, "friendLinks", linkId));
  }, []);

  const saveExam = useCallback(
    async (
      input: Omit<
        FriendExam,
        "id" | "createdBy" | "createdByName" | "createdByPhoto" | "createdAt" | "updatedAt"
      > & { id?: string }
    ) => {
      if (!user || !db) throw new Error("Cần đăng nhập.");
      const id =
        input.id || `exam_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      const now = new Date().toISOString();
      const exam: FriendExam = {
        ...input,
        id,
        createdBy: user.uid,
        createdByName: user.displayName || "Bạn học",
        createdByPhoto: user.photoURL || "",
        createdAt: now,
        updatedAt: now,
      };
      await setDoc(doc(db, "friendExams", id), exam);
      return exam;
    },
    [user]
  );

  const updateExam = useCallback(async (exam: FriendExam) => {
    if (!db) return;
    await setDoc(doc(db, "friendExams", exam.id), {
      ...exam,
      updatedAt: new Date().toISOString(),
    });
  }, []);

  const deleteExam = useCallback(async (examId: string) => {
    if (!db) return;
    await deleteDoc(doc(db, "friendExams", examId));
  }, []);

  const saveAttempt = useCallback(async (attempt: FriendAttempt) => {
    if (!db) return;
    await setDoc(doc(db, "friendAttempts", attempt.id), attempt);
  }, []);

  return (
    <FriendContext.Provider
      value={{
        user,
        myProfile,
        users,
        onlineUsers,
        rooms,
        studyLogs,
        schedules,
        links,
        exams,
        attempts,
        authLoading,
        dataLoading,
        authError,
        clearAuthError,
        signInWithGoogle,
        signOut,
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
        createSchedule,
        toggleJoinSchedule,
        deleteSchedule,
        createLink,
        toggleCompleteLink,
        incrementLinkClick,
        togglePinLink,
        deleteLink,
        saveExam,
        updateExam,
        deleteExam,
        saveAttempt,
      }}
    >
      {children}
    </FriendContext.Provider>
  );
}

export function useFriend() {
  const ctx = useContext(FriendContext);
  if (!ctx) {
    throw new Error("useFriend must be used within FriendProvider");
  }
  return ctx;
}
