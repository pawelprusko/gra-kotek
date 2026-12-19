import { useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  Bot,
  Cat,
  Cookie,
  Crown,
  Dices,
  Ear,
  Eye,
  Feather,
  Hand,
  Heart,
  MessageCircle,
  Moon,
  PawPrint,
  Repeat,
  Search,
  Smile,
  Sparkles,
  Sun,
  Users,
  Wind,
} from 'lucide-react';
import { CatAvatar } from './CatAvatar';
import {
  ACCENT_PALETTES,
  JACKPOT_BONUS,
  type ChallengeCard,
  type ComboType,
  type Player,
  type SurpriseStory,
} from '../game/types';
import { playClick, playPawTick } from '../game/audioEngine';

function renderChallengeIcon(icon: string, className: string) {
  switch (icon) {
    case 'hand': return <Hand className={className} />;
    case 'eye': return <Eye className={className} />;
    case 'cat': return <Cat className={className} />;
    case 'ear': return <Ear className={className} />;
    case 'smile': return <Smile className={className} />;
    case 'dices': return <Dices className={className} />;
    case 'arrow-down': return <ArrowDown className={className} />;
    case 'message': return <MessageCircle className={className} />;
    case 'bot': return <Bot className={className} />;
    case 'heart': return <Heart className={className} />;
    case 'search': return <Search className={className} />;
    case 'wind': return <Wind className={className} />;
    case 'repeat': return <Repeat className={className} />;
    case 'moon': return <Moon className={className} />;
    case 'cookie': return <Cookie className={className} />;
    case 'feather': return <Feather className={className} />;
    case 'sun': return <Sun className={className} />;
    case 'crown': return <Crown className={className} />;
    case 'users': return <Users className={className} />;
    default: return <Sparkles className={className} />;
  }
}

/* 1. 2 PARY Reroll Modal */
interface TwoPairsModalProps {
  player: Player;
  onResolve: (resultCombo: Exclude<ComboType, 'none'>) => void;
  onCancel: () => void;
}

export function TwoPairsModal({ player, onResolve, onCancel }: TwoPairsModalProps) {
  const [attemptsDone, setAttemptsDone] = useState<number>(0);
  const [popPaw, setPopPaw] = useState<number>(0);
  const pal = ACCENT_PALETTES[player.color];

  const handleTogglePaw = (idx: number) => {
    const next = idx === attemptsDone ? Math.max(0, idx - 1) : idx;
    setAttemptsDone(next);
    if (next > attemptsDone) {
      playPawTick(next);
      setPopPaw(next);
    } else {
      playClick();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-[#263038]/40 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="two-pairs-title"
    >
      <div
        className="w-full max-w-md bg-white rounded-3xl border-2 border-[#EFC968] p-4 sm:p-5 shadow-[0_20px_44px_-14px_rgba(128,85,6,0.28)] flex flex-col gap-3 animate-modal-spring"
      >
        <div className="text-center">
          <p className="text-sm font-extrabold text-[#805506] flex items-center justify-center gap-1 mb-0.5">
            <Sparkles className="w-4 h-4 text-[#C98A18]" />
            <span>4 rzuty</span>
          </p>
          <h2
            id="two-pairs-title"
            className="font-display font-extrabold text-3xl text-[#263038] leading-none"
          >
            2 PARY
          </h2>
          <p className="text-[19px] sm:text-[20px] font-bold text-[#263038] leading-[1.4] mt-2">
            Zostaw jedną parę. Drugą rzucaj 4 razy.
          </p>
        </div>

        {/* 4 Clickable Paw Attempt Counters */}
        <div className="bg-[#FFF8E6] border border-[#EFC968] rounded-2xl p-3 flex flex-col items-center gap-2">
          <p className="text-base font-extrabold text-[#805506] tabular-nums">
            Rzuty: {attemptsDone} z 4
          </p>
          <div className="grid grid-cols-4 gap-2.5 w-full max-w-[280px]">
            {[1, 2, 3, 4].map((num) => {
              const checked = num <= attemptsDone;
              return (
                <button
                  key={num}
                  type="button"
                  onClick={() => handleTogglePaw(num)}
                  aria-label={`Rzut ${num}`}
                  aria-pressed={checked}
                  className={`relative aspect-square rounded-2xl border-2 flex flex-col items-center justify-center gap-0.5 transition-all active:scale-90 cursor-pointer ${
                    checked
                      ? 'bg-[#FFE082] border-[#C98A18] text-[#5C3D04]'
                      : 'bg-white border-[#EFC968] text-[#B59A55]'
                  } ${checked && popPaw === num ? 'animate-score-bump' : ''}`}
                >
                  <PawPrint className="w-6 h-6" />
                  <span className="text-sm font-extrabold tabular-nums leading-none">
                    {num}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Outcome buttons */}
        <div className="flex flex-col gap-2">
          <button
            type="button"
            onClick={() => onResolve('pair')}
            style={{ backgroundColor: pal.soft, borderColor: pal.border, color: pal.text }}
            className="w-full h-12 rounded-2xl border-2 font-display font-extrabold text-lg flex items-center justify-between px-4 active:scale-[0.98] transition-all cursor-pointer"
          >
            <span>Została Para</span>
            <span className="tabular-nums">+2 pkt</span>
          </button>

          <button
            type="button"
            onClick={() => onResolve('triple')}
            style={{ backgroundColor: pal.softStrong, borderColor: pal.accent, color: pal.text }}
            className="w-full h-12 rounded-2xl border-2 font-display font-extrabold text-lg flex items-center justify-between px-4 active:scale-[0.98] transition-all cursor-pointer"
          >
            <span>Weszła Trójka</span>
            <span className="tabular-nums">+3 pkt</span>
          </button>

          <button
            type="button"
            onClick={() => onResolve('quad')}
            className="w-full h-13 rounded-2xl bg-[#E8A828] hover:bg-[#D1941C] text-[#3F2A03] font-display font-extrabold text-lg flex items-center justify-between px-4 shadow-sm active:scale-[0.98] transition-all cursor-pointer"
          >
            <span className="flex items-center gap-1.5">
              <Sparkles className="w-4 h-4" />
              Weszła Czwórka
            </span>
            <span className="tabular-nums">+4 (+{JACKPOT_BONUS})</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            playClick();
            onCancel();
          }}
          className="w-full h-11 rounded-xl bg-[#F4F2EC] hover:bg-[#EAE6DC] text-[#3D4A54] text-base font-bold flex items-center justify-center gap-1 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Wróć</span>
        </button>
      </div>
    </div>
  );
}

/* 2. Physical Calm Task Overlay */
interface ChallengeOverlayProps {
  player: Player;
  challenge: ChallengeCard;
  onComplete: () => void;
  onSkip: () => void;
}

export function ChallengeOverlay({
  player,
  challenge,
  onComplete,
  onSkip,
}: ChallengeOverlayProps) {
  const pal = ACCENT_PALETTES[player.color];
  const isGold = challenge.isGolden;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#263038]/35 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
    >
      <div
        style={{
          borderColor: isGold ? '#E8A828' : pal.border,
        }}
        className="relative overflow-hidden w-full max-w-sm bg-white rounded-3xl border-[3px] p-5 shadow-[0_20px_44px_-14px_rgba(38,48,56,0.28)] flex flex-col items-center text-center gap-3.5 animate-card-flip-in"
      >
        {isGold && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden"
          >
            <div className="w-1/2 h-full bg-gradient-to-r from-transparent via-[#FFE082]/35 to-transparent animate-shimmer" />
          </div>
        )}

        <div className="relative z-10 flex flex-col items-center gap-2.5">
          <div
            style={{
              backgroundColor: isGold ? '#FFF8E6' : pal.softStrong,
              color: isGold ? '#805506' : pal.accent,
            }}
            className="w-16 h-16 rounded-2xl flex items-center justify-center shadow-xs"
          >
            {renderChallengeIcon(challenge.icon, 'w-8 h-8')}
          </div>

          <p
            style={{ color: isGold ? '#805506' : pal.text }}
            className="text-base font-extrabold"
          >
            {isGold ? 'Złote zadanie · +1 pkt' : `Zadanie: ${player.name}`}
          </p>

          <h2 className="font-display font-bold text-[21px] sm:text-[22px] text-[#263038] leading-[1.4]">
            {challenge.text}
          </h2>
        </div>

        <div className="relative z-10 w-full flex flex-col gap-2 pt-1">
          <button
            type="button"
            onClick={onComplete}
            style={{
              backgroundColor: isGold ? '#C98A18' : pal.accent,
            }}
            className="w-full h-13 rounded-2xl text-white font-display font-extrabold text-lg active:scale-[0.98] hover:brightness-95 transition-all cursor-pointer shadow-sm"
          >
            {isGold ? 'Zrobione! (+1 pkt)' : 'Zrobione! Rzucam'}
          </button>

          <button
            type="button"
            onClick={onSkip}
            className="w-full h-11 rounded-xl bg-[#F4F2EC] hover:bg-[#EAE6DC] text-[#3D4A54] text-base font-bold cursor-pointer"
          >
            Pomiń
          </button>
        </div>
      </div>
    </div>
  );
}

/* 3. Story Surprise Modal */
interface SurpriseModalProps {
  player: Player;
  story: SurpriseStory;
  resolvedBadge: string;
  onAccept: () => void;
}

export function SurpriseModal({
  player,
  story,
  resolvedBadge,
  onAccept,
}: SurpriseModalProps) {
  const pal = ACCENT_PALETTES[player.color];
  const isBig = story.tier === 'large';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#263038]/40 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
    >
      <div
        style={{
          borderColor: isBig ? '#E8A828' : pal.accent,
          backgroundColor: '#FFFFFF',
        }}
        className="relative w-full max-w-sm rounded-3xl border-[3px] p-5 shadow-[0_24px_48px_-14px_rgba(38,48,56,0.32)] flex flex-col items-center text-center gap-3 animate-surprise-pop"
      >
        <div className="relative">
          <CatAvatar
            style={player.cat}
            color={player.color}
            className="w-20 h-20 animate-gentle-bob"
          />
          <Sparkles className="w-6 h-6 text-[#E8A828] absolute -top-1 -right-1" />
        </div>

        <div>
          <p
            style={{ color: isBig ? '#805506' : pal.text }}
            className="text-base font-extrabold"
          >
            {story.title}
          </p>
          <p className="font-display font-bold text-[20px] sm:text-[22px] text-[#263038] leading-[1.4] mt-1">
            {story.text}
          </p>
        </div>

        <div
          style={{
            backgroundColor: isBig ? '#FFF8E6' : pal.softStrong,
            color: isBig ? '#805506' : pal.text,
            borderColor: isBig ? '#EFC968' : pal.border,
          }}
          className="px-4 py-1.5 rounded-2xl border-2 font-display font-extrabold text-2xl tabular-nums"
        >
          {resolvedBadge}
        </div>

        <button
          type="button"
          onClick={onAccept}
          style={{ backgroundColor: isBig ? '#C98A18' : pal.accent }}
          className="w-full h-13 rounded-2xl text-white font-display font-extrabold text-lg active:scale-[0.98] hover:brightness-95 transition-all cursor-pointer shadow-sm"
        >
          Super! Dalej
        </button>
      </div>
    </div>
  );
}

/* 4. Finish Confirmation Modal */
interface FinishConfirmModalProps {
  onConfirm: () => void;
  onCancel: () => void;
}

export function FinishConfirmModal({ onConfirm, onCancel }: FinishConfirmModalProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#263038]/40 backdrop-blur-[2px]"
      onClick={onCancel}
      role="dialog"
      aria-modal="true"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xs bg-white rounded-3xl border-2 border-[#E3E0D6] p-5 shadow-xl flex flex-col items-center text-center gap-3.5 animate-modal-spring"
      >
        <h2 className="font-display font-extrabold text-2xl text-[#263038] leading-tight">
          Zakończyć grę?
        </h2>
        <p className="text-base font-semibold text-[#5A6770] leading-[1.4]">
          Zobaczysz wyniki wszystkich graczy.
        </p>
        <div className="w-full flex flex-col gap-2">
          <button
            type="button"
            onClick={onConfirm}
            className="w-full h-12 rounded-2xl bg-[#2A8C82] hover:bg-[#22736B] text-white font-display font-extrabold text-lg cursor-pointer active:scale-[0.98]"
          >
            Zakończ grę
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="w-full h-11 rounded-2xl bg-[#F4F2EC] hover:bg-[#EAE6DC] text-[#263038] font-bold text-base cursor-pointer"
          >
            Wróć do gry
          </button>
        </div>
      </div>
    </div>
  );
}
