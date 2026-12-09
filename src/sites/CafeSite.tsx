import React, { useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Float, Sparkles } from '@react-three/drei';
import { AnimatePresence, motion } from 'framer-motion';
import * as THREE from 'three';
import {
  Check,
  Coffee,
  Copy,
  MapPin,
  Minus,
  Plus,
  ShoppingBag,
  X,
} from 'lucide-react';
import { WebGLErrorBoundary } from '../components/three/WebGLErrorBoundary';
import { useScopedScroll, useScrollProgress } from '../hooks/useSiteScroll';
import type { InnerSiteProps } from './WeddingSite';

function CafeEspressoMesh() {
  const groupRef = useRef<THREE.Group>(null);
  const beansRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (groupRef.current) {
      groupRef.current.rotation.y = THREE.MathUtils.damp(
        groupRef.current.rotation.y,
        t * 0.25 + state.pointer.x * 0.55,
        3,
        delta
      );
      groupRef.current.rotation.x = THREE.MathUtils.damp(
        groupRef.current.rotation.x,
        0.22 - state.pointer.y * 0.35,
        3,
        delta
      );
    }
    if (beansRef.current) {
      beansRef.current.rotation.y -= delta * 0.45;
      beansRef.current.rotation.z = Math.sin(t * 0.8) * 0.12;
    }
  });

  const beanPositions: [number, number, number][] = [
    [-1.35, 0.55, 0.3],
    [1.3, 0.72, -0.2],
    [1.15, -0.45, 0.55],
    [-1.1, -0.5, -0.45],
    [0.15, 1.25, -0.35],
  ];

  return (
    <group ref={groupRef}>
      <Float speed={1.7} rotationIntensity={0.18} floatIntensity={0.35}>
        <mesh position={[0, -0.78, 0]}>
          <cylinderGeometry args={[1.38, 1.05, 0.14, 48]} />
          <meshPhysicalMaterial
            color="#f0e4d6"
            roughness={0.22}
            metalness={0.05}
            clearcoat={0.85}
          />
        </mesh>

        <mesh position={[0, -0.05, 0]}>
          <cylinderGeometry args={[0.88, 0.68, 1.32, 48]} />
          <meshPhysicalMaterial
            color="#342117"
            roughness={0.26}
            metalness={0.12}
            clearcoat={0.75}
            clearcoatRoughness={0.18}
          />
        </mesh>

        <mesh position={[0, 0.61, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.88, 0.025, 16, 64]} />
          <meshStandardMaterial color="#e2a85c" metalness={0.88} roughness={0.2} />
        </mesh>

        <mesh position={[0, 0.54, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.82, 48]} />
          <meshStandardMaterial
            color="#9c6230"
            emissive="#4a2810"
            emissiveIntensity={0.35}
            roughness={0.18}
          />
        </mesh>

        <mesh position={[0.92, -0.02, 0]} rotation={[0, 0, -Math.PI / 2]}>
          <torusGeometry args={[0.36, 0.085, 20, 48, Math.PI]} />
          <meshPhysicalMaterial color="#342117" roughness={0.26} clearcoat={0.75} />
        </mesh>

        <group ref={beansRef}>
          {beanPositions.map((pos, idx) => (
            <mesh
              key={idx}
              position={pos}
              rotation={[idx * 0.7, idx * 1.1, idx * 0.4]}
              scale={[1, 0.65, 0.72]}
            >
              <sphereGeometry args={[0.19, 18, 18]} />
              <meshStandardMaterial color="#4d2c19" roughness={0.42} metalness={0.15} />
            </mesh>
          ))}
        </group>
      </Float>
    </group>
  );
}

interface MenuItem {
  id: string;
  name: string;
  price: number;
  volume: string;
  tag: string;
  desc: string;
  photo: string;
  supportsMilk?: boolean;
}

const MENU: Record<'coffee' | 'other' | 'food', MenuItem[]> = {
  coffee: [
    {
      id: 'esp',
      name: 'Эспрессо',
      price: 160,
      volume: '60 мл',
      tag: 'Классика',
      desc: 'Бразилия и Эфиопия · тёмный шоколад и спелые ягоды',
      photo: './assets/images/cafe-bar.jpg',
    },
    {
      id: 'flat',
      name: 'Флэт уайт',
      price: 260,
      volume: '250 мл',
      tag: 'Хит',
      desc: 'Двойной эспрессо и бархатная молочная текстура',
      photo: './assets/images/menu-flatwhite.jpg',
      supportsMilk: true,
    },
    {
      id: 'raf',
      name: 'Раф лаванда',
      price: 320,
      volume: '300 мл',
      tag: 'Авторский',
      desc: 'Нежные сливки и домашний сироп из крымской лаванды',
      photo: './assets/images/menu-raf.jpg',
      supportsMilk: true,
    },
    {
      id: 'filter',
      name: 'Фильтр дня · Эфиопия',
      price: 220,
      volume: '300 мл',
      tag: 'V60',
      desc: 'Бергамот, белый персик и чистый вкус чёрного чая',
      photo: './assets/images/menu-filter.jpg',
    },
  ],
  other: [
    {
      id: 'cocoa',
      name: 'Какао',
      price: 240,
      volume: '300 мл',
      tag: 'Тёплый',
      desc: 'Тёмный бельгийский шоколад и густая пенка',
      photo: './assets/images/menu-cocoa.jpg',
      supportsMilk: true,
    },
    {
      id: 'matcha',
      name: 'Матча латте',
      price: 310,
      volume: '280 мл',
      tag: 'Удзи',
      desc: 'Церемониальная японская матча и мягкий травяной шлейф',
      photo: './assets/images/menu-matcha.jpg',
      supportsMilk: true,
    },
    {
      id: 'tea',
      name: 'Чай с облепихой',
      price: 210,
      volume: '450 мл',
      tag: 'Чайник',
      desc: 'Свежая ягода, цветочный мёд и веточка розмарина',
      photo: './assets/images/menu-tea.jpg',
    },
  ],
  food: [
    {
      id: 'crois',
      name: 'Круассан',
      price: 180,
      volume: '95 г',
      tag: 'Из печи',
      desc: 'Сливочное масло 82,5% · печём каждое утро в 8:00',
      photo: './assets/images/menu-croissant.jpg',
    },
    {
      id: 'syr',
      name: 'Сырники',
      price: 340,
      volume: '220 г',
      tag: 'Завтрак',
      desc: 'Фермерский творог, сметана и ягодный соус',
      photo: './assets/images/menu-syrniki.jpg',
    },
    {
      id: 'brusk',
      name: 'Брускетта с лососем',
      price: 390,
      volume: '180 г',
      tag: 'Тартин',
      desc: 'Сливочный сыр, хрустящий огурец и свежий укроп',
      photo: './assets/images/menu-bruschetta.jpg',
    },
  ],
};

const MILK_OPTIONS = [
  { id: 'regular', label: 'Классическое', extra: 0 },
  { id: 'oat', label: 'Овсяное +50 ₽', extra: 50 },
  { id: 'coconut', label: 'Кокосовое +60 ₽', extra: 60 },
] as const;

const BEANS = [
  {
    id: 'bean-br',
    name: 'Бразилия Моджиана',
    price: 790,
    notes: 'Фундук и молочный шоколад. Для эспрессо и турки.',
    acidity: 35,
    body: 88,
  },
  {
    id: 'bean-et',
    name: 'Эфиопия Иргачиффе',
    price: 890,
    notes: 'Бергамот и белый персик. Для воронки V60 и фильтра.',
    acidity: 84,
    body: 55,
  },
  {
    id: 'bean-co',
    name: 'Колумбия Уила',
    price: 840,
    notes: 'Карамель и спелая слива. Сбалансированный на каждый день.',
    acidity: 62,
    body: 74,
  },
];

const HOURS_LIST = [
  { day: 1, label: 'Понедельник', open: 8, close: 21 },
  { day: 2, label: 'Вторник', open: 8, close: 21 },
  { day: 3, label: 'Среда', open: 8, close: 21 },
  { day: 4, label: 'Четверг', open: 8, close: 21 },
  { day: 5, label: 'Пятница', open: 8, close: 22 },
  { day: 6, label: 'Суббота', open: 9, close: 22 },
  { day: 0, label: 'Воскресенье', open: 9, close: 20 },
];

export const CafeSite: React.FC<InnerSiteProps> = ({
  compact = false,
  standalone = false,
  onBackToPortfolio,
  enable3D = true,
}) => {
  const { rootRef, scrollToSection } = useScopedScroll();
  const roastRef = useRef<HTMLDivElement>(null);
  const roastP = useScrollProgress(roastRef, 'enter', !enable3D);

  const [tab, setTab] = useState<'coffee' | 'other' | 'food'>('coffee');
  const [milk, setMilk] = useState<(typeof MILK_OPTIONS)[number]['id']>('regular');
  const [cart, setCart] = useState<Record<string, { name: string; price: number; qty: number }>>({});
  const [cartOpen, setCartOpen] = useState(false);
  const [pickup, setPickup] = useState('Через 10 минут');
  const [orderDone, setOrderDone] = useState(false);
  const [copiedAddr, setCopiedAddr] = useState(false);

  const openInfo = useMemo(() => {
    const now = new Date();
    const d = now.getDay();
    const h = now.getHours() + now.getMinutes() / 60;
    const today = HOURS_LIST.find((x) => x.day === d) ?? HOURS_LIST[0];
    const isOpen = h >= today.open && h < today.close;
    const nextDay = HOURS_LIST.find((x) => x.day === (d + 1) % 7) ?? HOURS_LIST[0];
    return {
      day: d,
      isOpen,
      label: isOpen
        ? `Открыто до ${today.close}:00`
        : `Закрыто · откроемся в ${h >= today.close ? nextDay.open : today.open}:00`,
    };
  }, []);

  const addItem = (id: string, name: string, price: number) => {
    setOrderDone(false);
    setCart((prev) => {
      const cur = prev[id];
      return {
        ...prev,
        [id]: { name, price, qty: (cur?.qty ?? 0) + 1 },
      };
    });
  };

  const changeQty = (id: string, delta: number) => {
    setCart((prev) => {
      const cur = prev[id];
      if (!cur) return prev;
      const nextQty = cur.qty + delta;
      if (nextQty <= 0) {
        const copy = { ...prev };
        delete copy[id];
        return copy;
      }
      return { ...prev, [id]: { ...cur, qty: nextQty } };
    });
  };

  const cartEntries = Object.entries(cart);
  const totalCount = cartEntries.reduce((s, [, item]) => s + item.qty, 0);
  const totalPrice = cartEntries.reduce((s, [, item]) => s + item.qty * item.price, 0);

  const handleCopyAddress = async () => {
    try {
      await navigator.clipboard.writeText('Санкт-Петербург, Большой проспект П.С., 12');
    } catch {
      // ignore
    }
    setCopiedAddr(true);
    window.setTimeout(() => setCopiedAddr(false), 2000);
  };

  return (
    <div
      ref={rootRef}
      className="relative min-h-full w-full bg-[#1d130e] text-[#f5ebde] font-golos selection:bg-[#e2a85c]/30 selection:text-[#fff6eb]"
      style={{ paddingBottom: 'calc(72px + env(safe-area-inset-bottom))' }}
    >
      {standalone && onBackToPortfolio && (
        <button
          type="button"
          onClick={onBackToPortfolio}
          className="fixed right-3 top-3 z-40 inline-flex min-h-[42px] items-center rounded-full border border-[#f5ebde]/15 bg-[#1d130e]/85 px-4 text-xs font-semibold text-[#f5ebde] backdrop-blur-md transition hover:bg-[#2c1d16]"
          style={{ top: 'max(12px, env(safe-area-inset-top))' }}
        >
          ← К портфолио Sakito
        </button>
      )}

      {/* HERO WITH 3D ESPRESSO CUP */}
      <header
        className={`relative overflow-hidden ${
          compact ? 'px-5 pb-10 pt-10' : 'px-8 pb-16 pt-14 lg:px-14'
        }`}
      >
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 70% 25%, rgba(226, 168, 92, 0.2), transparent 60%)',
          }}
        />
        <div
          className={`relative mx-auto max-w-5xl ${
            compact ? 'space-y-6' : 'grid grid-cols-12 items-center gap-10'
          }`}
        >
          <div className={compact ? '' : 'col-span-6'}>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#f5ebde]/15 bg-white/[0.04] px-3.5 py-1.5 text-xs text-[#e7d6c3]">
              <span
                className={`h-2 w-2 rounded-full ${
                  openInfo.isOpen ? 'animate-pulse bg-emerald-400' : 'bg-amber-400/60'
                }`}
              />
              {openInfo.label}
            </div>
            <h1
              className={`mt-4 font-alegreya font-bold leading-[0.92] text-[#fff6ea] ${
                compact ? 'text-[4rem]' : 'text-7xl lg:text-[6.25rem]'
              }`}
            >
              Зерно
            </h1>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-[#d7c4b0] sm:text-base">
              Спешелти кофе с собой, фильтр дня и тёплые завтраки на Петроградской.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => scrollToSection('menu')}
                className="inline-flex min-h-[48px] items-center justify-center rounded-full bg-[#e2a85c] px-6 text-sm font-bold text-[#22150e] shadow-lg shadow-[#e2a85c]/20 transition hover:bg-[#f0be7a] active:scale-[0.97]"
              >
                Смотреть меню
              </button>
              <button
                type="button"
                onClick={() => addItem('filter', 'Фильтр дня · Эфиопия', 220)}
                className="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-[#f5ebde]/20 bg-white/[0.04] px-5 text-sm font-semibold text-[#f5ebde] transition hover:bg-white/10 active:scale-[0.97]"
              >
                <Coffee className="h-4 w-4 text-[#e2a85c]" />
                Фильтр дня · 220 ₽
              </button>
            </div>
          </div>

          <div className={compact ? '' : 'col-span-6'}>
            <div className="relative overflow-hidden rounded-3xl border border-[#f5ebde]/12 bg-gradient-to-b from-[#2f2018] to-[#211610] p-5">
              <div className={compact ? 'h-52 w-full' : 'h-64 w-full'}>
                {enable3D ? (
                  <WebGLErrorBoundary fallback={null}>
                    <Canvas
                      dpr={[1, 1.5]}
                      camera={{ position: [0, 0.55, 4.1], fov: 40 }}
                      gl={{ antialias: true, alpha: true }}
                    >
                      <ambientLight intensity={0.65} />
                      <directionalLight position={[4, 6, 4]} intensity={2.1} color="#ffe7c2" />
                      <pointLight position={[-3, 2, 3]} intensity={1.3} color="#e2a85c" />
                      <Environment preset="warehouse" environmentIntensity={0.5} />
                      <CafeEspressoMesh />
                      <Sparkles
                        count={24}
                        scale={[2.2, 2.4, 2]}
                        position={[0, 1.1, 0]}
                        size={2.5}
                        speed={0.45}
                        opacity={0.42}
                        color="#f7dfb8"
                      />
                    </Canvas>
                  </WebGLErrorBoundary>
                ) : (
                  <img
                    src="./assets/images/cafe-bar.jpg"
                    alt="Эспрессо-бар Зерно"
                    className="h-full w-full rounded-2xl object-cover"
                  />
                )}
              </div>

              <div className="mt-2 flex items-end justify-between gap-3 border-t border-[#f5ebde]/12 pt-4">
                <div>
                  <span className="text-[11px] uppercase tracking-widest text-[#b89f86]">
                    Напиток дня
                  </span>
                  <h2 className="font-alegreya text-2xl font-bold text-[#fff6ea]">
                    Фильтр, Эфиопия
                  </h2>
                  <p className="text-xs text-[#cfb9a3]">Бергамот · персик · чёрный чай</p>
                </div>
                <button
                  type="button"
                  onClick={() => addItem('filter', 'Фильтр дня · Эфиопия', 220)}
                  className="inline-flex min-h-[42px] shrink-0 items-center gap-1.5 rounded-full bg-[#e2a85c] px-4 text-xs font-bold text-[#22150e] transition hover:bg-[#f0be7a] active:scale-95"
                >
                  <Plus className="h-3.5 w-3.5" />
                  220 ₽
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* SCROLL-ZOOM EDITORIAL ESPRESSO BAR FEATURE */}
      <section
        ref={roastRef}
        className={compact ? 'px-5 pb-8' : 'px-8 pb-12 lg:px-14'}
      >
        <div
          className="relative mx-auto max-w-5xl overflow-hidden rounded-[28px] border border-[#f5ebde]/15 bg-[#160e0a]"
          style={{
            transform: enable3D ? `scale(${(0.92 + roastP * 0.08).toFixed(3)})` : undefined,
          }}
        >
          <img
            src="./assets/images/cafe-bar.jpg"
            alt="Обжарка и пролив кофе"
            className="h-64 w-full object-cover sm:h-80"
            style={{
              transform: enable3D ? `scale(${(1.18 - roastP * 0.16).toFixed(3)})` : undefined,
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#160e0a] via-[#160e0a]/45 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-4 p-5 sm:p-8">
            <div>
              <span className="text-[11px] uppercase tracking-[0.22em] text-[#e2a85c]">
                Светлая обжарка · каждое утро с 8:00
              </span>
              <h2 className="mt-1 font-alegreya text-3xl font-bold text-[#fff6ea] sm:text-4xl">
                Варим без спешки
              </h2>
            </div>
            <button
              type="button"
              onClick={() => scrollToSection('menu')}
              className="inline-flex min-h-[42px] items-center rounded-full bg-[#f5ebde] px-5 text-xs font-bold text-[#1d130e]"
            >
              Выбрать напиток
            </button>
          </div>
        </div>
      </section>

      {/* INTERACTIVE MENU WITH CART */}
      <section
        data-sec="menu"
        className={`bg-[#261913] ${compact ? 'px-5 py-10' : 'px-8 py-16 lg:px-14'}`}
      >
        <div className="mx-auto max-w-5xl">
          <h2
            className={`font-alegreya font-bold text-[#fff6ea] ${
              compact ? 'text-4xl' : 'text-5xl'
            }`}
          >
            Меню
          </h2>
          <p className="mt-1 text-xs text-[#bfa790]">
            Нажмите «+», чтобы собрать предзаказ с собой без очереди.
          </p>

          <div className="mt-5 grid max-w-md grid-cols-3 rounded-full border border-[#f5ebde]/15 bg-[#1d130e] p-1">
            {(
              [
                { id: 'coffee', label: 'Кофе' },
                { id: 'other', label: 'Не кофе' },
                { id: 'food', label: 'Еда' },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`min-h-[42px] rounded-full text-xs font-semibold transition sm:text-sm ${
                  tab === t.id
                    ? 'bg-[#e2a85c] text-[#22150e]'
                    : 'text-[#ccb7a1] hover:text-white'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {tab !== 'food' && (
            <div className="mt-3 flex flex-wrap items-center gap-1.5">
              <span className="mr-1 text-[11px] text-[#bda690]">Молоко:</span>
              {MILK_OPTIONS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMilk(m.id)}
                  className={`min-h-[32px] rounded-full border px-3 text-[11px] font-semibold transition ${
                    milk === m.id
                      ? 'border-[#e2a85c] bg-[#e2a85c]/20 text-[#ffe6c2]'
                      : 'border-[#f5ebde]/12 bg-[#1d130e]/70 text-[#bfa790] hover:text-white'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          )}

          <AnimatePresence mode="wait">
            <motion.ul
              key={tab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className={`mt-6 grid gap-4 ${compact ? 'grid-cols-1' : 'grid-cols-2'}`}
            >
              {MENU[tab].map((item) => {
                const milkMeta = MILK_OPTIONS.find((m) => m.id === milk) ?? MILK_OPTIONS[0];
                const extra = item.supportsMilk ? milkMeta.extra : 0;
                const finalPrice = item.price + extra;
                const cartKey = item.supportsMilk && milk !== 'regular' ? `${item.id}-${milk}` : item.id;
                const cartName =
                  item.supportsMilk && milk !== 'regular'
                    ? `${item.name} (${milkMeta.label.split(' ')[0].toLowerCase()})`
                    : item.name;
                const qty = cart[cartKey]?.qty ?? 0;

                return (
                  <li
                    key={item.id}
                    className="group overflow-hidden rounded-3xl border border-[#f5ebde]/12 bg-[#1a110c] shadow-lg transition hover:border-[#e2a85c]/45"
                  >
                    {/* Rich Full-Bleed Drink / Food Photo */}
                    <div className="relative h-44 w-full overflow-hidden bg-[#120b08] sm:h-48">
                      <img
                        src={item.photo}
                        alt={item.name}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1a110c] via-[#1a110c]/20 to-black/30" />

                      <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-2">
                        <span className="rounded-full border border-white/15 bg-black/55 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#f7dec0] backdrop-blur-md">
                          {item.tag}
                        </span>
                        <span className="rounded-full bg-black/55 px-2.5 py-1 text-[11px] font-medium text-[#e9d7c3] backdrop-blur-md">
                          {item.volume}
                        </span>
                      </div>

                      <div className="absolute bottom-2.5 left-4 right-4 flex items-end justify-between gap-2">
                        <h3 className="font-alegreya text-2xl font-bold leading-none text-[#fff6ea] drop-shadow sm:text-[1.7rem]">
                          {item.name}
                        </h3>
                        <span className="shrink-0 rounded-full bg-[#e2a85c] px-3 py-1 font-alegreya text-base font-bold text-[#22150e] shadow">
                          {finalPrice} ₽
                        </span>
                      </div>
                    </div>

                    {/* Description + Interactive Add/Qty Bar */}
                    <div className="flex items-center justify-between gap-3 px-4 py-3.5">
                      <p className="text-xs leading-relaxed text-[#cbb6a0]">
                        {item.desc}
                      </p>

                      {qty > 0 ? (
                        <div className="flex shrink-0 items-center gap-1.5 rounded-full border border-[#e2a85c]/50 bg-[#e2a85c]/15 p-1">
                          <button
                            type="button"
                            onClick={() => changeQty(cartKey, -1)}
                            aria-label="Убрать"
                            className="flex h-8 w-8 items-center justify-center rounded-full bg-[#2b1c15] text-[#f5ebde]"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="w-5 text-center text-xs font-bold">{qty}</span>
                          <button
                            type="button"
                            onClick={() => addItem(cartKey, cartName, finalPrice)}
                            aria-label="Добавить"
                            className="flex h-8 w-8 items-center justify-center rounded-full bg-[#e2a85c] text-[#22150e]"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => addItem(cartKey, cartName, finalPrice)}
                          aria-label={`Добавить ${item.name}`}
                          className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full border border-[#e2a85c]/40 bg-[#e2a85c]/10 px-3.5 text-xs font-bold text-[#f4c686] transition hover:bg-[#e2a85c] hover:text-[#22150e] active:scale-95"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          В заказ
                        </button>
                      )}
                    </div>
                  </li>
                );
              })}
            </motion.ul>
          </AnimatePresence>
        </div>
      </section>

      {/* BEANS */}
      <section className={compact ? 'px-5 py-10' : 'px-8 py-16 lg:px-14'}>
        <div className="mx-auto max-w-5xl">
          <h2
            className={`font-alegreya font-bold text-[#fff6ea] ${
              compact ? 'text-4xl' : 'text-5xl'
            }`}
          >
            Зёрна с собой · 250 г
          </h2>
          <div className={`mt-5 grid gap-3 ${compact ? 'grid-cols-1' : 'grid-cols-3'}`}>
            {BEANS.map((b) => (
              <div
                key={b.id}
                className="flex flex-col justify-between rounded-2xl border border-[#f5ebde]/12 bg-[#271a13] p-5"
              >
                <div>
                  <h3 className="font-alegreya text-2xl font-bold text-[#fff5e8]">{b.name}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#cbb6a0]">{b.notes}</p>
                  <div className="mt-4 space-y-2 text-[11px] text-[#b49c85]">
                    <div>
                      <div className="flex justify-between">
                        <span>Кислотность</span>
                        <span>{b.acidity}%</span>
                      </div>
                      <div className="mt-1 h-1 rounded-full bg-white/10">
                        <div
                          className="h-full rounded-full bg-[#e2a85c]"
                          style={{ width: `${b.acidity}%` }}
                        />
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between">
                        <span>Плотность</span>
                        <span>{b.body}%</span>
                      </div>
                      <div className="mt-1 h-1 rounded-full bg-white/10">
                        <div
                          className="h-full rounded-full bg-[#c9884c]"
                          style={{ width: `${b.body}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => addItem(b.id, `${b.name} (250 г)`, b.price)}
                  className="mt-5 inline-flex min-h-[42px] items-center justify-between rounded-xl border border-[#e2a85c]/35 bg-[#e2a85c]/10 px-4 text-xs font-bold text-[#f4c686] transition hover:bg-[#e2a85c] hover:text-[#22150e]"
                >
                  <span>В корзину</span>
                  <span>{b.price} ₽</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* HOURS & ADDRESS */}
      <section className={`bg-[#241812] ${compact ? 'px-5 py-10' : 'px-8 py-16 lg:px-14'}`}>
        <div
          className={`mx-auto max-w-5xl grid gap-6 ${
            compact ? 'grid-cols-1' : 'grid-cols-2 items-start'
          }`}
        >
          <div>
            <h2 className="font-alegreya text-4xl font-bold text-[#fff6ea]">Заходите</h2>
            <ul className="mt-4 divide-y divide-[#f5ebde]/10 text-sm">
              {HOURS_LIST.map((h) => (
                <li
                  key={h.day}
                  className={`flex justify-between py-2.5 ${
                    h.day === openInfo.day
                      ? 'font-bold text-[#e2a85c]'
                      : 'text-[#cbb7a2]'
                  }`}
                >
                  <span>{h.label}</span>
                  <span>
                    {h.open}:00 — {h.close}:00
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <div className="relative overflow-hidden rounded-3xl border border-[#f5ebde]/12 bg-[#1d130e] p-6">
            <img
              src="./assets/images/cafe-bar.jpg"
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-20"
            />
            <div className="relative z-10">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#e2a85c]">
                <MapPin className="h-3.5 w-3.5" />
                Петроградская
              </span>
              <h3 className="mt-2 font-alegreya text-3xl font-bold text-[#fff6ea]">
                Большой проспект П.С., 12
              </h3>
              <p className="mt-2 text-sm text-[#e0cebc]">
                Пять минут от метро. Тёплое окно на улицу, розетки у каждого столика и свежая выпечка.
              </p>
              <div className="mt-5 flex flex-wrap gap-2.5">
                <a
                  href="https://yandex.ru/maps/?text=Санкт-Петербург%20Большой%20проспект%20П.С.%2012"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center rounded-full bg-[#e2a85c] px-5 text-xs font-bold text-[#22150e]"
                >
                  Открыть карту
                </a>
                <button
                  type="button"
                  onClick={handleCopyAddress}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[#f5ebde]/25 bg-black/25 px-4 text-xs font-semibold text-[#f5ebde] backdrop-blur"
                >
                  {copiedAddr ? (
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  {copiedAddr ? 'Скопировано' : 'Скопировать адрес'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-[#f5ebde]/10 px-5 py-7 text-center text-xs text-[#9c846f]">
        Кофейня «Зерно» · концепт{' '}
        <a
          href="https://t.me/wsakito"
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold text-[#f5ebde] underline"
        >
          Sakito (@wsakito)
        </a>
      </footer>

      {/* FLOATING PRE-ORDER BAR */}
      <AnimatePresence>
        {totalCount > 0 && (
          <motion.div
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            className="sticky bottom-3 z-30 mx-auto max-w-md px-4"
          >
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="flex min-h-[54px] w-full items-center justify-between rounded-full bg-[#e2a85c] px-5 text-sm font-bold text-[#22150e] shadow-2xl shadow-black/60 transition hover:bg-[#f0be7a] active:scale-[0.98]"
            >
              <span className="inline-flex items-center gap-2">
                <ShoppingBag className="h-4 w-4" />
                Заказ с собой ({totalCount})
              </span>
              <span>{totalPrice} ₽</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* CART SHEET */}
      <AnimatePresence>
        {cartOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setCartOpen(false)}
            className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-3 backdrop-blur-sm sm:items-center"
          >
            <motion.div
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 40, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-3xl border border-[#f5ebde]/15 bg-[#241812] p-5 text-[#f5ebde] shadow-2xl"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-alegreya text-2xl font-bold">Предзаказ с собой</h3>
                <button
                  type="button"
                  onClick={() => setCartOpen(false)}
                  aria-label="Закрыть корзину"
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {orderDone ? (
                <div className="py-6 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400">
                    <Check className="h-6 w-6" />
                  </div>
                  <h4 className="mt-3 font-alegreya text-2xl font-bold">
                    Бариста уже готовит!
                  </h4>
                  <p className="mt-1 text-xs text-[#cbb6a0]">
                    Заказ №42 будет ждать на стойке ({pickup.toLowerCase()}).
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setCart({});
                      setOrderDone(false);
                      setCartOpen(false);
                    }}
                    className="mt-5 min-h-[44px] rounded-full bg-[#e2a85c] px-6 text-xs font-bold text-[#22150e]"
                  >
                    Отлично
                  </button>
                </div>
              ) : (
                <>
                  <ul className="mt-4 max-h-48 space-y-2 overflow-y-auto">
                    {cartEntries.map(([id, item]) => (
                      <li
                        key={id}
                        className="flex items-center justify-between rounded-xl bg-[#1a110d] px-3 py-2.5 text-xs"
                      >
                        <div>
                          <div className="font-semibold">{item.name}</div>
                          <div className="text-[#bda690]">
                            {item.price * item.qty} ₽
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => changeQty(id, -1)}
                            className="flex h-7 w-7 items-center justify-center rounded-full bg-white/10"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="font-bold">{item.qty}</span>
                          <button
                            type="button"
                            onClick={() => changeQty(id, 1)}
                            className="flex h-7 w-7 items-center justify-center rounded-full bg-[#e2a85c] text-[#22150e]"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-4">
                    <p className="text-[11px] uppercase tracking-wider text-[#b69f88]">
                      Когда заберёте?
                    </p>
                    <div className="mt-2 grid grid-cols-3 gap-1.5">
                      {['Через 10 минут', 'Через 20 минут', 'Через 30 минут'].map((t) => (
                        <button
                          key={t}
                          type="button"
                          onClick={() => setPickup(t)}
                          className={`min-h-[38px] rounded-xl border text-[11px] font-semibold ${
                            pickup === t
                              ? 'border-[#e2a85c] bg-[#e2a85c]/20 text-[#fff6ea]'
                              : 'border-white/10 text-[#bfa790]'
                          }`}
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setOrderDone(true)}
                    className="mt-5 min-h-[48px] w-full rounded-full bg-[#e2a85c] text-sm font-bold text-[#22150e]"
                  >
                    Оформить демо-заказ · {totalPrice} ₽
                  </button>
                </>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
