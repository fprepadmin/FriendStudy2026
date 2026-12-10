export type ExamCategory =
  | "KTGK"
  | "KTCK"
  | "THPTQG"
  | "ON_TAP"
  | "THI_THU"
  | "DE_CUONG"
  | "CHUYEN_DE"
  | "KHAC";

export type QuestionType =
  | "multiple_choice"
  | "true_false"
  | "short_answer"
  | "essay";

export type DifficultyLevel = "easy" | "medium" | "hard";

export interface MultipleChoiceOption {
  id: string;
  text: string;
  imageUrl?: string;
}

export interface TrueFalseStatement {
  id: string;
  text: string;
  isTrue: boolean;
  imageUrl?: string;
}

export interface Question {
  id: string;
  number: number;
  type: QuestionType;
  passageTitle?: string;
  passage?: string;
  content: string;
  imageUrl?: string;
  imageCaption?: string;
  options?: MultipleChoiceOption[];
  statements?: TrueFalseStatement[];
  correctAnswer?: string;
  acceptedAnswers?: string[];
  rubric?: string;
  explanation: string;
  explanationImageUrl?: string;
  topic?: string;
  difficulty?: DifficultyLevel;
}

export interface FriendExam {
  id: string;
  title: string;
  description?: string;
  category: ExamCategory;
  subject: string;
  durationMinutes: number;
  questions: Question[];
  tags?: string[];
  createdBy: string;
  createdByName: string;
  createdByPhoto?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AttemptAnswer {
  questionId: string;
  selectedOption?: string;
  trueFalseAnswers?: Record<string, boolean | null>;
  shortAnswer?: string;
  essayAnswer?: string;
  isCorrect: boolean;
  earnedRatio: number;
  flagged?: boolean;
}

export interface TopicStat {
  correct: number;
  total: number;
}

export interface FriendAttempt {
  id: string;
  examId: string;
  examTitle: string;
  examCategory: ExamCategory;
  examSubject: string;
  userId: string;
  userName: string;
  userPhoto?: string;
  score: number;
  correctCount: number;
  totalQuestions: number;
  durationSeconds: number;
  allowedSeconds: number;
  answers: Record<string, AttemptAnswer>;
  topicStats: Record<string, TopicStat>;
  startedAt: string;
  completedAt: string;
}

export interface PersonalTrack {
  id: string;
  title: string;
  url: string;
  kind: "youtube" | "audio" | "builtin_lofi" | "builtin_rain";
}

export interface FriendUser {
  uid: string;
  displayName: string;
  email: string;
  photoURL?: string;
  isOnline: boolean;
  status: "online" | "studying" | "break" | "offline";
  currentRoomId?: string | null;
  currentSubject?: string;
  bio?: string;
  totalStudyMinutes: number;
  cassetteTracks?: PersonalTrack[];
  lastSeenAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface RoomMemberInfo {
  uid: string;
  displayName: string;
  photoURL?: string;
  status: "studying" | "break" | "online";
  subject?: string;
  seatIndex?: number;
  sharedExam?: {
    id: string;
    title: string;
    subject: string;
    questionCount: number;
    durationMinutes: number;
  } | null;
  joinedAt: string;
}

export interface RoomTodoItem {
  id: string;
  text: string;
  done: boolean;
  createdBy: string;
  createdByName: string;
}

export interface StudyRoom {
  id: string;
  name: string;
  subject: string;
  description?: string;
  roomCode: string;
  pomodoroMinutes: number;
  tableCount?: number;
  todos?: RoomTodoItem[];
  createdBy: string;
  createdByName: string;
  activeMembers: Record<string, RoomMemberInfo>;
  totalMinutes: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface RoomMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderPhoto?: string;
  text: string;
  kind: "chat" | "cheer" | "milestone";
  createdAt: string;
}

export interface StudySessionLog {
  id: string;
  roomId: string;
  roomName: string;
  userId: string;
  userName: string;
  userPhoto?: string;
  subject: string;
  minutes: number;
  note?: string;
  completedAt: string;
}

export interface SharedSchedule {
  id: string;
  title: string;
  subject: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  meetingLink?: string;
  note?: string;
  createdBy: string;
  createdByName: string;
  createdByPhoto?: string;
  participants: string[]; // array of uids
  participantNames?: Record<string, string>;
  createdAt: string;
  updatedAt: string;
}

export type LinkCategory = "homework" | "review" | "material" | "other";

export interface SharedLink {
  id: string;
  title: string;
  url: string;
  category: LinkCategory;
  subject: string;
  description?: string;
  attachmentUrl?: string;
  tags?: string[];
  pinned?: boolean;
  completedBy?: string[]; // uids who marked done
  clicks: number;
  createdBy: string;
  createdByName: string;
  createdByPhoto?: string;
  createdAt: string;
  updatedAt: string;
}
