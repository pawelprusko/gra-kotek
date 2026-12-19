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
      className="fixed inset-0 z-50 flex items-center justify-center p-3.5 bg-[#3A2E35]/40 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="two-pairs-title"
    >
      <div
        style={{ borderColor: '#F3D26B' }}
        className="w-full max-w-md bg-white rounded-3xl border-2 p-4 sm:p-5 shadow-[0_20px_44px_-14px_rgba(140,100,20,0.3)] flex flex-col gap-3 animate-modal-spring"
      >
        <div className="text-center">
          <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#9E6E15] mb-1">
            <Sparkles className="w-4 h-4 text-[#D49A1A]" />
            <span>Dogrywka specjalna</span>
          </div>
          <h2
            id="two-pairs-title"
            className="font-display font-extrabold text-3xl text-[#3A2E35] leading-none"
          >
            2 PARY!
          </h2>
          <p className="text-xs sm:text-sm font-semibold text-[#5C4A53] leading-snug mt-2">
            Masz 2 pary! Zostaw jedną parę na stole. Drugą parą rzucasz do <strong className="text-[#3A2E35]">4 razy</strong>. Jeśli trafisz kolejną pasującą kostkę, odłóż ją i rzucaj tylko ostatnią!
          </p>
        </div>

        {/* 4 Clickable Paw Attempt Counters */}
        <div className="bg-[#FFFBE9] border border-[#F3D26B] rounded-2xl p-3 flex flex-col items-center gap-2">
          <p className="text-xs font-extrabold text-[#8A6008] tabular-nums">
            Próby rzutu: {attemptsDone} z 4
          </p>
          <div className="grid grid-cols-4 gap-2.5 w-full max-w-[260px]">
            {[1, 2, 3, 4].map((num) => {
              const checked = num <= attemptsDone;
              return (
                <button
                  key={num}
                  type="button"
                  onClick={() => handleTogglePaw(num)}
                  aria-label={`Próba ${num}`}
                  aria-pressed={checked}
                  className={`relative aspect-square rounded-2xl border-2 flex flex-col items-center justify-center gap-0.5 transition-all active:scale-90 cursor-pointer ${
                    checked
                      ? 'bg-[#FFE082] border-[#D49A1A] text-[#6E4906]'
                      : 'bg-white border-[#EFD996] text-[#C6AE69]'
                  } ${checked && popPaw === num ? 'animate-score-bump' : ''}`}
                >
                  <PawPrint className="w-6 h-6" />
                  <span className="text-[10px] font-extrabold tabular-nums leading-none">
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
            className="w-full h-13 rounded-2xl bg-[#E05A97] hover:bg-[#C94682] text-white font-display font-extrabold text-lg flex items-center justify-between px-4 shadow-sm active:scale-[0.98] transition-all cursor-pointer"
          >
            <span className="flex items-center gap-1.5">
              <Sparkles className="w-4 h-4" />
              Weszła Czwórka!
            </span>
            <span className="tabular-nums">+4 +{JACKPOT_BONUS} pkt</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            playClick();
            onCancel();
          }}
          className="w-full h-10 rounded-xl bg-[#FAF6F8] hover:bg-[#F1E8EC] text-[#6E5B64] text-sm font-bold flex items-center justify-center gap-1 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Wróć</span>
        </button>
      </div>
    </div>
  );
}

/* 2. Physical Mini-Challenge Overlay */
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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#3A2E35]/35 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
    >
      <div
        style={{
          borderColor: isGold ? '#E6B229' : pal.border,
        }}
        className={`relative overflow-hidden w-full max-w-sm bg-white rounded-3xl border-[3px] p-5 shadow-[0_20px_44px_-14px_rgba(80,50,68,0.28)] flex flex-col items-center text-center gap-3.5 animate-card-flip-in`}
      >
        {/* Golden shimmer sweep */}
        {isGold && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden"
          >
            <div className="w-1/2 h-full bg-gradient-to-r from-transparent via-[#FFE082]/35 to-transparent animate-shimmer" />
          </div>
        )}

        <div className="relative z-10 flex flex-col items-center gap-2">
          <div
            style={{
              backgroundColor: isGold ? '#FFF6D1' : pal.softStrong,
              color: isGold ? '#A8740B' : pal.accent,
            }}
            className="w-16 h-16 rounded-2xl flex items-center justify-center shadow-xs"
          >
            {renderChallengeIcon(challenge.icon, 'w-8 h-8')}
          </div>

          <p
            style={{ color: isGold ? '#A8740B' : pal.text }}
            className="text-xs font-extrabold tracking-wide"
          >
            {isGold ? 'Złote Wyzwanie · +1 pkt za odwagę!' : 'Mini-wyzwanie dla ' + player.name}
          </p>

          <h2 className="font-display font-extrabold text-xl sm:text-2xl text-[#3A2E35] leading-snug">
            {challenge.text}
          </h2>
        </div>

        <div className="relative z-10 w-full flex flex-col gap-2 pt-1">
          <button
            type="button"
            onClick={onComplete}
            style={{
              backgroundColor: isGold ? '#D49A1A' : pal.accent,
            }}
            className="w-full h-13 rounded-2xl text-white font-display font-extrabold text-lg active:scale-[0.98] hover:brightness-95 transition-all cursor-pointer shadow-sm"
          >
            {isGold ? 'Zrobione! (+1 pkt)' : 'Zrobione! Rzucam'}
          </button>

          <button
            type="button"
            onClick={onSkip}
            className="w-full h-10 rounded-xl bg-[#FAF6F8] hover:bg-[#F2E9ED] text-[#7A6670] text-sm font-bold cursor-pointer"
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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#3A2E35]/40 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
    >
      <div
        style={{
          borderColor: isBig ? '#E6B229' : pal.accent,
          backgroundColor: '#FFFFFF',
        }}
        className="relative w-full max-w-sm rounded-3xl border-[3px] p-5 shadow-[0_24px_48px_-14px_rgba(70,40,60,0.34)] flex flex-col items-center text-center gap-3 animate-surprise-pop"
      >
        <div className="relative">
          <CatAvatar
            style={player.cat}
            color={player.color}
            className="w-20 h-20 animate-gentle-bob"
          />
          <Sparkles className="w-6 h-6 text-[#E0A92A] absolute -top-1 -right-1" />
        </div>

        <div>
          <p
            style={{ color: isBig ? '#A8740B' : pal.text }}
            className="text-xs font-extrabold tracking-wide"
          >
            {story.title}
          </p>
          <p className="font-display font-bold text-lg sm:text-xl text-[#3A2E35] leading-snug mt-1">
            {story.text}
          </p>
        </div>

        <div
          style={{
            backgroundColor: isBig ? '#FFF6D1' : pal.softStrong,
            color: isBig ? '#8A6008' : pal.text,
            borderColor: isBig ? '#F3D26B' : pal.border,
          }}
          className="px-4 py-1.5 rounded-2xl border-2 font-display font-extrabold text-2xl tabular-nums"
        >
          {resolvedBadge}
        </div>

        <button
          type="button"
          onClick={onAccept}
          style={{ backgroundColor: isBig ? '#D49A1A' : pal.accent }}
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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#3A2E35]/40 backdrop-blur-[2px]"
      onClick={onCancel}
      role="dialog"
      aria-modal="true"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xs bg-white rounded-3xl border-2 border-[#F3DCE6] p-5 shadow-xl flex flex-col items-center text-center gap-3.5 animate-modal-spring"
      >
        <h2 className="font-display font-extrabold text-2xl text-[#3A2E35] leading-tight">
          Na pewno zakończyć grę?
        </h2>
        <p className="text-sm font-semibold text-[#7D6973] leading-snug">
          Zobaczysz podium z dotychczasowymi punktami.
        </p>
        <div className="w-full flex flex-col gap-2">
          <button
            type="button"
            onClick={onConfirm}
            className="w-full h-12 rounded-2xl bg-[#E05A97] hover:bg-[#C94682] text-white font-display font-extrabold text-lg cursor-pointer active:scale-[0.98]"
          >
            Zakończ grę
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="w-full h-11 rounded-2xl bg-[#FAF6F8] hover:bg-[#F1E8EC] text-[#5C4A53] font-bold text-sm cursor-pointer"
          >
            Wróć do gry
          </button>
        </div>
      </div>
    </div>
  );
}
