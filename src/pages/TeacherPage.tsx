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
import { composeSharedReport } from "../lib/report.ts";
import { recordSourceClick } from "../lib/sourceLog.ts";
import { saveSharedReport } from "../lib/storage.ts";
import TaskEnd from "../lib/TaskEnd.tsx";
import { useStepHistory } from "../lib/useStepHistory.ts";
import DraftStep from "../teacher/DraftStep.tsx";
import EvidenceStep from "../teacher/EvidenceStep.tsx";
import { StepHead } from "../teacher/parts.tsx";
import RecordSelectStep, {
  selectionSummary,
} from "../teacher/RecordSelectStep.tsx";
import ShareStep from "../teacher/ShareStep.tsx";
import TeacherChrome, {
  ChromeFooter,
  ChromePrimary,
  ChromeSecondary,
  type TeacherStep,
} from "../teacher/TeacherChrome.tsx";
import { Button } from "../ui/index.ts";
import {
  AiWorking,
  PendingLabel,
  StepFade,
  usePending,
  WAIT,
} from "../ui/Loading.tsx";

/**
 * 새로고침해도 작업이 남도록 교사 화면 상태를 저장합니다. 실험 초기화(localStorage.clear)로 함께 지워집니다.
 * v3: v0.3 화면(문장 적용·출처 빼기)으로 바뀌어 키를 새로 씁니다. 예전 저장값은 읽지 않습니다.
 */
const DRAFT_KEY = "sel-s1-teacher-draft-v3";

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
  /** [적용]하거나 「문장과 맞음」으로 정한 문장 */
  appliedIds: string[];
  sentenceText: Record<string, string>;
  /** 문장 id → 뺀 출처 기록 id */
  removedSources: Record<string, string[]>;
  focusId: string | null;
  /** 로그용: [수정 ›]으로 출처를 연 문장, 「문장과 맞음」을 누른 문장 */
  openedIds: string[];
  matchedIds: string[];
  sharedOn: Record<string, boolean>;
  guardianOn: Record<string, boolean>;
};

const RECORD_IDS = new Set(RECORDS.map((record) => record.id));
const SENTENCE_IDS = new Set(DRAFT.map((sentence) => sentence.id));
const ORIGINAL_TEXT = Object.fromEntries(
  DRAFT.map((sentence) => [sentence.id, sentence.text]),
);

function initialState(): Saved {
  return {
    step: 1,
    draftReady: false,
    sharedDone: false,
    selectedIds: [...RECOMMENDED_IDS],
    appliedIds: [],
    sentenceText: {},
    removedSources: {},
    focusId: null,
    openedIds: [],
    matchedIds: [],
    sharedOn: Object.fromEntries(
      RECORDS.map((record) => [record.id, record.shareDefault]),
    ),
    guardianOn: Object.fromEntries(
      GUARDIANS.map((guardian) => [guardian.id, guardian.checked]),
    ),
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
    return {
      step,
      draftReady,
      sharedDone: data.sharedDone === true && step === 4,
      selectedIds: ids(data.selectedIds, RECORD_IDS, base.selectedIds),
      appliedIds: ids(data.appliedIds, SENTENCE_IDS, []),
      sentenceText: textMap(data.sentenceText),
      removedSources: sourceMap(data.removedSources),
      focusId:
        typeof data.focusId === "string" && SENTENCE_IDS.has(data.focusId)
          ? data.focusId
          : null,
      openedIds: ids(data.openedIds, SENTENCE_IDS, []),
      matchedIds: ids(data.matchedIds, SENTENCE_IDS, []),
      sharedOn: boolMap(data.sharedOn, base.sharedOn),
      guardianOn: boolMap(data.guardianOn, base.guardianOn),
    };
  } catch {
    return base;
  }
}

function addId(list: string[], id: string) {
  return list.includes(id) ? list : [...list, id];
}

export default function TeacherPage() {
  const [saved] = useState(loadSaved);
  const [step, setStepRaw] = useState<TeacherStep>(saved.step);
  const [draftReady, setDraftReady] = useState(saved.draftReady);
  const [generating, setGenerating] = useState(false);
  const [sharedDone, setSharedDone] = useState(saved.sharedDone);
  const [selectedIds, setSelectedIds] = useState(saved.selectedIds);
  const [appliedIds, setAppliedIds] = useState(saved.appliedIds);
  const [sentenceText, setSentenceText] = useState(saved.sentenceText);
  const [removedSources, setRemovedSources] = useState(saved.removedSources);
  const [focusId, setFocusId] = useState(saved.focusId);
  const [openedIds, setOpenedIds] = useState(saved.openedIds);
  const [matchedIds, setMatchedIds] = useState(saved.matchedIds);
  const [sharedOn, setSharedOn] = useState(saved.sharedOn);
  const [guardianOn, setGuardianOn] = useState(saved.guardianOn);
  const timerRef = useRef<number | null>(null);
  const sharing = usePending<"share">();

  useEffect(() => {
    const snapshot: Saved = {
      step,
      draftReady,
      sharedDone,
      selectedIds,
      appliedIds,
      sentenceText,
      removedSources,
      focusId,
      openedIds,
      matchedIds,
      sharedOn,
      guardianOn,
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
    appliedIds,
    sentenceText,
    removedSources,
    focusId,
    openedIds,
    matchedIds,
    sharedOn,
    guardianOn,
  ]);

  useEffect(
    () => () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    },
    [],
  );

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [step, sharedDone]);

  // 브라우저 뒤로가기·앞으로가기를 단계 이동으로 받습니다. 공유를 마친 화면은 'done'.
  useStepHistory(sharedDone ? "done" : String(step), (view) => {
    if (view === "done") return;
    const next = Number(view);
    if (next === 4) setSharedDone(false);
    if (next === 1 || (draftReady && [2, 3, 4].includes(next)))
      setStep(next as TeacherStep);
  });

  /** 고른 기록으로 보이는 초안 문장(고친 글 반영). */
  const sentences = useMemo(
    () =>
      visibleSentences(selectedIds).map((sentence) => ({
        ...sentence,
        text: sentenceText[sentence.id] ?? sentence.text,
      })),
    [selectedIds, sentenceText],
  );
  const areaSentences = sentences.filter((sentence) =>
    sentence.section.startsWith("area-"),
  );

  function setStep(next: TeacherStep) {
    if (generating || sharing.isBusy()) return;
    // 공유한 뒤 다른 단계로 가서 고치면, 다시 공유하도록 완료 상태를 풉니다.
    if (next !== 4) setSharedDone(false);
    if (
      next === 3 &&
      !areaSentences.some((sentence) => sentence.id === focusId)
    ) {
      // 메뉴로 바로 들어오면 아직 적용하지 않은 첫 문장을 엽니다.
      const first =
        areaSentences.find((sentence) => !appliedIds.includes(sentence.id)) ??
        areaSentences[0];
      setFocusId(first?.id ?? null);
    }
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
    setStepRaw(3);
  }

  function applyAllAndShare() {
    setAppliedIds((current) =>
      sentences.reduce((list, sentence) => addId(list, sentence.id), current),
    );
    setStep(4);
  }

  const sharedIds = RECORDS.filter((record) => sharedOn[record.id]).map(
    (record) => record.id,
  );
  const preview = useMemo(
    () =>
      composeSharedReport({
        selectedIds,
        sharedIds,
        sentenceText,
        removedSources,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [selectedIds, sharedIds.join("|"), sentenceText, removedSources],
  );
  const guardianCount = GUARDIANS.filter(
    (guardian) => guardianOn[guardian.id],
  ).length;
  const canShare = guardianCount > 0 && preview.sentences.length > 0;

  function shareReport() {
    if (!canShare || sharedDone || sharing.isBusy()) return;
    // 로그·저장은 누른 순간에 남기고, 완료 화면은 잠깐 뒤에 보여 줍니다.
    saveSharedReport(preview);
    const visibleIds = new Set(sentences.map((sentence) => sentence.id));
    saveS1TeacherLog({
      selectedRecords: selectedIds.length,
      aiPicksKept: AI_PICKS.filter((id) => selectedIds.includes(id)).length,
      sentences: sentences.length,
      appliedSentences: appliedIds.filter((id) => visibleIds.has(id)).length,
      sourceOpened: openedIds.filter((id) => visibleIds.has(id)).length,
      sourceMatched: matchedIds.filter((id) => visibleIds.has(id)).length,
      editedSentences: sentences.filter(
        (sentence) => sentence.text !== ORIGINAL_TEXT[sentence.id],
      ).length,
      removedSources: Object.entries(removedSources)
        .filter(([id]) => visibleIds.has(id))
        .reduce((sum, [, list]) => sum + list.length, 0),
      hiddenRecords: selectedIds.filter((id) => !sharedOn[id]).length,
      sharedAt: new Date().toISOString(),
    });
    sharing.run("share", WAIT.send, () => setSharedDone(true));
  }

  const summary = selectionSummary(selectedIds);
  const who = `${STUDENT.name} 학생 · ${PERIOD.label}`;

  const head = (() => {
    if (generating) return null;
    if (step === 1) {
      const label = draftReady ? "초안 다시 만들기" : "리포트 초안 만들기";
      return {
        title: `${who} 기록 고르기`,
        sub: "리포트에 담을 수업 활동 기록을 고르세요. AI가 영역을 미리 나눠 두었어요.",
        primary: {
          label,
          onClick: createDraft,
          disabled: selectedIds.length === 0,
        },
        note:
          selectedIds.length === 0
            ? "기록을 한 건 이상 골라 주세요."
            : `선택 ${summary.total}건 · ${summary.missing.length === 0 ? "영역 4개 모두 포함" : `영역 ${summary.areaCount}개 포함`}`,
      };
    }
    if (step === 2) {
      return {
        title: `${who} 리포트 초안`,
        sub: "AI가 만든 초안이에요. 문장마다 [적용]하거나 [수정]을 눌러 출처를 확인해요.",
        primary: {
          label: "모두 확인하고 공유 준비",
          onClick: applyAllAndShare,
        },
        back: () => setStep(1),
      };
    }
    if (step === 3) {
      return {
        title: `${who} 출처 확인·수정`,
        sub: "[수정]을 누른 문장이 열려 있어요. 오른쪽 출처와 맞는지 보고 정하세요.",
        primary: { label: "공유 준비", onClick: () => setStep(4) },
        back: () => setStep(2),
      };
    }
    if (sharedDone) return null;
    return {
      title: "학부모에게 공유",
      sub: "학부모 화면에 함께 보일 활동 기록을 확인하세요.",
      primary: {
        label: (
          <PendingLabel
            pending={sharing.pending === "share"}
            label="학부모에게 공유하기"
            pendingLabel="공유하는 중…"
          />
        ),
        onClick: shareReport,
        disabled: !canShare,
      },
      back: () => setStep(3),
      note:
        guardianCount === 0
          ? "받는 사람을 한 명 이상 골라 주세요."
          : preview.sentences.length === 0
            ? "학부모에게 보일 문장이 없어요."
            : undefined,
    };
  })();

  const footer = head ? (
    <ChromeFooter
      note={
        head.back ? (
          <span className="flex items-center gap-4">
            <ChromeSecondary onClick={head.back}>이전</ChromeSecondary>
            {head.note ? <span>{head.note}</span> : null}
          </span>
        ) : (
          head.note
        )
      }
    >
      <ChromePrimary
        onClick={head.primary.onClick}
        disabled={head.primary.disabled}
      >
        {head.primary.label}
      </ChromePrimary>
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
              disabled={head.primary.disabled}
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
            onToggle={toggleRecord}
            onRecommend={() => setSelectedIds([...RECOMMENDED_IDS])}
          />
        ) : step === 2 ? (
          <DraftStep
            sentences={sentences}
            appliedIds={appliedIds}
            onApply={apply}
            onEdit={openSource}
          />
        ) : step === 3 ? (
          <EvidenceStep
            sentences={sentences}
            originalText={ORIGINAL_TEXT}
            appliedIds={appliedIds}
            removedSources={removedSources}
            focusId={focusId}
            onFocus={(id) => {
              recordSourceClick(id);
              setOpenedIds((current) => addId(current, id));
              setFocusId(id);
            }}
            onApply={apply}
            onMatch={(id) => {
              apply(id);
              setMatchedIds((current) => addId(current, id));
              setStep(2);
            }}
            onText={(id, text) =>
              setSentenceText((current) => {
                const next = { ...current };
                if (text === ORIGINAL_TEXT[id]) delete next[id];
                else next[id] = text;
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
            selectedIds={selectedIds}
            sharedOn={sharedOn}
            guardianOn={guardianOn}
            preview={preview}
            onShared={(id, on) =>
              setSharedOn((current) => ({ ...current, [id]: on }))
            }
            onGuardian={(id, on) =>
              setGuardianOn((current) => ({ ...current, [id]: on }))
            }
          />
        )}
      </StepFade>
    </TeacherChrome>
  );
}
