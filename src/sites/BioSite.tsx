import React, { useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Float } from '@react-three/drei';
import { AnimatePresence, motion } from 'framer-motion';
import * as THREE from 'three';
import {
  ArrowUpRight,
  Check,
  Frame,
  Minus,
  Plus,
  ShoppingBag,
  X,
} from 'lucide-react';
import { WebGLErrorBoundary } from '../components/three/WebGLErrorBoundary';
import { useScopedScroll, useScrollProgress } from '../hooks/useSiteScroll';
import type { InnerSiteProps } from './WeddingSite';

function ArtStudioSculpture() {
  const groupRef = useRef<THREE.Group>(null);
  const knotRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (groupRef.current) {
      groupRef.current.rotation.y = THREE.MathUtils.damp(
        groupRef.current.rotation.y,
        t * 0.32 + state.pointer.x * 0.78,
        3.2,
        delta
      );
      groupRef.current.rotation.x = THREE.MathUtils.damp(
        groupRef.current.rotation.x,
        -state.pointer.y * 0.5,
        3.2,
        delta
      );
    }
    if (knotRef.current) knotRef.current.rotation.z += delta * 0.22;
    if (ringRef.current) ringRef.current.rotation.x = Math.sin(t * 0.8) * 0.4 + 0.9;
  });

  return (
    <group ref={groupRef}>
      <Float speed={2} rotationIntensity={0.32} floatIntensity={0.42}>
        <mesh ref={knotRef} scale={0.76}>
          <torusKnotGeometry args={[0.9, 0.27, 128, 24]} />
          <meshPhysicalMaterial
            color="#e13b22"
            roughness={0.12}
            metalness={0.08}
            clearcoat={1}
            clearcoatRoughness={0.06}
            iridescence={0.4}
          />
        </mesh>

        <mesh ref={ringRef} rotation={[1.1, 0.35, 0]}>
          <torusGeometry args={[1.42, 0.085, 24, 96]} />
          <meshPhysicalMaterial
            color="#1c4be8"
            roughness={0.1}
            transmission={0.45}
            thickness={1}
            clearcoat={1}
          />
        </mesh>

        <mesh position={[-1.3, 0.75, 0.4]}>
          <sphereGeometry args={[0.26, 28, 28]} />
          <meshPhysicalMaterial color="#c7e649" roughness={0.18} clearcoat={0.95} />
        </mesh>

        <mesh position={[1.28, -0.62, 0.35]} rotation={[0.5, 0.6, 0.2]}>
          <boxGeometry args={[0.38, 0.38, 0.38]} />
          <meshStandardMaterial color="#181615" roughness={0.2} metalness={0.75} />
        </mesh>
      </Float>
    </group>
  );
}

type Category = 'all' | 'poster' | 'cover' | 'nature';
type FrameStyle = 'none' | 'oak' | 'black';
type PrintSize = 'A4' | 'A3' | 'A2';

interface PrintItem {
  id: string;
  title: string;
  edition: string;
  category: Exclude<Category, 'all'>;
  desc: string;
  basePrice: number;
  art: React.ReactNode;
}

const PRINTS: PrintItem[] = [
  {
    id: 'sea',
    title: 'Солнце над бухтой',
    edition: '07 / 25',
    category: 'nature',
    desc: 'Тёплая ризография в три краски на плотной хлопковой бумаге 310 г/м².',
    basePrice: 1100,
    art: (
      <svg viewBox="0 0 240 300" className="h-full w-full">
        <rect width="240" height="300" fill="#0f5361" />
        <circle cx="164" cy="92" r="46" fill="#f2b84b" />
        <path d="M0 178 Q60 154 120 178 T240 178 L240 300 L0 300 Z" fill="#187786" />
        <path d="M0 218 Q60 198 120 218 T240 218 L240 300 L0 300 Z" fill="#141210" />
        <path d="M36 250 L118 250" stroke="#f5efe8" strokeWidth="3" strokeLinecap="round" />
        <circle cx="64" cy="78" r="8" fill="#f5efe8" opacity="0.8" />
      </svg>
    ),
  },
  {
    id: 'bauhaus',
    title: 'Ритм и форма №4',
    edition: '11 / 20',
    category: 'poster',
    desc: 'Геометрический постер для гостиной или студии. Чёткие линии и матовый пигмент.',
    basePrice: 1250,
    art: (
      <svg viewBox="0 0 240 300" className="h-full w-full">
        <rect width="240" height="300" fill="#f2e9dc" />
        <path d="M24 24 H136 A112 112 0 0 1 24 136 Z" fill="#e13b22" />
        <circle cx="152" cy="148" r="62" fill="#1c4be8" />
        <rect x="28" y="182" width="110" height="86" rx="16" fill="#141210" />
        <circle cx="176" cy="240" r="28" fill="#c7e649" />
        <line x1="24" y1="162" x2="216" y2="162" stroke="#141210" strokeWidth="4" />
      </svg>
    ),
  },
  {
    id: 'forest',
    title: 'Ночной бор',
    edition: '03 / 15',
    category: 'nature',
    desc: 'Глубокий хвойный контраст и светящийся полумесяц. Тираж подписан вручную.',
    basePrice: 1150,
    art: (
      <svg viewBox="0 0 240 300" className="h-full w-full">
        <rect width="240" height="300" fill="#161413" />
        <circle cx="172" cy="78" r="32" fill="#f5efe8" />
        <circle cx="184" cy="72" r="28" fill="#161413" />
        <polygon points="65,112 18,248 112,248" fill="#3a6345" />
        <polygon points="135,128 84,264 186,264" fill="#558255" />
        <polygon points="196,158 156,264 236,264" fill="#2c4935" />
        <rect y="248" width="240" height="52" fill="#c7e649" opacity="0.88" />
      </svg>
    ),
  },
  {
    id: 'magazine',
    title: 'Обложка «Весна»',
    edition: '09 / 30',
    category: 'cover',
    desc: 'Журнальная иллюстрация про цветущий ботанический сад и городскую архитектуру.',
    basePrice: 1300,
    art: (
      <svg viewBox="0 0 240 300" className="h-full w-full">
        <rect width="240" height="300" fill="#e13b22" />
        <rect x="24" y="28" width="192" height="244" rx="96" fill="#f6efe5" />
        <path d="M120 96 C158 96 176 144 120 202 C64 144 82 96 120 96 Z" fill="#1c4be8" />
        <circle cx="120" cy="144" r="24" fill="#f2b84b" />
        <path d="M120 202 L120 256" stroke="#141210" strokeWidth="5" />
      </svg>
    ),
  },
  {
    id: 'circus',
    title: 'Афиша · Цирк',
    edition: '14 / 25',
    category: 'poster',
    desc: 'Смелая полосатая графика в духе плакатов 60-х годов.',
    basePrice: 1200,
    art: (
      <svg viewBox="0 0 240 300" className="h-full w-full">
        <rect width="240" height="300" fill="#f2b84b" />
        {[0, 48, 96, 144, 192].map((x) => (
          <rect key={x} x={x} y="0" width="24" height="300" fill="#e13b22" opacity="0.92" />
        ))}
        <circle cx="120" cy="150" r="68" fill="#141210" />
        <polygon points="120,98 134,136 174,136 142,158 154,196 120,173 86,196 98,158 66,136 106,136" fill="#f6efe5" />
      </svg>
    ),
  },
  {
    id: 'koi',
    title: 'Тихий пруд',
    edition: '05 / 20',
    category: 'cover',
    desc: 'Концентрические круги на воде и мягкий контраст кобальта и терракоты.',
    basePrice: 1150,
    art: (
      <svg viewBox="0 0 240 300" className="h-full w-full">
        <rect width="240" height="300" fill="#1c4be8" />
        <circle cx="120" cy="150" r="96" fill="none" stroke="#f6efe5" strokeWidth="2" opacity="0.35" />
        <circle cx="120" cy="150" r="64" fill="none" stroke="#f6efe5" strokeWidth="2" opacity="0.6" />
        <circle cx="120" cy="150" r="32" fill="#f6efe5" />
        <path d="M84 96 C106 82 142 94 148 118 C126 118 96 114 84 96 Z" fill="#e13b22" />
        <path d="M156 206 C132 218 96 206 90 182 C114 182 142 188 156 206 Z" fill="#c7e649" />
      </svg>
    ),
  },
];

const SIZE_MULT: Record<PrintSize, number> = { A4: 1, A3: 1.55, A2: 2.25 };
const FRAME_EXTRA: Record<FrameStyle, number> = { none: 0, oak: 1200, black: 1100 };

interface BagItem {
  key: string;
  title: string;
  meta: string;
  price: number;
  qty: number;
}

export const BioSite: React.FC<InnerSiteProps> = ({
  compact = false,
  standalone = false,
  onBackToPortfolio,
  enable3D = true,
}) => {
  const { rootRef, scrollToSection } = useScopedScroll();
  const studioRef = useRef<HTMLDivElement>(null);
  const studioP = useScrollProgress(studioRef, 'enter', !enable3D);

  const [category, setCategory] = useState<Category>('all');
  const [selectedPrint, setSelectedPrint] = useState<PrintItem | null>(null);
  const [size, setSize] = useState<PrintSize>('A3');
  const [frame, setFrame] = useState<FrameStyle>('oak');
  const [bag, setBag] = useState<BagItem[]>([]);
  const [bagOpen, setBagOpen] = useState(false);
  const [orderDone, setOrderDone] = useState(false);

  const [commOpen, setCommOpen] = useState(false);
  const [commType, setCommType] = useState<'Обложка' | 'Упаковка' | 'Айдентика'>('Обложка');
  const [commSent, setCommSent] = useState(false);

  const filtered =
    category === 'all' ? PRINTS : PRINTS.filter((p) => p.category === category);

  const calcPrintPrice = (p: PrintItem, s: PrintSize, f: FrameStyle) =>
    Math.round(p.basePrice * SIZE_MULT[s]) + FRAME_EXTRA[f];

  const addToBag = (p: PrintItem, s: PrintSize, f: FrameStyle) => {
    const frameLabel = f === 'none' ? 'Без рамы' : f === 'oak' ? 'Рама дуб' : 'Чёрная рама';
    const key = `${p.id}-${s}-${f}`;
    const price = calcPrintPrice(p, s, f);
    setOrderDone(false);
    setBag((prev) => {
      const exists = prev.find((i) => i.key === key);
      if (exists) {
        return prev.map((i) => (i.key === key ? { ...i, qty: i.qty + 1 } : i));
      }
      return [...prev, { key, title: p.title, meta: `${s} · ${frameLabel}`, price, qty: 1 }];
    });
    setSelectedPrint(null);
    setBagOpen(true);
  };

  const updateBagQty = (key: string, d: number) => {
    setBag((prev) =>
      prev
        .map((item) => (item.key === key ? { ...item, qty: item.qty + d } : item))
        .filter((item) => item.qty > 0)
    );
  };

  const bagCount = bag.reduce((s, i) => s + i.qty, 0);
  const bagSum = bag.reduce((s, i) => s + i.qty * i.price, 0);

  const commEstimate =
    commType === 'Обложка'
      ? 'от 15 000 ₽ · 5 дней'
      : commType === 'Упаковка'
      ? 'от 22 000 ₽ · 7 дней'
      : 'от 45 000 ₽ · 14 дней';

  const tiltAngle = (1 - studioP) * 9;
  const studioScale = 0.91 + studioP * 0.09;

  return (
    <div
      ref={rootRef}
      className="min-h-full w-full bg-[#f5efe8] text-[#141210] font-golos selection:bg-[#c7e649] selection:text-[#141210]"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      {/* TOP GALLERY HEADER */}
      <header
        className="sticky top-0 z-30 border-b border-[#141210]/12 bg-[#f5efe8]/92 backdrop-blur-xl"
        style={{ paddingTop: standalone ? 'env(safe-area-inset-top)' : undefined }}
      >
        <div
          className={`mx-auto flex min-h-[58px] max-w-5xl items-center justify-between gap-2 ${
            compact ? 'px-4' : 'px-8'
          }`}
        >
          <div className="flex items-center gap-2.5">
            {standalone && onBackToPortfolio && (
              <button
                type="button"
                onClick={onBackToPortfolio}
                className="rounded-full border border-[#141210]/20 px-3 py-1.5 text-xs font-semibold hover:bg-[#141210] hover:text-white"
              >
                ← Sakito
              </button>
            )}
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#e13b22] font-display text-xs font-semibold text-white">
              МЛ
            </span>
            <span className="font-display text-sm font-medium tracking-tight">
              МИРА ЛИС
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setCommSent(false);
                setCommOpen(true);
              }}
              className="hidden min-h-[38px] items-center rounded-full border border-[#141210] px-4 text-xs font-semibold transition hover:bg-[#141210] hover:text-white sm:inline-flex"
            >
              Заказать дизайн
            </button>
            <button
              type="button"
              onClick={() => setBagOpen(true)}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-[#141210] px-4 text-xs font-semibold text-[#f5efe8] transition hover:bg-[#e13b22]"
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              Корзина{bagCount > 0 ? ` (${bagCount})` : ''}
            </button>
          </div>
        </div>
      </header>

      {/* CREATIVE ART-MAGAZINE HERO */}
      <section className={compact ? 'px-4 pb-8 pt-6' : 'px-8 pb-12 pt-10'}>
        <div
          className={`mx-auto max-w-5xl overflow-hidden rounded-[32px] border-[1.5px] border-[#141210] bg-[#fcf8f3] ${
            compact ? 'grid grid-cols-1' : 'grid grid-cols-12'
          }`}
        >
          <div
            className={`flex flex-col justify-between p-6 sm:p-9 ${
              compact ? '' : 'col-span-7 border-r border-[#141210]/15'
            }`}
          >
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-[#c7e649] px-3 py-1 text-[11px] font-bold text-[#141210]">
                Весенний тираж · 2 слота на заказы
              </div>
              <h1
                className={`mt-4 font-display font-medium leading-[0.96] tracking-[-0.04em] text-[#141210] ${
                  compact ? 'text-[2.2rem]' : 'text-5xl'
                }`}
              >
                Магазин принтов и графика
              </h1>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-[#574a42]">
                Лимитированные постеры на хлопковой бумаге с примеркой рамы, обложки журналов и иллюстрация для брендов.
              </p>
            </div>

            <div className="mt-6 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => scrollToSection('catalog')}
                className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-[#e13b22] px-5 text-xs font-bold text-white transition hover:bg-[#141210]"
              >
                Смотреть тираж
                <ArrowUpRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setCommSent(false);
                  setCommOpen(true);
                }}
                className="inline-flex min-h-[46px] items-center rounded-full border-[1.5px] border-[#141210] px-5 text-xs font-bold text-[#141210] transition hover:bg-[#141210] hover:text-white"
              >
                Обсудить проект
              </button>
            </div>
          </div>

          <div
            className={`relative bg-[#141210] ${
              compact ? 'h-56 border-t border-[#141210]' : 'col-span-5 min-h-[310px]'
            }`}
          >
            {enable3D ? (
              <WebGLErrorBoundary fallback={null}>
                <Canvas
                  dpr={[1, 1.5]}
                  camera={{ position: [0, 0, 4.1], fov: 42 }}
                  gl={{ antialias: true, alpha: true }}
                >
                  <ambientLight intensity={0.7} />
                  <directionalLight position={[4, 6, 4]} intensity={2.1} color="#fff5eb" />
                  <pointLight position={[-3, -2, 3]} intensity={1.4} color="#c7e649" />
                  <Environment preset="studio" environmentIntensity={0.6} />
                  <ArtStudioSculpture />
                </Canvas>
              </WebGLErrorBoundary>
            ) : (
              <img
                src="./assets/images/mira-studio.jpg"
                alt="Студия Миры Лис"
                className="h-full w-full object-cover"
              />
            )}
            <div className="pointer-events-none absolute bottom-3 left-3 rounded-full bg-black/55 px-3 py-1 text-[10px] font-medium text-white/90 backdrop-blur">
              Студия Миры Лис · 2026
            </div>
          </div>
        </div>
      </section>

      {/* SCROLL-DRIVEN 3D PERSPECTIVE STUDIO GALLERY REVEAL */}
      <section
        ref={studioRef}
        className={compact ? 'px-4 pb-6' : 'px-8 pb-10'}
        style={{ perspective: '1000px' }}
      >
        <div
          className="relative mx-auto max-w-5xl overflow-hidden rounded-[28px] border-[1.5px] border-[#141210] bg-[#1c1816] text-white shadow-xl"
          style={{
            transform: enable3D
              ? `rotateX(${tiltAngle.toFixed(2)}deg) scale(${studioScale.toFixed(3)})`
              : undefined,
            transformOrigin: 'center bottom',
          }}
        >
          <img
            src="./assets/images/mira-studio.jpg"
            alt="Интерьер мастерской Миры Лис"
            className="h-56 w-full object-cover sm:h-72"
            style={{
              transform: enable3D ? `scale(${(1.16 - studioP * 0.14).toFixed(3)})` : undefined,
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#141210]/90 via-[#141210]/35 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-3 p-5 sm:p-8">
            <div>
              <span className="inline-block rounded-full bg-[#c7e649] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#141210]">
                Хлопковая бумага 310 г/м²
              </span>
              <h2 className="mt-2 font-display text-xl font-medium sm:text-3xl">
                Примерьте раму прямо на сайте
              </h2>
            </div>
            <button
              type="button"
              onClick={() => {
                setSize('A3');
                setFrame('oak');
                setSelectedPrint(PRINTS[0]);
              }}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full bg-white px-4 text-xs font-bold text-[#141210]"
            >
              <Frame className="h-3.5 w-3.5" />
              Примерить раму
            </button>
          </div>
        </div>
      </section>

      {/* INTERACTIVE PRINT SHOP CATALOG */}
      <section
        data-sec="catalog"
        className={compact ? 'px-4 py-6' : 'px-8 py-10'}
      >
        <div className="mx-auto max-w-5xl">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-2xl font-medium tracking-[-0.03em] sm:text-3xl">
              Принты в наличии
            </h2>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'all', label: 'Все' },
                  { id: 'poster', label: 'Постеры' },
                  { id: 'cover', label: 'Обложки' },
                  { id: 'nature', label: 'Природа' },
                ] as const
              ).map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setCategory(c.id)}
                  className={`min-h-[36px] rounded-full border px-3.5 text-xs font-semibold transition ${
                    category === c.id
                      ? 'border-[#141210] bg-[#141210] text-white'
                      : 'border-[#141210]/20 bg-white text-[#141210] hover:border-[#141210]'
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>

          <div
            className={`mt-6 grid gap-4 ${
              compact ? 'grid-cols-2' : 'grid-cols-3'
            }`}
          >
            {filtered.map((item) => (
              <motion.article
                key={item.id}
                layout
                whileHover={{ y: -4 }}
                onClick={() => {
                  setSize('A3');
                  setFrame('oak');
                  setSelectedPrint(item);
                }}
                className="group cursor-pointer overflow-hidden rounded-2xl border border-[#141210]/15 bg-[#fcf8f3] p-2.5 transition hover:border-[#141210]"
              >
                <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-[#ebe3d8]">
                  {item.art}
                  <span className="absolute left-2 top-2 rounded-full bg-black/55 px-2 py-0.5 text-[10px] font-semibold text-white backdrop-blur">
                    {item.edition}
                  </span>
                </div>
                <div className="mt-2.5 px-1">
                  <h3 className="truncate text-sm font-bold text-[#141210]">
                    {item.title}
                  </h3>
                  <div className="mt-1 flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#e13b22]">
                      от {item.basePrice} ₽
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] text-[#6a5c54] group-hover:text-[#141210]">
                      <Frame className="h-3 w-3" />
                      Рама
                    </span>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {/* STUDIO LINKS STRIP */}
      <section className={compact ? 'px-4 py-8' : 'px-8 py-12'}>
        <div
          className={`mx-auto max-w-5xl grid gap-3 ${
            compact ? 'grid-cols-1' : 'grid-cols-3'
          }`}
        >
          <button
            type="button"
            onClick={() => {
              setCommSent(false);
              setCommOpen(true);
            }}
            className="flex items-center justify-between rounded-2xl border-[1.5px] border-[#141210] bg-[#c7e649] p-5 text-left transition hover:-translate-y-0.5"
          >
            <div>
              <div className="font-bold">Заказать иллюстрацию</div>
              <div className="text-xs text-[#141210]/75">Калькулятор сроков и цен</div>
            </div>
            <ArrowUpRight className="h-5 w-5" />
          </button>

          <a
            href="https://t.me/wsakito"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between rounded-2xl border-[1.5px] border-[#141210] bg-[#fcf8f3] p-5 text-left transition hover:bg-[#141210] hover:text-white"
          >
            <div>
              <div className="font-bold">Канал в Telegram</div>
              <div className="text-xs opacity-70">Скетчи, печать и бэкстейдж</div>
            </div>
            <ArrowUpRight className="h-5 w-5" />
          </a>

          <button
            type="button"
            onClick={() => setBagOpen(true)}
            className="flex items-center justify-between rounded-2xl border-[1.5px] border-[#141210] bg-[#1c4be8] p-5 text-left text-white transition hover:-translate-y-0.5"
          >
            <div>
              <div className="font-bold">Корзина принтов</div>
              <div className="text-xs text-white/80">
                {bagCount > 0 ? `${bagCount} шт. · ${bagSum} ₽` : 'Доставка по РФ в тубусе'}
              </div>
            </div>
            <ShoppingBag className="h-5 w-5" />
          </button>
        </div>
      </section>

      <footer className="border-t border-[#141210]/12 px-5 py-7 text-center text-xs text-[#6e5f57]">
        Магазин Миры Лис · концепт{' '}
        <a
          href="https://t.me/wsakito"
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold text-[#141210] underline"
        >
          Sakito (@wsakito)
        </a>
      </footer>

      {/* LIVE WALL-FRAME LIGHTBOX */}
      <AnimatePresence>
        {selectedPrint && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedPrint(null)}
            className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-3 backdrop-blur-sm sm:items-center"
          >
            <motion.div
              initial={{ y: 36, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 36, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg overflow-hidden rounded-3xl bg-[#fcf8f3] text-[#141210] shadow-2xl"
            >
              <div className="relative flex items-center justify-center overflow-hidden bg-[#e5ddd2] p-6">
                <img
                  src="./assets/images/mira-studio.jpg"
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-30"
                />
                <button
                  type="button"
                  onClick={() => setSelectedPrint(null)}
                  aria-label="Закрыть просмотр работы"
                  className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-black/55 text-white"
                >
                  <X className="h-4 w-4" />
                </button>

                <div
                  className={`relative z-10 transition-all duration-300 ${
                    size === 'A4' ? 'w-36' : size === 'A3' ? 'w-44' : 'w-52'
                  } ${
                    frame === 'oak'
                      ? 'rounded-sm border-[10px] border-[#b78958] bg-white p-2.5 shadow-2xl'
                      : frame === 'black'
                      ? 'rounded-sm border-[10px] border-[#181716] bg-white p-2.5 shadow-2xl'
                      : 'shadow-xl'
                  }`}
                >
                  <div className="aspect-[4/5] overflow-hidden">{selectedPrint.art}</div>
                </div>
              </div>

              <div className="p-5">
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="font-display text-xl font-medium">
                    {selectedPrint.title}
                  </h3>
                  <span className="text-xs font-semibold text-[#7b6c63]">
                    Тираж {selectedPrint.edition}
                  </span>
                </div>
                <p className="mt-1 text-xs text-[#64564e]">{selectedPrint.desc}</p>

                <div className="mt-4">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#78685f]">
                    Оформление
                  </span>
                  <div className="mt-1.5 grid grid-cols-3 gap-1.5">
                    {(
                      [
                        { id: 'none', label: 'Без рамы' },
                        { id: 'oak', label: 'Дуб (+1200)' },
                        { id: 'black', label: 'Чёрная (+1100)' },
                      ] as const
                    ).map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setFrame(f.id)}
                        className={`min-h-[38px] rounded-xl border text-xs font-semibold ${
                          frame === f.id
                            ? 'border-[#141210] bg-[#141210] text-white'
                            : 'border-[#d6c9bd] bg-white text-[#473c35]'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mt-3">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#78685f]">
                    Формат
                  </span>
                  <div className="mt-1.5 grid grid-cols-3 gap-1.5">
                    {(['A4', 'A3', 'A2'] as const).map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => setSize(sz)}
                        className={`min-h-[38px] rounded-xl border text-xs font-semibold ${
                          size === sz
                            ? 'border-[#e13b22] bg-[#e13b22]/10 text-[#e13b22]'
                            : 'border-[#d6c9bd] bg-white text-[#473c35]'
                        }`}
                      >
                        {sz}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => addToBag(selectedPrint, size, frame)}
                  className="mt-4 min-h-[48px] w-full rounded-full bg-[#e13b22] text-sm font-bold text-white transition hover:bg-[#141210]"
                >
                  В корзину · {calcPrintPrice(selectedPrint, size, frame).toLocaleString('ru-RU')} ₽
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* SHOPPING BAG SHEET */}
      <AnimatePresence>
        {bagOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setBagOpen(false)}
            className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-3 backdrop-blur-sm sm:items-center"
          >
            <motion.div
              initial={{ y: 36, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 36, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-3xl bg-[#fcf8f3] p-5 text-[#141210] shadow-2xl"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-medium">Корзина принтов</h3>
                <button
                  type="button"
                  onClick={() => setBagOpen(false)}
                  aria-label="Закрыть корзину"
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-[#ece3d9]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {orderDone ? (
                <div className="py-6 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#c7e649] text-[#141210]">
                    <Check className="h-6 w-6" />
                  </div>
                  <h4 className="mt-3 font-display text-lg font-medium">
                    Заказ оформлен
                  </h4>
                  <p className="mt-1 text-xs text-[#64564e]">
                    Упакуем в защитный тубус и отправим трек (демо).
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setBag([]);
                      setOrderDone(false);
                      setBagOpen(false);
                    }}
                    className="mt-4 min-h-[42px] rounded-full bg-[#141210] px-6 text-xs font-bold text-white"
                  >
                    Готово
                  </button>
                </div>
              ) : bag.length === 0 ? (
                <p className="py-8 text-center text-sm text-[#76685f]">
                  Пока пусто — нажмите на любой постер, чтобы примерить раму и добавить его.
                </p>
              ) : (
                <>
                  <ul className="mt-4 max-h-52 space-y-2 overflow-y-auto">
                    {bag.map((item) => (
                      <li
                        key={item.key}
                        className="flex items-center justify-between rounded-2xl bg-[#f1e9df] px-3.5 py-2.5 text-xs"
                      >
                        <div>
                          <div className="font-bold">{item.title}</div>
                          <div className="text-[#6d5f57]">
                            {item.meta} · {(item.price * item.qty).toLocaleString('ru-RU')} ₽
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => updateBagQty(item.key, -1)}
                            aria-label="Уменьшить"
                            className="flex h-7 w-7 items-center justify-center rounded-full bg-white"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="font-bold">{item.qty}</span>
                          <button
                            type="button"
                            onClick={() => updateBagQty(item.key, 1)}
                            aria-label="Увеличить"
                            className="flex h-7 w-7 items-center justify-center rounded-full bg-[#141210] text-white"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                  <button
                    type="button"
                    onClick={() => setOrderDone(true)}
                    className="mt-4 min-h-[48px] w-full rounded-full bg-[#e13b22] text-sm font-bold text-white"
                  >
                    Оформить заказ · {bagSum.toLocaleString('ru-RU')} ₽
                  </button>
                </>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* COMMISSION CALCULATOR SHEET */}
      <AnimatePresence>
        {commOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setCommOpen(false)}
            className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-3 backdrop-blur-sm sm:items-center"
          >
            <motion.div
              initial={{ y: 36, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 36, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-3xl bg-[#fcf8f3] p-5 text-[#141210] shadow-2xl"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-medium">Заказать дизайн</h3>
                <button
                  type="button"
                  onClick={() => setCommOpen(false)}
                  aria-label="Закрыть окно"
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-[#ece3d9]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="mt-4 grid grid-cols-3 gap-2">
                {(['Обложка', 'Упаковка', 'Айдентика'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setCommType(t)}
                    className={`min-h-[42px] rounded-xl border text-xs font-bold ${
                      commType === t
                        ? 'border-[#141210] bg-[#141210] text-white'
                        : 'border-[#d8cabd] bg-white text-[#4f423b]'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
              <div className="mt-4 rounded-2xl bg-[#efe6dc] p-4">
                <div className="text-xs text-[#6f6057]">Ориентир</div>
                <div className="mt-1 text-base font-bold">{commEstimate}</div>
              </div>
              {commSent ? (
                <div className="mt-4 flex items-center gap-2 rounded-2xl bg-[#c7e649]/50 p-3.5 text-xs font-bold">
                  <Check className="h-4 w-4" />
                  Заявка на «{commType}» принята (демо).
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setCommSent(true)}
                  className="mt-4 min-h-[48px] w-full rounded-full bg-[#e13b22] text-sm font-bold text-white"
                >
                  Забронировать слот
                </button>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
