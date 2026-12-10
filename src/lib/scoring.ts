import { AttemptAnswer, Question, TopicStat } from "@/types";

export function formatMinutesLabel(minutes: number): string {
  if (minutes < 60) return `${minutes} phút`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m === 0 ? `${h} giờ` : `${h}g ${m}p`;
}

export function formatDurationClock(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = s % 60;
  if (hrs > 0) {
    return `${String(hrs).padStart(2, "0")}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function getLocalDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function normalizeShortAnswer(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "")
    .replace(/,/g, ".");
}

export function gradeQuestion(
  question: Question,
  draft?: AttemptAnswer
): AttemptAnswer {
  if (!draft) {
    return {
      questionId: question.id,
      isCorrect: false,
      earnedRatio: 0,
    };
  }

  if (question.type === "multiple_choice") {
    const isCorrect =
      Boolean(draft.selectedOption) &&
      draft.selectedOption === question.correctAnswer;
    return {
      ...draft,
      isCorrect,
      earnedRatio: isCorrect ? 1 : 0,
    };
  }

  if (question.type === "true_false") {
    const statements = question.statements || [];
    const ansMap = draft.trueFalseAnswers || {};
    let correctStatements = 0;
    for (const st of statements) {
      if (ansMap[st.id] === st.isTrue) {
        correctStatements += 1;
      }
    }
    const total = statements.length || 4;
    let earnedRatio = 0;
    if (total === 4) {
      if (correctStatements === 1) earnedRatio = 0.1;
      else if (correctStatements === 2) earnedRatio = 0.25;
      else if (correctStatements === 3) earnedRatio = 0.5;
      else if (correctStatements === 4) earnedRatio = 1;
    } else {
      earnedRatio = correctStatements / total;
    }
    return {
      ...draft,
      isCorrect: correctStatements === total,
      earnedRatio,
    };
  }

  if (question.type === "short_answer") {
    const userVal = normalizeShortAnswer(draft.shortAnswer || "");
    const accepted = (
      question.acceptedAnswers && question.acceptedAnswers.length > 0
        ? question.acceptedAnswers
        : question.correctAnswer
        ? [question.correctAnswer]
        : []
    ).map(normalizeShortAnswer);
    const isCorrect = Boolean(userVal) && accepted.includes(userVal);
    return {
      ...draft,
      isCorrect,
      earnedRatio: isCorrect ? 1 : 0,
    };
  }

  // essay: self-graded / completion credit if written
  const hasEssay = Boolean(draft.essayAnswer && draft.essayAnswer.trim().length > 0);
  return {
    ...draft,
    isCorrect: hasEssay,
    earnedRatio: hasEssay ? 1 : 0,
  };
}

export function gradeExam(
  questions: Question[],
  drafts: Record<string, AttemptAnswer>
): {
  answers: Record<string, AttemptAnswer>;
  score: number;
  correctCount: number;
  topicStats: Record<string, TopicStat>;
} {
  const answers: Record<string, AttemptAnswer> = {};
  const topicStats: Record<string, TopicStat> = {};
  let totalRatio = 0;
  let correctCount = 0;

  for (const q of questions) {
    const graded = gradeQuestion(q, drafts[q.id]);
    answers[q.id] = graded;
    totalRatio += graded.earnedRatio;
    if (graded.isCorrect) correctCount += 1;

    const topic = q.topic || "Tổng hợp";
    if (!topicStats[topic]) {
      topicStats[topic] = { correct: 0, total: 0 };
    }
    topicStats[topic].total += 1;
    if (graded.isCorrect) topicStats[topic].correct += 1;
  }

  const score =
    questions.length > 0
      ? Math.round((totalRatio / questions.length) * 10 * 100) / 100
      : 0;

  return { answers, score, correctCount, topicStats };
}

export function formatTimeAgo(iso: string): string {
  const diff = Math.max(0, Date.now() - new Date(iso).getTime());
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "Vừa xong";
  if (mins < 60) return `${mins} phút trước`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} giờ trước`;
  const days = Math.floor(hrs / 24);
  return `${days} ngày trước`;
}
