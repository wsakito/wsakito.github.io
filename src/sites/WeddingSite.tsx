import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Float, Sparkles } from '@react-three/drei';
import { AnimatePresence, motion } from 'framer-motion';
import * as THREE from 'three';
import {
  CalendarPlus,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Heart,
  MapPin,
  Music,
} from 'lucide-react';
import { WebGLErrorBoundary } from '../components/three/WebGLErrorBoundary';
import { useScopedScroll, useScrollProgress } from '../hooks/useSiteScroll';

export interface InnerSiteProps {
  compact?: boolean;
  standalone?: boolean;
  onBackToPortfolio?: () => void;
  enable3D?: boolean;
}

function WeddingSculpture({ zoomRef }: { zoomRef: React.MutableRefObject<number> }) {
  const groupRef = useRef<THREE.Group>(null);
  const ringARef = useRef<THREE.Mesh>(null);
  const ringBRef = useRef<THREE.Mesh>(null);
  const pearlRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const z = zoomRef.current;
    if (groupRef.current) {
      groupRef.current.rotation.y = THREE.MathUtils.damp(
        groupRef.current.rotation.y,
        t * 0.24 + state.pointer.x * 0.7 + z * 1.4,
        3,
        delta
      );
      groupRef.current.rotation.x = THREE.MathUtils.damp(
        groupRef.current.rotation.x,
        0.16 - state.pointer.y * 0.45 + z * 0.25,
        3,
        delta
      );
      const s = 1 + z * 0.28;
      groupRef.current.scale.setScalar(THREE.MathUtils.damp(groupRef.current.scale.x, s, 4, delta));
    }
    if (ringARef.current) {
      ringARef.current.rotation.z = Math.sin(t * 0.7) * 0.12 + 0.42;
    }
    if (ringBRef.current) {
      ringBRef.current.rotation.z = -Math.sin(t * 0.7) * 0.12 - 0.42;
    }
    if (pearlRef.current) {
      pearlRef.current.rotation.y -= delta * 0.35;
    }
  });

  return (
    <group ref={groupRef}>
      <Float speed={1.7} rotationIntensity={0.22} floatIntensity={0.42}>
        <mesh ref={ringARef} position={[-0.46, 0.08, 0]} rotation={[0.45, 0.35, 0.4]}>
          <torusGeometry args={[0.92, 0.11, 32, 96]} />
          <meshPhysicalMaterial
            color="#e7c391"
            metalness={0.94}
            roughness={0.14}
            clearcoat={0.95}
          />
        </mesh>

        <mesh ref={ringBRef} position={[0.46, -0.06, 0.06]} rotation={[-0.5, -0.35, -0.4]}>
          <torusGeometry args={[0.92, 0.11, 32, 96]} />
          <meshPhysicalMaterial
            color="#d8977c"
            metalness={0.92}
            roughness={0.16}
            clearcoat={0.95}
          />
        </mesh>

        <mesh position={[-0.96, 0.86, 0.28]} rotation={[0.3, 0.6, 0.2]}>
          <octahedronGeometry args={[0.17, 0]} />
          <meshPhysicalMaterial
            color="#ffffff"
            transmission={0.92}
            ior={2.1}
            thickness={0.7}
            roughness={0.02}
            iridescence={0.85}
          />
        </mesh>

        <group ref={pearlRef}>
          {(
            [
              [1.45, 0.65, -0.2, 0.11],
              [-1.4, -0.58, 0.3, 0.09],
              [0.35, -1.25, -0.35, 0.08],
            ] as [number, number, number, number][]
          ).map(([x, y, z, r], i) => (
            <mesh key={i} position={[x, y, z]}>
              <sphereGeometry args={[r, 24, 24]} />
              <meshPhysicalMaterial
                color="#fdf6ee"
                roughness={0.12}
                metalness={0.08}
                iridescence={0.9}
                clearcoat={1}
              />
            </mesh>
          ))}
        </group>

        <mesh rotation={[Math.PI / 2.2, 0.22, 0]}>
          <torusGeometry args={[1.76, 0.009, 12, 96]} />
          <meshBasicMaterial color="#b98768" transparent opacity={0.42} />
        </mesh>
      </Float>
    </group>
  );
}

const CHAPTERS = [
  {
    num: '01',
    date: 'Осень 2023',
    place: 'Казань',
    title: 'Случайный столик у окна',
    text: 'Мы заказали один и тот же фильтр-кофе и проговорили четыре часа, пока за окном шёл первый октябрьский дождь.',
    photo: './assets/images/wedding-ch1.jpg',
  },
  {
    num: '02',
    date: 'Лето 2024',
    place: 'Тбилиси',
    title: 'Утро на балконе в Сололаки',
    text: 'Тёплый ветер, персики с рынка и первое совместное путешествие, после которого всё встало на свои места.',
    photo: './assets/images/wedding-ch2.jpg',
  },
  {
    num: '03',
    date: 'Август 2026',
    place: 'Крыша у реки',
    title: '«Да» под вечерним небом',
    text: 'Никакого пафоса — только тихий закат над Казанью, два бокала и главное решение в жизни.',
    photo: './assets/images/wedding-ch3.jpg',
  },
  {
    num: '04',
    date: '12 сентября 2027',
    place: 'Сад «Белый»',
    title: 'Наш день вместе с вами',
    text: 'Соберём самых близких в светлом шатре у пруда, чтобы танцевать до полуночи.',
    photo: './assets/images/wedding-garden.jpg',
  },
];

const SWATCHES = [
  {
    id: 'milk',
    name: 'Молоко',
    hex: '#fbf8f3',
    border: '#ded5c8',
    fabric: 'Шёлк и вискоза',
    note: 'Воздушные светлые оттенки для дневной церемонии на солнце.',
  },
  {
    id: 'sage',
    name: 'Шалфей',
    hex: '#9bb098',
    border: '#7d937a',
    fabric: 'Лён и хлопок',
    note: 'Природный зелёный, идеально сочетается с садом у пруда.',
  },
  {
    id: 'clay',
    name: 'Терракота',
    hex: '#c9886c',
    border: '#ab6c51',
    fabric: 'Замша и сатин',
    note: 'Тёплый акцент для платьев, костюмов и вечерних деталей.',
  },
  {
    id: 'linen',
    name: 'Лён',
    hex: '#e4d9c9',
    border: '#cbbda9',
    fabric: 'Костюмная шерсть',
    note: 'Мягкий песочный тон — беспроигрышная база для мужских образов.',
  },
];

const SCHEDULE = [
  { time: '15:00', title: 'Сбор гостей', desc: 'Дворец бракосочетания · игристое и струнный дуэт' },
  { time: '15:30', title: 'Церемония', desc: 'Клятвы, кольца и общие кадры на ступенях' },
  { time: '17:00', title: 'Ужин в саду', desc: 'Сад «Белый», шатёр у пруда · сезонное меню' },
  { time: '22:30', title: 'Торт и огни', desc: 'Первый танец у воды и музыка до полуночи' },
];

export const WeddingSite: React.FC<InnerSiteProps> = ({
  compact = false,
  standalone = false,
  onBackToPortfolio,
  enable3D = true,
}) => {
  const { rootRef, scrollToSection } = useScopedScroll();
  const curtainRef = useRef<HTMLDivElement>(null);
  const curtainProgress = useScrollProgress(curtainRef, 'sticky', !enable3D);
  const zoomRef = useRef(0);
  zoomRef.current = curtainProgress;

  const targetTs = useMemo(() => new Date('2027-09-12T15:00:00+03:00').getTime(), []);
  const [timeLeft, setTimeLeft] = useState({ d: 0, h: 0, m: 0, s: 0 });
  const [sealOpened, setSealOpened] = useState(false);
  const [chapterIdx, setChapterIdx] = useState(0);
  const [activeSwatch, setActiveSwatch] = useState(SWATCHES[1]);
  const [copiedPlace, setCopiedPlace] = useState<string | null>(null);

  const [guestName, setGuestName] = useState('');
  const [drink, setDrink] = useState('Шампанское');
  const [attendance, setAttendance] = useState<'yes' | 'pair' | 'no'>('yes');
  const [song, setSong] = useState('');
  const [nameError, setNameError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    const update = () => {
      let s = Math.max(0, Math.floor((targetTs - Date.now()) / 1000));
      const d = Math.floor(s / 86400);
      s %= 86400;
      const h = Math.floor(s / 3600);
      s %= 3600;
      const m = Math.floor(s / 60);
      s %= 60;
      setTimeLeft({ d, h, m, s });
    };
    update();
    const id = window.setInterval(update, 1000);
    return () => window.clearInterval(id);
  }, [targetTs]);

  const copyAddress = async (label: string, addr: string) => {
    try {
      await navigator.clipboard.writeText(addr);
    } catch {
      // ignore
    }
    setCopiedPlace(label);
    window.setTimeout(() => setCopiedPlace(null), 2000);
  };

  const downloadIcs = () => {
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Sakito//Wedding//RU',
      'BEGIN:VEVENT',
      'DTSTART:20270912T120000Z',
      'DTEND:20270912T210000Z',
      'SUMMARY:Свадьба Анны и Тимура',
      'LOCATION:Казань, ул. Ахунова, 2 — Сад «Белый»',
      'DESCRIPTION:Сбор гостей в 15:00.',
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');
    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'anna-timur-2027.ics';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestName.trim()) {
      setNameError('Напишите, пожалуйста, ваше имя.');
      return;
    }
    setNameError('');
    setSubmitted(true);
  };

  const firstName = guestName.trim().split(' ')[0] || 'Гость';
  const chapter = CHAPTERS[chapterIdx];

  // Smoothly eased curtain progress (0..1)
  const p = curtainProgress;
  const doorShift = Math.min(108, p * 125);
  const sealOpacity = Math.max(0, 1 - p * 2.4);
  const ringScale = 0.72 + p * 0.42;
  const photoScale = 1.22 - p * 0.2;

  return (
    <div
      ref={rootRef}
      className="min-h-full w-full bg-[#f5efe6] text-[#231b16] font-manrope selection:bg-[#e5c5b4]"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      {standalone && onBackToPortfolio && (
        <button
          type="button"
          onClick={onBackToPortfolio}
          className="fixed left-3 top-3 z-40 inline-flex min-h-[40px] items-center rounded-full border border-[#d9cbb9] bg-[#faf6f0]/90 px-4 text-xs font-semibold text-[#231b16] backdrop-blur-md transition hover:bg-white"
          style={{ top: 'max(12px, env(safe-area-inset-top))' }}
        >
          ← К портфолио Sakito
        </button>
      )}

      {/* EDITORIAL COUTURE ARCH HERO */}
      <header
        data-sec="top"
        className={`relative overflow-hidden border-b border-[#e2d6c6] ${
          compact ? 'px-5 pb-12 pt-8' : 'px-8 pb-20 pt-14 lg:px-14'
        }`}
      >
        <div className="mx-auto flex max-w-5xl items-center justify-between border-b border-[#dfd3c3] pb-3 text-[11px] uppercase tracking-[0.22em] text-[#7a685b]">
          <span>XII · IX · MMXXVII</span>
          <span>Казань</span>
        </div>

        <div
          className={`mx-auto mt-8 max-w-5xl ${
            compact
              ? 'flex flex-col items-center text-center'
              : 'grid grid-cols-12 items-center gap-12'
          }`}
        >
          <div
            className={`relative ${
              compact ? 'w-full max-w-[300px]' : 'order-2 col-span-6'
            }`}
          >
            <div
              className={`relative overflow-hidden rounded-t-full border border-[#d7c8b4] bg-gradient-to-b from-[#ebe1d3] via-[#f6f0e7] to-[#efe6d9] ${
                compact ? 'h-[260px]' : 'h-[430px]'
              }`}
            >
              {enable3D ? (
                <WebGLErrorBoundary fallback={null}>
                  <Canvas
                    dpr={[1, 1.5]}
                    camera={{ position: [0, 0, 4.3], fov: 40 }}
                    gl={{ antialias: true, alpha: true }}
                  >
                    <ambientLight intensity={0.75} />
                    <directionalLight position={[4, 6, 5]} intensity={2.1} color="#fff5e6" />
                    <pointLight position={[-4, -2, 3]} intensity={1.1} color="#e2b49a" />
                    <Environment preset="sunset" environmentIntensity={0.65} />
                    <WeddingSculpture zoomRef={zoomRef} />
                    <Sparkles
                      count={22}
                      scale={[4, 3.2, 2]}
                      size={2}
                      speed={0.22}
                      color="#c4855f"
                      opacity={0.5}
                    />
                  </Canvas>
                </WebGLErrorBoundary>
              ) : (
                <div className="relative h-full w-full">
                  <img
                    src="./assets/images/wedding-garden.jpg"
                    alt="Сад Белый"
                    className="h-full w-full object-cover opacity-85"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#231b16]/45 via-transparent to-transparent" />
                </div>
              )}

              <button
                type="button"
                onClick={() => setSealOpened((v) => !v)}
                aria-label="Открыть записку от пары"
                className="group absolute bottom-4 right-4 flex h-16 w-16 flex-col items-center justify-center rounded-full border border-[#d49a7c] bg-[#b55f40] text-[#fdf7f0] shadow-lg shadow-[#b55f40]/35 transition hover:scale-105 active:scale-95"
              >
                <span className="font-cormorant text-lg italic leading-none">А&amp;Т</span>
                <span className="mt-0.5 text-[8px] uppercase tracking-widest opacity-85">
                  {sealOpened ? 'Скрыть' : 'Записка'}
                </span>
              </button>
            </div>

            <AnimatePresence>
              {sealOpened && (
                <motion.div
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className="mt-3 rounded-2xl border border-[#dccdb9] bg-[#fcf9f4] p-4 text-left font-cormorant text-lg italic leading-snug text-[#46362c] shadow-sm"
                >
                  «Мы не хотим строгий банкет — мечтаем о тёплом вечере в саду, длинном столе при свечах и смехе самых близких.» — Аня и Тимур
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className={compact ? 'mt-7' : 'order-1 col-span-6 text-left'}>
            <p className="font-cormorant text-lg italic text-[#9e5c40]">
              Приглашаем разделить наш день
            </p>
            <h1
              className={`mt-2 font-cormorant font-normal leading-[0.88] tracking-tight text-[#1f1712] ${
                compact ? 'text-[3.7rem]' : 'text-7xl lg:text-[6.2rem]'
              }`}
            >
              Анна
              <span className="mx-2 italic text-[#b55f40]">&amp;</span>
              <span className="block">Тимур</span>
            </h1>

            <div className="mt-5 inline-flex items-center gap-3 border-y border-[#dacbb7] py-2.5 font-cormorant text-2xl text-[#3b2e25]">
              <span>12 сентября 2027</span>
              <span className="h-1.5 w-1.5 rounded-full bg-[#b55f40]" />
              <span>Сад «Белый»</span>
            </div>

            <div
              className={`mt-7 flex flex-wrap gap-3 ${
                compact ? 'justify-center' : 'justify-start'
              }`}
            >
              <button
                type="button"
                onClick={() => scrollToSection('rsvp')}
                className="inline-flex min-h-[48px] items-center justify-center rounded-full bg-[#231b16] px-6 text-sm font-medium text-[#faf5ee] transition hover:bg-[#b55f40] active:scale-95"
              >
                Подтвердить участие
              </button>
              <button
                type="button"
                onClick={downloadIcs}
                className="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-[#cfc0ab] bg-[#fcf9f4] px-5 text-sm font-medium text-[#2f241d] transition hover:bg-white active:scale-95"
              >
                <CalendarPlus className="h-4 w-4 text-[#b55f40]" />
                В календарь
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* SCROLL-OPENING INVITATION CURTAIN + APPROACHING RING */}
      {enable3D && (
        <section
          ref={curtainRef}
          className="relative"
          style={{ height: compact ? '150vh' : '165vh' }}
        >
          <div className="sticky top-0 flex h-[92vh] max-h-[760px] w-full items-center justify-center overflow-hidden bg-[#1a1512]">
            {/* Photorealistic Garden Reveal behind the curtains */}
            <img
              src="./assets/images/wedding-garden.jpg"
              alt="Сад Белый на закате"
              className="absolute inset-0 h-full w-full object-cover"
              style={{
                transform: `scale(${photoScale.toFixed(3)})`,
                opacity: 0.45 + p * 0.55,
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#1a1512]/55 via-[#1a1512]/35 to-[#1a1512]/75" />

            {/* Approaching Golden Ring Medallion & Inner Card */}
            <div
              className="relative z-10 mx-auto max-w-md px-7 text-center text-[#faf4eb]"
              style={{
                transform: `scale(${ringScale.toFixed(3)}) translateY(${((1 - p) * 24).toFixed(1)}px)`,
                opacity: Math.min(1, 0.25 + p * 1.15),
              }}
            >
              <div className="mx-auto mb-5 flex h-24 w-24 items-center justify-center rounded-full border-2 border-[#e7c391]/85 bg-black/25 shadow-[0_0_50px_rgba(231,195,145,0.4)] backdrop-blur-md">
                <div className="flex h-16 w-16 items-center justify-center rounded-full border border-[#f2d8b3]/70">
                  <span className="font-cormorant text-2xl italic text-[#f8e4c7]">А&amp;Т</span>
                </div>
              </div>
              <p className="text-[11px] uppercase tracking-[0.28em] text-[#e7c391]">
                Открытка раскрыта
              </p>
              <h2 className="mt-2 font-cormorant text-3xl font-normal leading-tight sm:text-5xl">
                Ждём вас в саду у воды
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#f2e7d9]/90">
                Сбор гостей в 15:00 · ужин под тёплыми огнями, живая музыка и вечерний танец у пруда.
              </p>
              <button
                type="button"
                onClick={() => scrollToSection('rsvp')}
                className="mt-5 inline-flex min-h-[44px] items-center rounded-full bg-[#f5efe6] px-6 text-xs font-semibold text-[#1f1712] shadow-lg transition hover:bg-white"
              >
                Перейти к анкете гостя
              </button>
            </div>

            {/* LEFT ENVELOPE CURTAIN DOOR */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 z-20 w-1/2 border-r border-[#d5c6b2] bg-[#efe7db] shadow-2xl"
              style={{
                transform: `translate3d(-${doorShift.toFixed(2)}%, 0, 0)`,
              }}
            >
              <div className="flex h-full flex-col justify-between p-6 text-right opacity-70">
                <span className="text-[10px] uppercase tracking-[0.25em] text-[#7a685b]">
                  Приглашение
                </span>
                <span className="font-cormorant text-5xl italic text-[#c4b19b]">А</span>
              </div>
            </div>

            {/* RIGHT ENVELOPE CURTAIN DOOR */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-0 z-20 w-1/2 border-l border-[#d5c6b2] bg-[#efe7db] shadow-2xl"
              style={{
                transform: `translate3d(${doorShift.toFixed(2)}%, 0, 0)`,
              }}
            >
              <div className="flex h-full flex-col justify-between p-6 text-left opacity-70">
                <span className="text-[10px] uppercase tracking-[0.25em] text-[#7a685b]">
                  12 · 09 · 2027
                </span>
                <span className="font-cormorant text-5xl italic text-[#c4b19b]">Т</span>
              </div>
            </div>

            {/* CENTER PARTING WAX SEAL */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-1/2 z-30 flex h-24 w-24 -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full border-2 border-[#d99d7e] bg-[#b55f40] text-[#fdf7f0] shadow-2xl"
              style={{
                opacity: sealOpacity,
                transform: `translate(-50%, -50%) scale(${(1 + p * 0.35).toFixed(2)}) rotate(${(p * 45).toFixed(1)}deg)`,
              }}
            >
              <span className="font-cormorant text-2xl italic">А&amp;Т</span>
              <span className="text-[9px] uppercase tracking-widest opacity-85">
                Листайте
              </span>
            </div>
          </div>
        </section>
      )}

      {/* INTERACTIVE STORY CHAPTERS */}
      <section data-sec="story" className={compact ? 'px-5 py-11' : 'px-8 py-18 lg:px-14'}>
        <div className="mx-auto max-w-5xl">
          <div className="flex items-end justify-between gap-4">
            <h2
              className={`font-cormorant font-normal text-[#1f1712] ${
                compact ? 'text-4xl' : 'text-5xl'
              }`}
            >
              Четыре главы
            </h2>
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Предыдущая глава"
                onClick={() =>
                  setChapterIdx((i) => (i - 1 + CHAPTERS.length) % CHAPTERS.length)
                }
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#d6c8b6] bg-[#fcf9f4] text-[#2a201a] transition hover:bg-white"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="Следующая глава"
                onClick={() => setChapterIdx((i) => (i + 1) % CHAPTERS.length)}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#d6c8b6] bg-[#fcf9f4] text-[#2a201a] transition hover:bg-white"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={chapter.num}
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={{ duration: 0.28 }}
              className={`mt-6 overflow-hidden rounded-[28px] border border-[#dfd2c0] bg-[#fcf9f4] shadow-sm ${
                compact ? 'grid grid-cols-1' : 'grid grid-cols-12'
              }`}
            >
              <div
                className={`relative flex flex-col justify-between overflow-hidden bg-[#1e1713] p-6 text-[#fff9f2] ${
                  compact ? 'h-56' : 'col-span-5 min-h-[290px]'
                }`}
              >
                <img
                  src={chapter.photo}
                  alt={chapter.title}
                  className="absolute inset-0 h-full w-full object-cover"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#19130f]/85 via-[#19130f]/20 to-[#19130f]/45" />
                <span className="relative z-10 font-cormorant text-4xl italic drop-shadow">
                  {chapter.num}
                </span>
                <div className="relative z-10 text-xs font-medium uppercase tracking-[0.2em] text-[#f9efe2] drop-shadow">
                  {chapter.date} · {chapter.place}
                </div>
              </div>
              <div
                className={`flex flex-col justify-center p-6 sm:p-8 ${
                  compact ? '' : 'col-span-7'
                }`}
              >
                <h3 className="font-cormorant text-3xl font-medium text-[#1f1712]">
                  {chapter.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#5c4c42]">
                  {chapter.text}
                </p>
                <div className="mt-5 flex gap-1.5">
                  {CHAPTERS.map((c, idx) => (
                    <button
                      key={c.num}
                      type="button"
                      onClick={() => setChapterIdx(idx)}
                      aria-label={`Глава ${c.num}`}
                      className={`h-1.5 rounded-full transition-all ${
                        idx === chapterIdx
                          ? 'w-8 bg-[#b55f40]'
                          : 'w-2 bg-[#d9cbb8] hover:bg-[#b55f40]/50'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      {/* LIVE COUNTDOWN */}
      <section className={`bg-[#ebe2d5] ${compact ? 'px-5 py-10' : 'px-8 py-14 lg:px-14'}`}>
        <div className="mx-auto max-w-5xl">
          <div className="grid grid-cols-4 gap-2 sm:gap-4">
            {[
              { val: String(timeLeft.d), label: 'дней' },
              { val: String(timeLeft.h).padStart(2, '0'), label: 'часов' },
              { val: String(timeLeft.m).padStart(2, '0'), label: 'минут' },
              { val: String(timeLeft.s).padStart(2, '0'), label: 'секунд' },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-2xl border border-[#d7c9b6] bg-[#faf6f0] px-2 py-4 text-center"
              >
                <div
                  className={`font-cormorant font-semibold tabular-nums leading-none text-[#1f1712] ${
                    compact ? 'text-3xl' : 'text-5xl'
                  }`}
                >
                  {item.val}
                </div>
                <div className="mt-1 text-[11px] text-[#7a685b]">{item.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PROGRAMME & PHOTO-BACKED LOCATIONS */}
      <section data-sec="schedule" className={compact ? 'px-5 py-11' : 'px-8 py-18 lg:px-14'}>
        <div
          className={`mx-auto max-w-5xl grid gap-10 ${
            compact ? 'grid-cols-1' : 'grid-cols-12'
          }`}
        >
          <div className={compact ? '' : 'col-span-6'}>
            <h2 className="font-cormorant text-4xl font-normal text-[#1f1712]">
              Тайминг дня
            </h2>
            <ol className="mt-5 divide-y divide-[#dfd3c2]">
              {SCHEDULE.map((item) => (
                <li key={item.time} className="grid grid-cols-[4.5rem_1fr] gap-3 py-4">
                  <time className="font-cormorant text-2xl font-semibold text-[#b55f40]">
                    {item.time}
                  </time>
                  <div>
                    <h3 className="font-cormorant text-2xl font-medium text-[#1f1712]">
                      {item.title}
                    </h3>
                    <p className="mt-0.5 text-xs leading-relaxed text-[#6b5a4e]">
                      {item.desc}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <div className={`space-y-3 ${compact ? '' : 'col-span-6'}`}>
            <h2 className="font-cormorant text-4xl font-normal text-[#1f1712]">
              Локации
            </h2>
            {[
              {
                name: 'Дворец бракосочетания',
                addr: 'Казань, ул. Ахунова, 2',
                note: '15:00 · Главный вход',
                map: 'https://yandex.ru/maps/?text=Казань%20ул.%20Ахунова%202',
                photo: '',
              },
              {
                name: 'Сад «Белый»',
                addr: 'Пригород Казани, трансфер от дворца',
                note: '17:00 · Светлый шатёр у пруда',
                map: 'https://yandex.ru/maps/?text=Казань%20Сад%20Белый',
                photo: './assets/images/wedding-garden.jpg',
              },
            ].map((loc) => (
              <div
                key={loc.name}
                className="relative overflow-hidden rounded-3xl bg-[#201b18] p-5 text-[#f7f1e8]"
              >
                {loc.photo && (
                  <>
                    <img
                      src={loc.photo}
                      alt={loc.name}
                      className="absolute inset-0 h-full w-full object-cover opacity-35"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#191411] via-[#191411]/70 to-[#191411]/50" />
                  </>
                )}
                <div className="relative z-10">
                  <div className="text-[11px] uppercase tracking-widest text-[#b9c9b6]">
                    {loc.note}
                  </div>
                  <h3 className="mt-1 font-cormorant text-3xl font-normal">{loc.name}</h3>
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-[#e0d5c8]">
                    <MapPin className="h-3.5 w-3.5 text-[#d98e70]" />
                    {loc.addr}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <a
                      href={loc.map}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[40px] items-center rounded-full bg-[#f7f1e8] px-4 text-xs font-semibold text-[#201b18]"
                    >
                      На карте
                    </a>
                    <button
                      type="button"
                      onClick={() => copyAddress(loc.name, loc.addr)}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-white/25 bg-black/25 px-4 text-xs font-medium text-[#f7f1e8] backdrop-blur-sm"
                    >
                      {copiedPlace === loc.name ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-[#a7d4a5]" />
                          Скопировано
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          Адрес
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* INTERACTIVE MOODBOARD DRESS CODE */}
      <section className={`border-t border-[#e2d6c6] ${compact ? 'px-5 py-11' : 'px-8 py-16 lg:px-14'}`}>
        <div className="mx-auto max-w-5xl">
          <h2 className="font-cormorant text-4xl font-normal text-[#1f1712]">
            Палитра образов
          </h2>
          <p className="mt-1.5 text-sm text-[#6b5a4e]">
            Нажмите на ткань, чтобы посмотреть фактуру и совет по образу.
          </p>

          <div className="mt-6 grid grid-cols-4 gap-2.5 sm:gap-4">
            {SWATCHES.map((sw) => {
              const selected = activeSwatch.id === sw.id;
              return (
                <button
                  key={sw.id}
                  type="button"
                  onClick={() => setActiveSwatch(sw)}
                  className={`relative flex aspect-[3/4] flex-col justify-between overflow-hidden rounded-2xl border p-3 text-left transition ${
                    selected
                      ? 'scale-[1.03] ring-2 ring-[#b55f40] ring-offset-2 ring-offset-[#f5efe6]'
                      : 'hover:-translate-y-1'
                  }`}
                  style={{
                    backgroundColor: sw.hex,
                    borderColor: sw.border,
                    backgroundImage:
                      'repeating-linear-gradient(45deg, rgba(0,0,0,0.025) 0 2px, transparent 2px 6px)',
                  }}
                >
                  <span className="text-[10px] uppercase tracking-wider text-[#2a2019]/65">
                    {sw.fabric.split(' ')[0]}
                  </span>
                  <span className="font-cormorant text-lg font-semibold text-[#1f1712]">
                    {sw.name}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-4 rounded-2xl border border-[#dfd2c0] bg-[#fcf9f4] p-4 text-sm text-[#4e3f35]">
            <strong className="font-semibold text-[#1f1712]">
              {activeSwatch.name} · {activeSwatch.fabric}:
            </strong>{' '}
            {activeSwatch.note}
          </div>
        </div>
      </section>

      {/* RSVP & GOLDEN INVITATION PASS */}
      <section
        data-sec="rsvp"
        className={`bg-[#ebe2d5] ${compact ? 'px-5 py-12' : 'px-8 py-18 lg:px-14'}`}
      >
        <div className="mx-auto max-w-3xl">
          <h2 className="font-cormorant text-4xl font-normal text-[#1f1712]">
            Анкета гостя
          </h2>
          <p className="mt-1 text-sm text-[#6b5a4e]">
            Ответьте до 1 августа 2027 — сразу оформим ваш именной билет.
          </p>

          <div className="mt-6 rounded-[28px] border border-[#d8cab6] bg-[#fcf9f4] p-5 shadow-sm sm:p-8">
            <AnimatePresence mode="wait">
              {submitted ? (
                <motion.div
                  key="ticket"
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="overflow-hidden rounded-3xl border border-[#d5b494] bg-gradient-to-br from-[#241c17] via-[#2e231c] to-[#1a1411] p-6 text-[#faf3ea]"
                >
                  <div className="flex items-center justify-between border-b border-white/15 pb-3 text-[11px] uppercase tracking-[0.22em] text-[#d9b292]">
                    <span>Именное приглашение</span>
                    <span>№ 1209</span>
                  </div>
                  <div className="py-5">
                    <div className="font-cormorant text-4xl italic">
                      {attendance === 'no' ? `Будем скучать, ${firstName}` : firstName}
                    </div>
                    <p className="mt-1.5 text-xs text-[#d6c9bc]">
                      {attendance === 'no'
                        ? 'Спасибо, что сообщили нам заранее.'
                        : attendance === 'pair'
                        ? `Ждём вас вдвоём · 12 сентября 2027 · ${drink}`
                        : `Ждём вас · 12 сентября 2027 · ${drink}`}
                    </p>
                    {song.trim() && attendance !== 'no' && (
                      <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs text-[#f2dfcd]">
                        <Music className="h-3.5 w-3.5 text-[#d99d7c]" />
                        {song}
                      </p>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-dashed border-white/20 pt-4">
                    {attendance !== 'no' && (
                      <button
                        type="button"
                        onClick={downloadIcs}
                        className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full bg-[#e4be9c] px-4 text-xs font-semibold text-[#1f1712]"
                      >
                        <CalendarPlus className="h-3.5 w-3.5" />
                        Сохранить дату
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setSubmitted(false)}
                      className="inline-flex min-h-[42px] items-center rounded-full border border-white/20 px-4 text-xs text-[#efe5d8]"
                    >
                      Изменить ответ
                    </button>
                  </div>
                </motion.div>
              ) : (
                <motion.form
                  key="form"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  onSubmit={handleSubmit}
                  className="space-y-4"
                  noValidate
                >
                  <div className={`grid gap-4 ${compact ? 'grid-cols-1' : 'grid-cols-2'}`}>
                    <div>
                      <label className="block text-xs font-semibold text-[#6b5a4e]">
                        Ваше имя
                      </label>
                      <input
                        type="text"
                        value={guestName}
                        onChange={(e) => {
                          setGuestName(e.target.value);
                          if (nameError) setNameError('');
                        }}
                        placeholder="Например, Алиса"
                        className="mt-1.5 min-h-[46px] w-full rounded-xl border border-[#cfc0ac] bg-[#f7f2ea] px-4 text-sm text-[#231b16] outline-none focus:border-[#b55f40]"
                      />
                      {nameError && (
                        <p className="mt-1 text-xs font-medium text-[#b55f40]">{nameError}</p>
                      )}
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#6b5a4e]">
                        Напиток
                      </label>
                      <select
                        value={drink}
                        onChange={(e) => setDrink(e.target.value)}
                        className="mt-1.5 min-h-[46px] w-full rounded-xl border border-[#cfc0ac] bg-[#f7f2ea] px-4 text-sm text-[#231b16] outline-none focus:border-[#b55f40]"
                      >
                        <option>Шампанское</option>
                        <option>Белое вино</option>
                        <option>Красное вино</option>
                        <option>Безалкогольное</option>
                      </select>
                    </div>
                  </div>

                  <div className={`grid gap-2 ${compact ? 'grid-cols-1' : 'grid-cols-3'}`}>
                    {[
                      { v: 'yes' as const, label: 'Да, приду' },
                      { v: 'pair' as const, label: 'Приду с парой' },
                      { v: 'no' as const, label: 'Не смогу' },
                    ].map((opt) => (
                      <button
                        key={opt.v}
                        type="button"
                        onClick={() => setAttendance(opt.v)}
                        className={`min-h-[46px] rounded-xl border px-4 text-sm font-medium transition ${
                          attendance === opt.v
                            ? 'border-[#b55f40] bg-[#f4ddd2] text-[#1f1712]'
                            : 'border-[#dcd0bf] bg-white text-[#5d4d42]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#6b5a4e]">
                      Трек, под который вы точно пойдёте танцевать
                    </label>
                    <input
                      type="text"
                      value={song}
                      onChange={(e) => setSong(e.target.value)}
                      placeholder="Исполнитель — песня"
                      className="mt-1.5 min-h-[46px] w-full rounded-xl border border-[#cfc0ac] bg-[#f7f2ea] px-4 text-sm text-[#231b16] outline-none focus:border-[#b55f40]"
                    />
                  </div>

                  <button
                    type="submit"
                    className="inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-full bg-[#231b16] px-6 text-sm font-medium text-[#faf5ee] transition hover:bg-[#b55f40] active:scale-[0.98]"
                  >
                    <Heart className="h-4 w-4" />
                    Получить пригласительный
                  </button>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </div>
      </section>

      <footer className="border-t border-[#dfd2c0] px-5 py-7 text-center text-xs text-[#7b6b5e]">
        Концепт приглашения ·{' '}
        <a
          href="https://t.me/wsakito"
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold text-[#231b16] underline"
        >
          Sakito (@wsakito)
        </a>
      </footer>
    </div>
  );
};
