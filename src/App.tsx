import { useEffect, useMemo, useState } from 'react';
import { Flower2, Home, Image, User } from 'lucide-react';
import type {
  AppStage,
  ChatTurn,
  CollageMotif,
  DiaryEntry,
  GardenState,
  SanctuaryTab,
} from './types';
import { getTodayKey, syncCareLetters } from './lib/careLetter';
import { createEmptyGardenState } from './lib/seedData';
import { ambientEngine } from './lib/ambientAudio';
import { BubbleCover } from './components/BubbleCover';
import { RiverTransition } from './components/RiverTransition';
import { SnowyGreenhouse } from './components/SnowyGreenhouse';
import { MoodGardenView } from './components/MoodGardenView';
import { CollageGrid9 } from './components/CollageGrid9';
import { DiaryEnvelopeModal } from './components/DiaryEnvelopeModal';
import { AccountModal } from './components/AccountModal';

const STORAGE_KEY = 'qiyi_garden_state_v4';

function loadSavedState(): GardenState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as GardenState;
    if (!parsed?.email || !Array.isArray(parsed?.diaries) || !parsed?.collageTiles) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

const NAV_ITEMS: Array<{ id: SanctuaryTab; label: string; icon: typeof Home }> = [
  { id: 'gallery', label: '回忆画廊', icon: Image },
  { id: 'cabin', label: '暖绿雪屋', icon: Home },
  { id: 'garden', label: '心情花园', icon: Flower2 },
];

const FLOATING_MOTES = [
  { left: '8%', top: '22%', size: 8, dur: '9s', dl: '0s' },
  { left: '86%', top: '18%', size: 10, dur: '11s', dl: '1.4s' },
  { left: '16%', top: '76%', size: 7, dur: '10s', dl: '2.1s' },
  { left: '78%', top: '68%', size: 9, dur: '12s', dl: '0.8s' },
  { left: '52%', top: '14%', size: 6, dur: '8.5s', dl: '1.9s' },
];

export default function App() {
  const todayKey = useMemo(() => getTodayKey(), []);
  const [stage, setStage] = useState<AppStage>('cover');
  const [activeTab, setActiveTab] = useState<SanctuaryTab>('garden');
  const [garden, setGarden] = useState<GardenState>(() => {
    return loadSavedState() || createEmptyGardenState('my-garden@qiyi.app');
  });
  const [openDiary, setOpenDiary] = useState<DiaryEntry | null>(null);
  const [accountOpen, setAccountOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(garden));
    } catch {
      // Ignore quota exceeded gracefully
    }
  }, [garden]);

  useEffect(() => {
    return () => ambientEngine.stop();
  }, []);

  const todayDiary = useMemo(
    () => garden.diaries.find((d) => d.dateKey === todayKey),
    [garden.diaries, todayKey],
  );

  function handleToggleAmbient() {
    setGarden((prev) => {
      const nextMuted = !prev.ambientMuted;
      if (nextMuted) {
        ambientEngine.stop();
      } else {
        ambientEngine.start();
      }
      return { ...prev, ambientMuted: nextMuted };
    });
  }

  function handleEnterGarden(email: string) {
    setGarden((prev) => ({
      ...prev,
      email,
      isSampleMode: false,
    }));
    setActiveTab('garden');
    setStage('sanctuary');
  }

  function handleAddTurns(userTurn: ChatTurn, xiaoqiTurn: ChatTurn) {
    setGarden((prev) => ({
      ...prev,
      chatTurns: [...prev.chatTurns, userTurn, xiaoqiTurn],
    }));
  }

  function handleSaveDiary(entry: DiaryEntry) {
    setGarden((prev) => {
      const filtered = prev.diaries.filter((d) => d.dateKey !== entry.dateKey);
      const nextDiaries = [...filtered, entry].sort((a, b) => a.dateKey.localeCompare(b.dateKey));
      const nextLetters = syncCareLetters(nextDiaries, prev.careLetters);
      return {
        ...prev,
        diaries: nextDiaries,
        careLetters: nextLetters,
      };
    });
  }

  function handleSelectDay(dateKey: string) {
    const hit = garden.diaries.find((d) => d.dateKey === dateKey);
    if (hit) setOpenDiary(hit);
  }

  function handleMarkLetterRead(letterId: string) {
    setGarden((prev) => ({
      ...prev,
      careLetters: prev.careLetters.map((l) =>
        l.id === letterId ? { ...l, isRead: true } : l,
      ),
    }));
  }

  function handleSaveSlot(
    motif: CollageMotif,
    slotIndex: number,
    note: string,
    photoDataUrl: string | null,
    stampMotif?: CollageMotif,
  ) {
    setGarden((prev) => {
      const current = prev.collageTiles[motif];
      const existingSlots =
        current?.slots && current.slots.length === 6
          ? [...current.slots]
          : Array.from({ length: 6 }, (_, i) => ({
              slotIndex: i,
              note: '',
              photoDataUrl: null,
            }));
      existingSlots[slotIndex] = {
        slotIndex,
        note,
        photoDataUrl,
        stampMotif,
        updatedAt: new Date().toISOString(),
      };
      return {
        ...prev,
        collageTiles: {
          ...prev.collageTiles,
          [motif]: {
            ...current,
            slots: existingSlots,
            updatedAt: new Date().toISOString(),
          },
        },
      };
    });
  }

  function handleSaveAccentMotifs(motif: CollageMotif, accentMotifs: CollageMotif[]) {
    setGarden((prev) => ({
      ...prev,
      collageTiles: {
        ...prev.collageTiles,
        [motif]: {
          ...prev.collageTiles[motif],
          accentMotifs,
          updatedAt: new Date().toISOString(),
        },
      },
    }));
  }

  function handleExportJson() {
    const payload = JSON.stringify(garden, null, 2);
    const blob = new Blob([payload], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `栖忆花园备份-${todayKey}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  function handleDeleteAllData() {
    ambientEngine.stop();
    localStorage.removeItem(STORAGE_KEY);
    setGarden(createEmptyGardenState('my-garden@qiyi.app'));
    setStage('cover');
  }

  if (stage === 'cover') {
    return (
      <BubbleCover
        onEnter={() => setStage('river')}
        ambientMuted={garden.ambientMuted}
        onToggleAmbient={handleToggleAmbient}
      />
    );
  }

  if (stage === 'river') {
    return (
      <RiverTransition
        onBack={() => setStage('cover')}
        onEnterGarden={handleEnterGarden}
      />
    );
  }

  return (
    <div className="sanctuary-backdrop relative min-h-screen overflow-x-clip pb-24 text-[#3C3732] md:pb-16">
      {/* Ethereal drifting luminous motes across the canvas */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0">
        {FLOATING_MOTES.map((m, i) => (
          <span
            key={i}
            className="ethereal-mote absolute rounded-full bg-white/75 blur-[1.5px]"
            style={{
              left: m.left,
              top: m.top,
              width: m.size,
              height: m.size,
              animationDuration: m.dur,
              animationDelay: m.dl,
            }}
          />
        ))}
      </div>

      {/* Luminous translucent ivory header */}
      <header className="sticky top-0 z-40 border-b border-white/65 bg-[#FAF6EE]/80 backdrop-blur-lg">
        <div className="mx-auto flex h-[68px] max-w-6xl items-center justify-between gap-4 px-4 md:gap-8 md:px-8">
          <button
            type="button"
            onClick={() => setStage('cover')}
            className="bubble-logo-nav text-xl whitespace-nowrap shrink-0 md:text-2xl"
          >
            QIYI MEMORIES
          </button>

          <nav
            aria-label="主导航"
            className="hidden items-center gap-1 rounded-full border border-white/80 bg-[#FFFDF9]/85 p-1 shadow-[0_4px_16px_rgba(114,96,78,0.06)] md:flex"
          >
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-full px-4 text-xs font-medium transition whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#8DA47E] text-[#FFFDF9] shadow-sm'
                      : 'text-[#5E544B] hover:bg-[#F5EFE3]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setAccountOpen(true)}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-[#E6C2CE] bg-[#FCEEF2]/90 px-4 text-xs font-medium text-[#704A59] shadow-sm transition hover:bg-[#F7E0E7] whitespace-nowrap shrink-0"
            >
              <User className="h-3.5 w-3.5" />
              <span>我的档案</span>
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-6xl px-4 pt-6 md:px-8 md:pt-8">
        {activeTab === 'cabin' && (
          <SnowyGreenhouse
            dateKey={todayKey}
            turns={garden.chatTurns}
            careLetters={garden.careLetters}
            todayDiary={todayDiary}
            readOnlySample={false}
            ambientMuted={garden.ambientMuted}
            onToggleAmbient={handleToggleAmbient}
            onAddTurns={handleAddTurns}
            onSealedDiary={handleSaveDiary}
            onOpenDiary={(entry) => setOpenDiary(entry)}
            onMarkLetterRead={handleMarkLetterRead}
          />
        )}

        {activeTab === 'garden' && (
          <MoodGardenView
            diaries={garden.diaries}
            todayKey={todayKey}
            onSelectDay={handleSelectDay}
            onSaveQuickDiary={handleSaveDiary}
          />
        )}

        {activeTab === 'gallery' && (
          <CollageGrid9
            tiles={garden.collageTiles}
            diaries={garden.diaries}
            onSaveSlot={handleSaveSlot}
            onSaveAccentMotifs={handleSaveAccentMotifs}
            onOpenDiary={(entry) => setOpenDiary(entry)}
            onExportBackup={handleExportJson}
          />
        )}
      </main>

      <footer className="relative z-10 mx-auto mt-10 hidden max-w-6xl items-center justify-between border-t border-[#E6DDD0]/75 px-8 pt-5 text-xs text-[#8A7F74] md:flex">
        <span>栖忆 · house of dreamers · 每一片树叶都由你亲手种下。</span>
        <span>私密空间 · 不作医疗诊断 · 危机援助热线 12356</span>
      </footer>

      <nav
        aria-label="移动端导航"
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-3 border-t border-[#E6DDD0] bg-[#FAF6EE]/92 px-2 py-1.5 backdrop-blur-md md:hidden"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`flex min-h-[46px] flex-col items-center justify-center gap-1 rounded-xl text-[11px] transition ${
                active ? 'font-semibold text-[#5B7352]' : 'text-[#7C7268]'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span className="whitespace-nowrap">{item.label}</span>
            </button>
          );
        })}
      </nav>

      <DiaryEnvelopeModal entry={openDiary} onClose={() => setOpenDiary(null)} />

      <AccountModal
        open={accountOpen}
        state={garden}
        onClose={() => setAccountOpen(false)}
        onToggleAmbient={handleToggleAmbient}
        onToggleAutoSeal={() =>
          setGarden((prev) => ({ ...prev, autoSealEnabled: !prev.autoSealEnabled }))
        }
        onExportJson={handleExportJson}
        onSwitchAccount={() => setStage('river')}
        onDeleteAllData={handleDeleteAllData}
      />
    </div>
  );
}
