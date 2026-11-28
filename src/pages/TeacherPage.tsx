import { useEffect, useMemo, useRef, useState } from "react";
import {
  AI_PICKS,
  DRAFT,
  GUARDIANS,
  PERIOD,
  RECOMMENDED_IDS,
  RECORDS,
  STUDENT,
  visibleSentences,
} from "../data/mock.ts";
import { saveS1TeacherLog } from "../lib/logS1Teacher.ts";
import { recordSourceClick } from "../lib/sourceLog.ts";
import TaskEnd from "../lib/TaskEnd.tsx";
import { useStepHistory } from "../lib/useStepHistory.ts";
import DraftStep, {
  areaOf,
  type ExprState,
  type SummaryDraft,
} from "../teacher/DraftStep.tsx";
import EvidenceStep, {
  exposedCount,
  type Mask,
  NO_MASK,
} from "../teacher/EvidenceStep.tsx";
import { PREVIEW_SCOPE_DEFAULT, type PreviewTarget } from "../teacher/ParentPreview.tsx";
import { AREA_ORDER, StepHead, UndoToast } from "../teacher/parts.tsx";
import RecordSelectStep, {
  selectionSummary,
} from "../teacher/RecordSelectStep.tsx";
import ShareStep, { type ShareCheck } from "../teacher/ShareStep.tsx";
import TeacherChrome, {
  ChromeFooter,
  ChromePrimary,
  ChromeSecondary,
  type TeacherStep,
} from "../teacher/TeacherChrome.tsx";
import {
  EXPRESSION_CHECK,
  ORIGIN_LINES,
  SCOPE_V4,
  SUMMARY_V4,
  TEACHER_NOTE_V4,
} from "../teacher/v04.ts";
import { Button } from "../ui/index.ts";
import { AREA_NAME } from "../ui/Chip.tsx";
import {
  AiWorking,
  PendingLabel,
  StepFade,
  usePending,
  WAIT,
} from "../ui/Loading.tsx";

/**
 * 새로고침해도 작업이 남도록 교사 화면 상태를 이 브라우저에 저장합니다(교사 화면만 읽음).
 * 학부모 화면은 이 값을 읽지 않고, 교사 화면도 학부모 화면이 읽는 저장값에는 아무것도 쓰지 않습니다.
 * v4: v0.4 화면(핵심 기록 바꾸기·가리기·출처 더하기·표현 점검)으로 바뀌어 키를 새로 씁니다.
 * v5: 기록 고르기를 아무것도 고르지 않은 상태로 시작하도록 바뀌어 키를 새로 씁니다.
 * v6: 1-3 원문 예시가 「이름: 친구가 쓴 말」 줄만 남도록 바뀌어(가린 줄 번호가 달라짐) 키를 새로 씁니다.
 */
const DRAFT_KEY = "sel-s1-teacher-draft-v6";

const STEPS = [
  { id: 1, label: "기록 고르기" },
  { id: 2, label: "리포트 초안" },
  { id: 3, label: "출처 확인·수정" },
  { id: 4, label: "공유" },
] as const;

type Saved = {
  step: TeacherStep;
  draftReady: boolean;
  sharedDone: boolean;
  selectedIds: string[];
  /** 「AI가 고른 핵심 기록」 (다른 기록으로 바꿀 수 있음) */
  picks: string[];
  /** [적용]하거나 「가린 대로 저장」으로 정한 문장 */
  appliedIds: string[];
  sentenceText: Record<string, string>;
  /** 문장 id → 뺀 출처 / 더한 출처 기록 id */
  removedSources: Record<string, string[]>;
  addedSources: Record<string, string[]>;
  focusId: string | null;
  /** 로그용: 출처를 연 문장, 「가린 대로 저장」을 누른 문장 */
  openedIds: string[];
  matchedIds: string[];
  guardianOn: Record<string, boolean>;
  summary: SummaryDraft;
  teacherNote: string;
  scope: string;
  expr: ExprState;
  masks: Record<string, Mask>;
};

const RECORD_IDS = new Set(RECORDS.map((record) => record.id));
const SENTENCE_IDS = new Set(DRAFT.map((sentence) => sentence.id));
const ORIGINAL_TEXT = Object.fromEntries(
  DRAFT.map((sentence) => [sentence.id, sentence.text]),
);
const EVIDENCE = Object.fromEntries(
  DRAFT.map((sentence) => [sentence.id, sentence.evidenceIds]),
);

function initialState(): Saved {
  return {
    step: 1,
    draftReady: false,
    sharedDone: false,
    selectedIds: [],
    picks: [...AI_PICKS],
    appliedIds: [],
    sentenceText: {},
    removedSources: {},
    addedSources: {},
    focusId: null,
    openedIds: [],
    matchedIds: [],
    guardianOn: Object.fromEntries(
      GUARDIANS.map((guardian) => [guardian.id, guardian.checked]),
    ),
    summary: {
      head: SUMMARY_V4.head,
      points: SUMMARY_V4.points.map((point) => point.text),
    },
    teacherNote: TEACHER_NOTE_V4,
    scope: SCOPE_V4,
    expr: { state: "pending" },
    masks: {},
  };
}

function ids(value: unknown, known: Set<string>, fallback: string[]): string[] {
  return Array.isArray(value)
    ? value.filter(
        (item): item is string => typeof item === "string" && known.has(item),
      )
    : fallback;
}

function textMap(value: unknown): Record<string, string> {
  if (!value || typeof value !== "object") return {};
  return Object.fromEntries(
    Object.entries(value).filter(
      ([key, text]) =>
        SENTENCE_IDS.has(key) && typeof text === "string" && text.trim(),
    ),
  ) as Record<string, string>;
}

function sourceMap(value: unknown): Record<string, string[]> {
  if (!value || typeof value !== "object") return {};
  return Object.fromEntries(
    Object.entries(value)
      .filter(([key]) => SENTENCE_IDS.has(key))
      .map(([key, list]) => [key, ids(list, RECORD_IDS, [])]),
  );
}

function boolMap(
  value: unknown,
  base: Record<string, boolean>,
): Record<string, boolean> {
  if (!value || typeof value !== "object") return base;
  const next = { ...base };
  for (const [key, on] of Object.entries(value))
    if (key in base && typeof on === "boolean") next[key] = on;
  return next;
}

function maskMap(value: unknown): Record<string, Mask> {
  if (!value || typeof value !== "object") return {};
  const next: Record<string, Mask> = {};
  for (const [key, mask] of Object.entries(value)) {
    if (!RECORD_IDS.has(key) || !mask || typeof mask !== "object") continue;
    const m = mask as Partial<Mask>;
    next[key] = {
      names: m.names === true,
      hidden: Array.isArray(m.hidden)
        ? m.hidden.filter((n): n is number => typeof n === "number")
        : [],
    };
  }
  return next;
}

function text(value: unknown, fallback: string) {
  return typeof value === "string" ? value : fallback;
}

function loadSaved(): Saved {
  const base = initialState();
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (!raw) return base;
    const data = JSON.parse(raw) as Partial<Record<keyof Saved, unknown>>;
    if (!data || typeof data !== "object") return base;
    const draftReady = data.draftReady === true;
    const step =
      [1, 2, 3, 4].includes(Number(data.step)) && draftReady
        ? (Number(data.step) as TeacherStep)
        : 1;
    const summary = (data.summary ?? {}) as Partial<SummaryDraft>;
    const expr = (data.expr ?? {}) as Partial<ExprState>;
    const picks = ids(data.picks, RECORD_IDS, base.picks);
    return {
      step,
      draftReady,
      sharedDone: data.sharedDone === true && step === 4,
      selectedIds: ids(data.selectedIds, RECORD_IDS, base.selectedIds),
      picks: picks.length === base.picks.length ? picks : base.picks,
      appliedIds: ids(data.appliedIds, SENTENCE_IDS, []),
      sentenceText: textMap(data.sentenceText),
      removedSources: sourceMap(data.removedSources),
      addedSources: sourceMap(data.addedSources),
      focusId:
        typeof data.focusId === "string" && SENTENCE_IDS.has(data.focusId)
          ? data.focusId
          : null,
      openedIds: ids(data.openedIds, SENTENCE_IDS, []),
      matchedIds: ids(data.matchedIds, SENTENCE_IDS, []),
      guardianOn: boolMap(data.guardianOn, base.guardianOn),
      summary: {
        head: text(summary.head, base.summary.head),
        points:
          Array.isArray(summary.points) && summary.points.length === 3
            ? summary.points.map((point, index) =>
                text(point, base.summary.points[index]),
              )
            : base.summary.points,
      },
      teacherNote: text(data.teacherNote, base.teacherNote),
      scope: text(data.scope, base.scope),
      expr: {
        state: ["pending", "replaced", "edited", "removed"].includes(
          String(expr.state),
        )
          ? (expr.state as ExprState["state"])
          : "pending",
      },
      masks: maskMap(data.masks),
    };
  } catch {
    return base;
  }
}

function addId(list: string[], id: string) {
  return list.includes(id) ? list : [...list, id];
}

type Undo = { message: string; run: () => void; nonce: number };

export default function TeacherPage() {
  const [saved] = useState(loadSaved);
  const [step, setStepRaw] = useState<TeacherStep>(saved.step);
  const [draftReady, setDraftReady] = useState(saved.draftReady);
  const [generating, setGenerating] = useState(false);
  const [sharedDone, setSharedDone] = useState(saved.sharedDone);
  const [selectedIds, setSelectedIds] = useState(saved.selectedIds);
  const [picks, setPicks] = useState(saved.picks);
  const [appliedIds, setAppliedIds] = useState(saved.appliedIds);
  const [sentenceText, setSentenceText] = useState(saved.sentenceText);
  const [removedSources, setRemovedSources] = useState(saved.removedSources);
  const [addedSources, setAddedSources] = useState(saved.addedSources);
  const [focusId, setFocusId] = useState(saved.focusId);
  const [openedIds, setOpenedIds] = useState(saved.openedIds);
  const [matchedIds, setMatchedIds] = useState(saved.matchedIds);
  const [guardianOn, setGuardianOn] = useState(saved.guardianOn);
  const [summary, setSummary] = useState(saved.summary);
  const [teacherNote, setTeacherNote] = useState(saved.teacherNote);
  const [scope, setScope] = useState(saved.scope);
  const [expr, setExpr] = useState<ExprState>(saved.expr);
  const [masks, setMasks] = useState(saved.masks);
  const [nudge, setNudge] = useState(false);
  const [undo, setUndo] = useState<Undo | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [flash, setFlash] = useState<{
    target: PreviewTarget;
    nonce: number;
  } | null>(null);
  const timerRef = useRef<number | null>(null);
  const sharing = usePending<"share">();

  useEffect(() => {
    const snapshot: Saved = {
      step,
      draftReady,
      sharedDone,
      selectedIds,
      picks,
      appliedIds,
      sentenceText,
      removedSources,
      addedSources,
      focusId,
      openedIds,
      matchedIds,
      guardianOn,
      summary,
      teacherNote,
      scope,
      expr,
      masks,
    };
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(snapshot));
    } catch {
      // 저장할 수 없어도 화면은 그대로 씁니다.
    }
  }, [
    step,
    draftReady,
    sharedDone,
    selectedIds,
    picks,
    appliedIds,
    sentenceText,
    removedSources,
    addedSources,
    focusId,
    openedIds,
    matchedIds,
    guardianOn,
    summary,
    teacherNote,
    scope,
    expr,
    masks,
  ]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [step, sharedDone]);

  // 「되돌리기」는 5초 동안만 보입니다.
  useEffect(() => {
    if (!undo) return;
    const timer = window.setTimeout(() => {
      setUndo(null);
    }, 5000);
    return () => {
      window.clearTimeout(timer);
    };
  }, [undo]);

  // 브라우저 뒤로가기·앞으로가기를 단계 이동으로 받습니다. 공유를 마친 화면은 'done'.
  useStepHistory(sharedDone ? "done" : String(step), (view) => {
    if (view === "done") return;
    const next = Number(view);
    if (next === 4) setSharedDone(false);
    if (next === 1 || (draftReady && [2, 3, 4].includes(next)))
      setStep(next as TeacherStep);
  });

  /** 고른 기록으로 보이는 초안 문장(고친 글 반영, 한 달 요약은 요약 칸의 머리 문장). */
  const sentences = useMemo(
    () =>
      visibleSentences(selectedIds).map((sentence) => ({
        ...sentence,
        text:
          sentence.section === "summary"
            ? summary.head
            : (sentenceText[sentence.id] ?? sentence.text),
      })),
    [selectedIds, sentenceText, summary.head],
  );
  const areaSentences = sentences.filter((sentence) => areaOf(sentence));
  const exprSentence = sentences.find(
    (sentence) => sentence.id === EXPRESSION_CHECK.sentenceId,
  );
  const exprLeft = exprSentence && expr.state === "pending" ? 1 : 0;

  /** 문장 → 지금 붙은 출처: 고른 기록 가운데 빼지 않은 것 + 더한 것. */
  function sourcesOf(id: string) {
    const removed = new Set(removedSources[id] ?? []);
    const base = (EVIDENCE[id] ?? []).filter(
      (recordId) => selectedIds.includes(recordId) && !removed.has(recordId),
    );
    const added = (addedSources[id] ?? []).filter(
      (recordId) => !removed.has(recordId),
    );
    return [...base, ...added.filter((recordId) => !base.includes(recordId))];
  }

  function firstOpenSentence(after?: string) {
    const list = areaSentences.filter(
      (sentence) => sentence.id !== after && !appliedIds.includes(sentence.id),
    );
    if (!after) return list[0] ?? null;
    const index = areaSentences.findIndex((sentence) => sentence.id === after);
    const later = areaSentences
      .slice(index + 1)
      .find((sentence) => !appliedIds.includes(sentence.id));
    return later ?? list[0] ?? null;
  }

  function setStep(next: TeacherStep) {
    if (generating || sharing.isBusy()) return;
    // 공유한 뒤 다른 단계로 가서 고치면, 다시 공유하도록 완료 상태를 풉니다.
    if (next !== 4) setSharedDone(false);
    if (
      next === 3 &&
      !areaSentences.some((sentence) => sentence.id === focusId)
    ) {
      // 메뉴로 바로 들어오면 아직 확인하지 않은 첫 문장을 엽니다.
      setFocusId((firstOpenSentence() ?? areaSentences[0])?.id ?? null);
    }
    setConfirmOpen(false);
    setStepRaw(next);
  }

  function toggleRecord(id: string) {
    setSelectedIds((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id],
    );
  }

  function createDraft() {
    if (selectedIds.length === 0 || generating) return;
    setGenerating(true);
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      setGenerating(false);
      setDraftReady(true);
      setSharedDone(false);
      setStepRaw(2);
    }, WAIT.ai);
  }

  function apply(id: string) {
    setAppliedIds((current) => addId(current, id));
  }

  function openSource(id: string) {
    recordSourceClick(id);
    setOpenedIds((current) => addId(current, id));
    setFocusId(id);
    setSharedDone(false);
    setNudge(false);
    setStepRaw(3);
  }

  function showUndo(message: string, run: () => void) {
    setUndo({ message, run, nonce: Date.now() });
  }

  function replaceExpression() {
    const id = EXPRESSION_CHECK.sentenceId;
    const before = sentenceText[id];
    setSentenceText((current) => ({
      ...current,
      [id]: EXPRESSION_CHECK.suggestion,
    }));
    setExpr({ state: "replaced" });
    showUndo("제안 문장으로 바꿨어요", () => {
      setSentenceText((current) => {
        const next = { ...current };
        if (before === undefined) delete next[id];
        else next[id] = before;
        return next;
      });
      setExpr({ state: "pending" });
    });
  }

  function saveSentence(id: string) {
    apply(id);
    setMatchedIds((current) => addId(current, id));
    const next = firstOpenSentence(id);
    if (next) {
      setFocusId(next.id);
      setNudge(false);
    } else {
      setNudge(true);
    }
  }

  // ---------- 1-4 보내기 전 살펴보기 ----------
  const shownAreas = AREA_ORDER.filter((area) =>
    areaSentences.some((sentence) => areaOf(sentence) === area),
  );
  const openAreas = shownAreas.filter((area) =>
    areaSentences
      .filter((sentence) => areaOf(sentence) === area)
      .some((sentence) => !appliedIds.includes(sentence.id)),
  );
  const editedCount = areaSentences.filter(
    (sentence) => sentence.text !== ORIGINAL_TEXT[sentence.id],
  ).length;
  const noSource = areaSentences.filter(
    (sentence) => sourcesOf(sentence.id).length === 0,
  );
  /** 출처 기록 가운데 원문에 다른 아이 정보가 있는 기록 (가렸든 안 가렸든). */
  const otherInfoSources = areaSentences.flatMap((sentence) =>
    sourcesOf(sentence.id)
      .filter((recordId) => ORIGIN_LINES[recordId])
      .map((recordId) => ({ sentence, recordId })),
  );
  const exposedAll = otherInfoSources.filter(
    ({ recordId }) => exposedCount(recordId, masks[recordId]) > 0,
  );
  const exposed = exposedAll[0] ?? null;

  /** 이 기록의 다른 아이 이름을 모두 「친구」로 (1-3·1-4 같은 상태). 5초 안에 되돌릴 수 있어요. */
  function maskNames(recordIds: string[]) {
    const targets = [...new Set(recordIds)];
    setMasks((current) => {
      const next = { ...current };
      for (const recordId of targets)
        next[recordId] = { ...(current[recordId] ?? NO_MASK), names: true };
      return next;
    });
    showUndo("이름을 모두 「친구」로 가렸어요", () =>
      setMasks((current) => {
        const next = { ...current };
        for (const recordId of targets)
          next[recordId] = { ...(current[recordId] ?? NO_MASK), names: false };
        return next;
      }),
    );
  }

  /** 1-4에서 바로: 보이는 영역 문장을 모두 「확인함」으로 (2·3단계와 같은 appliedIds). 5초 안에 되돌릴 수 있어요. */
  function confirmAllAreas() {
    const before = appliedIds;
    setAppliedIds((current) =>
      areaSentences.reduce((list, sentence) => addId(list, sentence.id), current),
    );
    setFlash({ target: "areas", nonce: Date.now() });
    showUndo("네 영역을 모두 확인함으로 바꿨어요", () => setAppliedIds(before));
  }

  /** 1-4에서 바로: 표현 점검 제안 문장으로 (2단계 「제안으로 바꾸기」와 같은 상태). */
  function replaceExpressionHere() {
    replaceExpression();
    setFlash({ target: "expr", nonce: Date.now() });
  }

  /** 1-4에서 바로: 출처가 빠진 문장에 원래 출처를 다시 붙입니다. */
  function restoreSourcesHere() {
    const targets = noSource.map((sentence) => sentence.id);
    const beforeRemoved = removedSources;
    const beforeAdded = addedSources;
    setRemovedSources((current) => {
      const next = { ...current };
      for (const id of targets) delete next[id];
      return next;
    });
    setAddedSources((current) => {
      const next = { ...current };
      for (const id of targets) {
        const base = (EVIDENCE[id] ?? []).filter((recordId) => selectedIds.includes(recordId));
        if (base.length === 0) next[id] = [...(EVIDENCE[id] ?? [])];
      }
      return next;
    });
    showUndo("원래 출처를 다시 붙였어요", () => {
      setRemovedSources(beforeRemoved);
      setAddedSources(beforeAdded);
    });
  }

  const recordName = (recordId: string) =>
    RECORDS.find((record) => record.id === recordId)?.activity ?? "";
  const exposedRecordIds = [...new Set(exposedAll.map((item) => item.recordId))];
  const exposedNames = [
    ...new Set(
      exposedRecordIds.flatMap((recordId) =>
        (ORIGIN_LINES[recordId] ?? [])
          .filter((line, index) => line.kind === "name" && !(masks[recordId] ?? NO_MASK).hidden.includes(index))
          .map((line) => (line.kind === "name" ? line.name : "")),
      ),
    ),
  ];
  const shortText = (text: string) => (text.length > 26 ? `${text.slice(0, 25)}…` : text);

  const checks: ShareCheck[] = [
    openAreas.length === 0
      ? {
          id: "areas",
          ok: true,
          title:
            shownAreas.length === 4
              ? "네 영역 모두 담임이 확인했어요"
              : `영역 ${shownAreas.length}개 모두 담임이 확인했어요`,
          sub: `AI 초안 문장 ${areaSentences.length}개 가운데 ${editedCount}개 수정`,
        }
      : {
          id: "areas",
          ok: false,
          title: `아직 확인하지 않은 영역이 ${openAreas.length}개 있어요`,
          sub: "확인하지 않으면 AI 초안 그대로 보내져요",
          change: {
            label: "확인 전",
            from: openAreas.map((area) => AREA_NAME[area]).join(" · "),
            to: "확인함",
          },
          fix: { label: "한 번에 확인하기", onClick: confirmAllAreas },
          link: {
            label: "미리보기에서 보기",
            onClick: () =>
              setFlash({ target: `area-${openAreas[0]}`, nonce: Date.now() }),
          },
        },
    noSource.length === 0
      ? {
          id: "sources",
          ok: true,
          title: "모든 문장에 출처가 붙어 있어요",
          sub: "학부모가 문장을 누르면 그 기록이 열려요",
        }
      : {
          id: "sources",
          ok: false,
          title: `출처가 없는 문장이 ${noSource.length}개 있어요`,
          sub: "출처가 없는 문장은 학부모 화면에서 빠져요",
          change: {
            label: "출처",
            from: noSource.length === 1 ? shortText(noSource[0].text) : `문장 ${noSource.length}개`,
            to: [...new Set(noSource.flatMap((sentence) => EVIDENCE[sentence.id] ?? []))]
              .map(recordName)
              .join(" · "),
          },
          fix: { label: "원래 출처 다시 붙이기", onClick: restoreSourcesHere },
        },
    exprLeft > 0
      ? {
          id: "expr",
          ok: false,
          title: "부족한 점처럼 읽힐 표현이 1건 남아 있어요",
          sub: `${EXPRESSION_CHECK.short} 대신 기록에 있는 장면으로 바꿔요`,
          change: {
            label: "문장",
            from: exprSentence?.text ?? "",
            to: EXPRESSION_CHECK.suggestion,
            strike: true,
          },
          fix: { label: "제안 문장으로 바꾸기", onClick: replaceExpressionHere },
        }
      : {
          id: "expr",
          ok: true,
          title: "부족한 점처럼 읽힐 표현이 남아 있지 않아요",
          sub: !exprSentence
            ? "표현 점검에 걸린 문장이 없어요"
            : expr.state === "replaced"
              ? `${EXPRESSION_CHECK.short} 1건을 장면 문장으로 바꿨어요`
              : expr.state === "edited"
                ? `${EXPRESSION_CHECK.short} 1건을 직접 고쳤어요`
                : `${EXPRESSION_CHECK.short} 1건을 리포트에서 뺐어요`,
        },
    ...(exposed
      ? [
          {
            id: "others",
            ok: false,
            title: "출처 기록에 다른 아이 이름이 남아 있어요",
            sub: `${exposedRecordIds.map(recordName).join(" · ")} 원문 · 학부모에게는 「친구」로 보여요`,
            change: {
              label: "이름",
              from: exposedNames.join(" · "),
              to: "친구",
            },
            fix: {
              label: "이름 모두 「친구」로 가리기",
              onClick: () => {
                maskNames(exposedRecordIds);
                setFlash({ target: "area-relation", nonce: Date.now() });
              },
            },
          },
        ]
      : otherInfoSources.length > 0
        ? [
            {
              id: "others",
              ok: true,
              title: "다른 아이 이름을 모두 가렸어요",
              sub: "학부모에게는 「친구」로 보여요",
            },
          ]
        : []),
    {
      id: "memo",
      ok: true,
      title: "관찰 메모 원문은 교사만 봐요",
      sub: "학부모에게는 고른 줄만 보여요",
    },
  ];
  /** 미리보기에 비출 지금 상태. 친구들이 남긴 말은 출처로 붙은 기록의 원문 줄(가린 줄 제외). */
  const friendRecordIds = [...new Set(otherInfoSources.map((item) => item.recordId))];
  const preview = {
    openAreas,
    exprText: exprSentence && expr.state !== "removed" ? exprSentence.text : null,
    friendWords: friendRecordIds.flatMap((recordId) => {
      const mask = masks[recordId] ?? NO_MASK;
      return (ORIGIN_LINES[recordId] ?? []).flatMap((line, index) =>
        line.kind === "name" && !mask.hidden.includes(index)
          ? [{ name: mask.names ? "친구" : line.name, text: line.text }]
          : [],
      );
    }),
  };
  const warnings = checks.filter((check) => !check.ok).length;

  const guardianCount = GUARDIANS.filter(
    (guardian) => guardianOn[guardian.id],
  ).length;
  const canShare = guardianCount > 0 && areaSentences.length > 0;

  function requestShare() {
    if (!canShare || sharedDone || sharing.isBusy()) return;
    if (warnings > 0) {
      setConfirmOpen(true);
      return;
    }
    shareReport();
  }

  function shareReport() {
    setConfirmOpen(false);
    if (!canShare || sharedDone || sharing.isBusy()) return;
    // 진행자 관찰 기록만 누른 순간에 남깁니다(학부모 화면은 이 값을 읽지 않음). 완료 화면은 잠깐 뒤에.
    const visibleIds = new Set(sentences.map((sentence) => sentence.id));
    saveS1TeacherLog({
      selectedRecords: selectedIds.length,
      aiPicksKept: picks.filter((id) => selectedIds.includes(id)).length,
      sentences: areaSentences.length,
      appliedSentences: appliedIds.filter((id) => visibleIds.has(id)).length,
      sourceOpened: openedIds.filter((id) => visibleIds.has(id)).length,
      sourceMatched: matchedIds.filter((id) => visibleIds.has(id)).length,
      editedSentences: sentences.filter(
        (sentence) =>
          sentence.section !== "summary" &&
          sentence.text !== ORIGINAL_TEXT[sentence.id],
      ).length,
      removedSources: Object.entries(removedSources)
        .filter(([id]) => visibleIds.has(id))
        .reduce((sum, [, list]) => sum + list.length, 0),
      hiddenRecords: Object.values(masks).reduce(
        (sum, mask) => sum + mask.hidden.length + (mask.names ? 1 : 0),
        0,
      ),
      sharedAt: new Date().toISOString(),
    });
    sharing.run("share", WAIT.send, () => setSharedDone(true));
  }

  const selection = selectionSummary(selectedIds);
  const who = `${STUDENT.name} 학생 · ${PERIOD.label}`;

  const head = (() => {
    if (generating) return null;
    if (step === 1) {
      return {
        title: `${who} 기록 고르기`,
        sub: "리포트에 담을 수업 활동 기록을 고르세요. AI가 영역을 미리 나눠 두었어요.",
        primary: {
          label: draftReady ? "초안 다시 만들기" : "리포트 초안 만들기",
          onClick: createDraft,
          disabled: selectedIds.length === 0,
        },
        note:
          selectedIds.length === 0
            ? "기록을 한 건 이상 골라 주세요. 「추천대로 담기」로 한 번에 담을 수 있어요."
            : `선택 ${selection.total}건 · ${selection.missing.length === 0 ? "영역 4개 모두 포함" : `영역 ${selection.areaCount}개 포함`} · 관찰 메모는 원문이 아니라 고른 줄만 학부모에게 보여요`,
      };
    }
    if (step === 2) {
      return {
        title: `${who} 리포트 초안`,
        sub: `고른 기록 ${selectedIds.length}건으로 AI가 만든 초안이에요. 영역마다 한 줄과 문장을 확인하고, 문장의 출처를 함께 봐요.`,
        primary: { label: "출처 확인·수정으로", onClick: () => setStep(3) },
        back: () => setStep(1),
      };
    }
    if (step === 3) {
      return {
        title: `${STUDENT.name} 학생 · 출처 확인·수정`,
        sub: "출처 기록에 다른 아이 이름이나 민감한 내용이 있으면 가리고, 같은 모습이 보인 기록은 출처로 더해요.",
        primary: {
          label: "학부모 눈으로 확인하기",
          onClick: () => setStep(4),
        },
        nudge,
        back: () => setStep(2),
      };
    }
    if (sharedDone) return null;
    return {
      title: "학부모 눈으로 확인하고 공유",
      sub: "오른쪽이 학부모가 받을 화면이에요. 보내기 전에 아래 항목을 살펴보세요.",
      primary: {
        label: (
          <PendingLabel
            pending={sharing.pending === "share"}
            label="학부모에게 공유하기"
            pendingLabel="공유하는 중…"
          />
        ),
        onClick: requestShare,
        disabled: !canShare,
      },
      back: () => setStep(3),
      note:
        guardianCount === 0
          ? "받는 사람을 한 명 이상 골라 주세요."
          : areaSentences.length === 0
            ? "학부모에게 보일 문장이 없어요."
            : undefined,
    };
  })();

  const nudgeClass = head && "nudge" in head && head.nudge ? "nudge" : "";

  const footer = head ? (
    <ChromeFooter
      note={
        "back" in head && head.back ? (
          <span className="flex items-center gap-4">
            <ChromeSecondary onClick={head.back}>이전</ChromeSecondary>
            {"note" in head && head.note ? <span>{head.note}</span> : null}
          </span>
        ) : "note" in head ? (
          head.note
        ) : undefined
      }
    >
      <span className={`rounded-full ${nudgeClass}`}>
        <ChromePrimary
          onClick={head.primary.onClick}
          disabled={"disabled" in head.primary ? head.primary.disabled : false}
        >
          {head.primary.label}
        </ChromePrimary>
      </span>
    </ChromeFooter>
  ) : null;

  return (
    <TeacherChrome
      step={step}
      draftReady={draftReady}
      onStep={setStep}
      steps={STEPS}
      context={`${STUDENT.name} · ${PERIOD.label} 리포트`}
      footer={footer}
    >
      {head ? (
        <StepHead
          title={head.title}
          sub={head.sub}
          action={
            <Button
              onClick={head.primary.onClick}
              disabled={"disabled" in head.primary ? head.primary.disabled : false}
              className={nudgeClass}
            >
              {head.primary.label}
            </Button>
          }
        />
      ) : null}
      <StepFade
        stepKey={generating ? "gen" : sharedDone ? "done" : String(step)}
        className="leading-[1.55]"
      >
        {generating ? (
          <AiWorking
            title="AI가 리포트 초안을 만들고 있어요"
            sub={`선택한 기록 ${selectedIds.length}건으로 문장을 정리하는 중이에요.`}
          />
        ) : step === 1 ? (
          <RecordSelectStep
            selectedIds={selectedIds}
            picks={picks}
            onToggle={toggleRecord}
            onRecommend={() => {
              // 추천 = 예전 처음 선택값 + 지금 핵심 기록 카드가 가리키는 기록
              setSelectedIds([...RECOMMENDED_IDS, ...picks].reduce(addId, [] as string[]));
            }}
            onSwap={(from, to) => {
              setPicks((current) =>
                current.map((id) => (id === from ? to : id)),
              );
              setSelectedIds((current) => addId(current, to));
            }}
          />
        ) : step === 2 ? (
          <DraftStep
            sentences={sentences}
            selectedIds={selectedIds}
            appliedIds={appliedIds}
            sourcesOf={sourcesOf}
            onApply={apply}
            onEdit={openSource}
            summary={summary}
            onSummary={setSummary}
            teacherNote={teacherNote}
            onTeacherNote={setTeacherNote}
            expr={expr}
            onExprReplace={replaceExpression}
            onExprEdit={(value) => {
              setSentenceText((current) => ({
                ...current,
                [EXPRESSION_CHECK.sentenceId]: value,
              }));
              setExpr({ state: "edited" });
            }}
            onExprRemove={() => setExpr({ state: "removed" })}
            onExprRestore={() => setExpr({ state: "pending" })}
          />
        ) : step === 3 ? (
          <EvidenceStep
            sentences={sentences}
            selectedIds={selectedIds}
            originalText={ORIGINAL_TEXT}
            appliedIds={appliedIds}
            sourcesOf={sourcesOf}
            addedSources={addedSources}
            focusId={focusId}
            masks={masks}
            exprLeft={exprLeft}
            onFocus={(id) => {
              recordSourceClick(id);
              setOpenedIds((current) => addId(current, id));
              setFocusId(id);
            }}
            onApply={apply}
            onText={(id, value) =>
              setSentenceText((current) => {
                const next = { ...current };
                if (value === ORIGINAL_TEXT[id]) delete next[id];
                else next[id] = value;
                return next;
              })
            }
            onRemoveSource={(id, recordId) =>
              setRemovedSources((current) => ({
                ...current,
                [id]: addId(current[id] ?? [], recordId),
              }))
            }
            onRestoreSources={(id) =>
              setRemovedSources((current) => {
                const next = { ...current };
                delete next[id];
                return next;
              })
            }
            onAddSource={(id, recordId) => {
              setAddedSources((current) => ({
                ...current,
                [id]: addId(current[id] ?? [], recordId),
              }));
              setRemovedSources((current) => ({
                ...current,
                [id]: (current[id] ?? []).filter((item) => item !== recordId),
              }));
            }}
            onMaskNames={(recordId) => maskNames([recordId])}
            onToggleLine={(recordId, index) =>
              setMasks((current) => {
                const mask = current[recordId] ?? NO_MASK;
                const hidden = mask.hidden.includes(index)
                  ? mask.hidden.filter((item) => item !== index)
                  : [...mask.hidden, index];
                return { ...current, [recordId]: { ...mask, hidden } };
              })
            }
            onSave={saveSentence}
          />
        ) : sharedDone ? (
          <section className="space-y-4 rounded-card border border-line bg-card p-6 md:p-8">
            <h1 className="text-2xl font-extrabold text-ink">공유했어요</h1>
            <p className="text-base text-muted">
              {STUDENT.name} 학생의 {PERIOD.label} 리포트를 보호자{" "}
              {guardianCount}명에게 보냈어요.
            </p>
            <TaskEnd current="/new/teacher" />
          </section>
        ) : (
          <ShareStep
            checks={checks}
            scope={scope}
            previewScope={scope === SCOPE_V4 ? PREVIEW_SCOPE_DEFAULT : scope}
            onScope={setScope}
            teacherNote={teacherNote}
            guardianOn={guardianOn}
            onGuardian={(id, on) =>
              setGuardianOn((current) => ({ ...current, [id]: on }))
            }
            flash={flash}
            preview={preview}
          />
        )}
      </StepFade>

      {undo ? (
        <UndoToast
          key={undo.nonce}
          message={undo.message}
          onUndo={() => {
            undo.run();
            setUndo(null);
          }}
        />
      ) : null}

      {confirmOpen ? (
        <ShareConfirm
          count={warnings}
          onCancel={() => setConfirmOpen(false)}
          onConfirm={shareReport}
        />
      ) : null}
    </TeacherChrome>
  );
}

/** 경고가 남아 있을 때 공유 전에 한 번 묻습니다. */
function ShareConfirm({
  count,
  onCancel,
  onConfirm,
}: {
  count: number;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const cancelRef = useRef(onCancel);
  cancelRef.current = onCancel;

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") cancelRef.current();
    }
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  return (
    <div className="fixed inset-0 z-50 grid place-items-center px-4">
      <button
        type="button"
        aria-label="닫기"
        tabIndex={-1}
        onClick={onCancel}
        className="absolute inset-0 bg-ink/30"
      />
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="share-confirm-title"
        className="step-in relative w-full max-w-[400px] rounded-summary bg-card px-6 py-6 shadow-float"
      >
        <span className="grid size-9 place-items-center rounded-full bg-butter text-lg font-extrabold text-ink">
          !
        </span>
        <h2
          id="share-confirm-title"
          className="mt-3 text-[19px] leading-snug font-extrabold text-ink"
        >
          경고 {count}개가 남아 있어요. 그대로 보낼까요?
        </h2>
        <p className="mt-1.5 text-[14.3px] text-muted">
          보내기 전 살펴보기의 노란 표시 항목이에요.
        </p>
        <div className="mt-5 flex flex-wrap justify-end gap-2">
          <Button variant="secondary" onClick={onCancel}>
            돌아가서 보기
          </Button>
          <Button autoFocus onClick={onConfirm}>
            그대로 보내기
          </Button>
        </div>
      </div>
    </div>
  );
}
