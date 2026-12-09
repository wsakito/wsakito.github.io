import React, { useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, Line, Sparkles } from '@react-three/drei';
import { AnimatePresence, motion } from 'framer-motion';
import * as THREE from 'three';
import {
  ArrowRight,
  Calculator,
  CheckCircle2,
  Clock,
  Menu,
  Package,
  Phone,
  ShieldCheck,
  Truck,
  X,
} from 'lucide-react';
import { WebGLErrorBoundary } from '../components/three/WebGLErrorBoundary';
import type { InnerSiteProps } from './WeddingSite';

const ROUTE_CURVE = new THREE.CatmullRomCurve3([
  new THREE.Vector3(-1.8, -0.75, 0.25), // Санкт-Петербург
  new THREE.Vector3(-0.7, -0.05, 0.55), // Приозерск
  new THREE.Vector3(0.25, 0.15, 0.2),   // Сортавала
  new THREE.Vector3(1.15, 0.65, -0.05), // Олонец / трасса
  new THREE.Vector3(1.85, 0.9, -0.3),   // Петрозаводск
]);

const CITY_NODES = [
  { pos: [-1.8, -0.75, 0.25] as [number, number, number], size: 0.12 },
  { pos: [0.25, 0.15, 0.2] as [number, number, number], size: 0.095 },
  { pos: [1.85, 0.9, -0.3] as [number, number, number], size: 0.12 },
];

function LogisticsMapMesh() {
  const groupRef = useRef<THREE.Group>(null);
  const pulseRef = useRef<THREE.Mesh>(null);
  const cargoRef = useRef<THREE.Mesh>(null);

  const curvePoints = useMemo(
    () => ROUTE_CURVE.getPoints(64).map((p) => [p.x, p.y, p.z] as [number, number, number]),
    []
  );

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (groupRef.current) {
      groupRef.current.rotation.y = THREE.MathUtils.damp(
        groupRef.current.rotation.y,
        -0.25 + state.pointer.x * 0.42 + Math.sin(t * 0.35) * 0.08,
        3,
        delta
      );
      groupRef.current.rotation.x = THREE.MathUtils.damp(
        groupRef.current.rotation.x,
        0.38 - state.pointer.y * 0.25,
        3,
        delta
      );
    }

    if (cargoRef.current) {
      const u = (t * 0.18) % 1;
      const pt = ROUTE_CURVE.getPointAt(u);
      cargoRef.current.position.copy(pt);
    }

    if (pulseRef.current) {
      const s = 1 + ((t * 1.1) % 1.4);
      pulseRef.current.scale.setScalar(s);
      const mat = pulseRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = Math.max(0, 0.65 - ((t * 1.1) % 1.4) * 0.45);
    }
  });

  return (
    <group ref={groupRef}>
      <Float speed={1.2} rotationIntensity={0.08} floatIntensity={0.18}>
        {/* Holographic base terrain grid */}
        <gridHelper
          args={[6.2, 16, '#2563eb', '#172a4f']}
          position={[0, -1.15, 0]}
          rotation={[0, 0.2, 0]}
        />

        {/* Secondary translucent platform */}
        <mesh position={[0, -1.18, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[6.2, 6.2]} />
          <meshBasicMaterial color="#0b1b38" transparent opacity={0.55} />
        </mesh>

        {/* Glowing amber primary logistics trajectory */}
        <Line points={curvePoints} color="#f59e0b" lineWidth={3} />

        {/* Secondary feeder route */}
        <Line
          points={[
            [-1.8, -0.75, 0.25],
            [-1.3, 0.35, -0.8],
            [0.25, 0.15, 0.2],
          ]}
          color="#38bdf8"
          lineWidth={1.5}
          transparent
          opacity={0.55}
        />

        {/* City hubs with vertical holographic pillars */}
        {CITY_NODES.map((city, i) => (
          <group key={i} position={city.pos}>
            <mesh>
              <sphereGeometry args={[city.size, 20, 20]} />
              <meshStandardMaterial
                color="#e0f2fe"
                emissive="#38bdf8"
                emissiveIntensity={1.4}
              />
            </mesh>
            <Line
              points={[
                [0, 0, 0],
                [0, -1.15 - city.pos[1], 0],
              ]}
              color="#38bdf8"
              lineWidth={1}
              transparent
              opacity={0.45}
            />
          </group>
        ))}

        {/* Expanding arrival beacon at Petrozavodsk */}
        <mesh
          ref={pulseRef}
          position={[1.85, 0.9, -0.3]}
          rotation={[Math.PI / 2, 0, 0]}
        >
          <ringGeometry args={[0.14, 0.2, 32]} />
          <meshBasicMaterial
            color="#f59e0b"
            transparent
            opacity={0.5}
            side={THREE.DoubleSide}
          />
        </mesh>

        {/* Live Moving Cargo Light Pulse */}
        <mesh ref={cargoRef}>
          <sphereGeometry args={[0.13, 20, 20]} />
          <meshStandardMaterial
            color="#fef3c7"
            emissive="#f59e0b"
            emissiveIntensity={2.2}
          />
        </mesh>
      </Float>
    </group>
  );
}

const ROUTES = [
  { id: 'ptz', label: 'СПб ↔ Петрозаводск', base: 14500, perPallet: 1850, hours: 10 },
  { id: 'srt', label: 'СПб ↔ Сортавала', base: 11200, perPallet: 1450, hours: 7 },
  { id: 'vbg', label: 'СПб ↔ Выборг', base: 8400, perPallet: 1100, hours: 4 },
  { id: 'szfo', label: 'СЗФО (индивидуальный)', base: 18900, perPallet: 2200, hours: 18 },
];

const SERVICES_TABS = [
  {
    id: 'freight',
    label: 'Перевозки',
    title: 'Ежедневные рейсы без срывов',
    desc: 'Фуры 20 т, газели и сборные отправки от 1 паллеты. Забираем от двери и отслеживаем по GPS.',
    points: [
      'Отдельная машина или сборный груз от 1 паллеты',
      'Подача транспорта в день заявки по СПб и ЛО',
      'GPS-трекинг и фотоотчёт при выгрузке',
    ],
  },
  {
    id: 'warehouse',
    label: 'Склад',
    title: 'Тёплый хаб класса А в Шушарах',
    desc: 'Ответственное хранение, паллетирование, кросс-докинг и отгрузка по графику маркетплейсов.',
    points: [
      'Температурный контроль и 24/7 видеонаблюдение',
      'Комплектация и маркировка заказов за 2 часа',
      'Отгрузка в день поступления заявки',
    ],
  },
  {
    id: 'customs',
    label: 'Таможня',
    title: 'Оформление ВЭД под ключ',
    desc: 'Берём на себя декларации, сертификацию и общение с инспекторами на границе.',
    points: [
      'Электронное декларирование и подбор кодов ТН ВЭД',
      'Сертификаты соответствия и разрешения',
      'Персональный декларант на всём маршруте',
    ],
  },
];

export const CompanySite: React.FC<InnerSiteProps> = ({
  compact = false,
  standalone = false,
  onBackToPortfolio,
  enable3D = true,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState(0);
  const [routeId, setRouteId] = useState('ptz');
  const [pallets, setPallets] = useState(4);
  const [express, setExpress] = useState(false);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [comment, setComment] = useState('');
  const [errors, setErrors] = useState<{ name?: string; phone?: string }>({});
  const [sent, setSent] = useState(false);

  const selectedRoute = ROUTES.find((r) => r.id === routeId) ?? ROUTES[0];
  const calcPrice = Math.round(
    (selectedRoute.base + pallets * selectedRoute.perPallet) * (express ? 1.25 : 1)
  );
  const calcHours = Math.max(3, Math.round(selectedRoute.hours * (express ? 0.72 : 1)));

  const applyCalculation = () => {
    setComment(
      `Маршрут: ${selectedRoute.label}, объём: ${pallets} палл., тариф: ${
        express ? 'Экспресс' : 'Стандарт'
      } (~${calcPrice.toLocaleString('ru-RU')} ₽)`
    );
    document.getElementById('company-contact')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErr: { name?: string; phone?: string } = {};
    if (!name.trim()) nextErr.name = 'Напишите ваше имя.';
    if (phone.replace(/\D/g, '').length < 10)
      nextErr.phone = 'Укажите корректный номер телефона.';
    if (Object.keys(nextErr).length > 0) {
      setErrors(nextErr);
      return;
    }
    setErrors({});
    setSent(true);
  };

  return (
    <div
      className="min-h-full w-full bg-[#f3f6fb] text-[#0f172a] font-manrope selection:bg-blue-200 selection:text-slate-900"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      {/* STICKY HEADER */}
      <header
        className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/85 backdrop-blur-xl"
        style={{ paddingTop: standalone ? 'env(safe-area-inset-top)' : undefined }}
      >
        <div
          className={`mx-auto flex min-h-[60px] max-w-6xl items-center justify-between gap-3 ${
            compact ? 'px-4' : 'px-8'
          }`}
        >
          <a href="#company-top" className="flex items-center gap-2.5 font-extrabold tracking-tight text-slate-900">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white shadow-md shadow-blue-600/30">
              <Truck className="h-4 w-4" />
            </span>
            <span className="text-sm sm:text-base">Ладога Логистик</span>
          </a>

          {compact ? (
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label="Меню"
              className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-800"
            >
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          ) : (
            <div className="flex items-center gap-6 text-sm font-medium text-slate-600">
              <a href="#company-calc" className="transition hover:text-blue-600">
                Калькулятор
              </a>
              <a href="#company-services" className="transition hover:text-blue-600">
                Услуги
              </a>
              <a href="#company-order" className="transition hover:text-blue-600">
                Этапы
              </a>
              {standalone && onBackToPortfolio && (
                <button
                  type="button"
                  onClick={onBackToPortfolio}
                  className="text-slate-500 transition hover:text-slate-900"
                >
                  ← Портфолио Sakito
                </button>
              )}
              <a
                href="#company-contact"
                className="inline-flex min-h-[40px] items-center rounded-xl bg-blue-600 px-4 text-xs font-semibold text-white shadow-sm transition hover:bg-blue-700"
              >
                Рассчитать рейс
              </a>
            </div>
          )}
        </div>

        <AnimatePresence>
          {compact && menuOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden border-t border-slate-200 bg-white px-4 pb-4"
            >
              <div className="flex flex-col divide-y divide-slate-100 text-sm font-semibold text-slate-800">
                {[
                  { href: '#company-calc', label: 'Калькулятор тарифа' },
                  { href: '#company-services', label: 'Услуги' },
                  { href: '#company-order', label: 'Как заказать' },
                  { href: '#company-contact', label: 'Контакты и заявка' },
                ].map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={() => setMenuOpen(false)}
                    className="flex min-h-[48px] items-center justify-between"
                  >
                    {link.label}
                    <ArrowRight className="h-4 w-4 text-slate-400" />
                  </a>
                ))}
                {standalone && onBackToPortfolio && (
                  <button
                    type="button"
                    onClick={onBackToPortfolio}
                    className="flex min-h-[48px] items-center text-blue-600"
                  >
                    ← К портфолио Sakito
                  </button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* DARK TECH 3D HERO */}
      <section
        id="company-top"
        className={`relative overflow-hidden bg-[#09152b] text-white ${
          compact ? 'px-4 py-9' : 'px-8 py-16 lg:px-14'
        }`}
      >
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 75% 30%, rgba(56, 189, 248, 0.2), transparent 55%), radial-gradient(circle at 20% 80%, rgba(245, 158, 11, 0.14), transparent 50%)',
          }}
        />
        <div
          className={`relative mx-auto max-w-6xl ${
            compact ? 'space-y-6' : 'grid grid-cols-12 items-center gap-10'
          }`}
        >
          <div className={compact ? '' : 'col-span-6'}>
            <div className="inline-flex items-center gap-2 rounded-full border border-sky-400/25 bg-sky-500/10 px-3 py-1 text-xs font-semibold text-sky-300">
              <span className="h-2 w-2 animate-pulse rounded-full bg-amber-400" />
              Ежедневные рейсы · СПб — Карелия — ЛО
            </div>
            <h1
              className={`mt-4 font-extrabold leading-[1.03] tracking-tight ${
                compact ? 'text-[2.1rem]' : 'text-5xl'
              }`}
            >
              Грузы по Северо‑Западу за сутки
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
              Перевозим, храним и оформляем грузы между Петербургом, Сортавалой и Петрозаводском с онлайн-контролем.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href="#company-calc"
                className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl bg-amber-500 px-5 text-sm font-bold text-slate-950 shadow-lg shadow-amber-500/25 transition hover:bg-amber-400 sm:flex-none"
              >
                <Calculator className="h-4 w-4" />
                Рассчитать цену
              </a>
              <a
                href="#company-services"
                className="inline-flex min-h-[48px] flex-1 items-center justify-center rounded-xl border border-white/15 bg-white/5 px-5 text-sm font-semibold text-white transition hover:bg-white/10 sm:flex-none"
              >
                Услуги
              </a>
            </div>
          </div>

          {/* 3D Route Map */}
          <div
            className={`relative overflow-hidden rounded-2xl border border-sky-400/20 bg-[#071124] ${
              compact ? 'h-56' : 'col-span-6 h-[340px]'
            }`}
          >
            {enable3D ? (
              <WebGLErrorBoundary fallback={null}>
                <Canvas
                  dpr={[1, 1.5]}
                  camera={{ position: [0, 1.1, 4.9], fov: 42 }}
                  gl={{ antialias: true, alpha: true }}
                >
                  <ambientLight intensity={0.6} />
                  <pointLight position={[3, 4, 4]} intensity={2} color="#38bdf8" />
                  <pointLight position={[-3, 1, 2]} intensity={1.5} color="#f59e0b" />
                  <LogisticsMapMesh />
                  <Sparkles
                    count={20}
                    scale={[5, 3, 4]}
                    size={1.5}
                    speed={0.2}
                    color="#7dd3fc"
                  />
                </Canvas>
              </WebGLErrorBoundary>
            ) : null}
            <div className="pointer-events-none absolute inset-x-3 bottom-3 flex items-center justify-between rounded-xl border border-white/10 bg-[#09152b]/80 px-3 py-2 text-[11px] backdrop-blur">
              <span className="font-semibold text-sky-200">
                СПб → Сортавала → Петрозаводск
              </span>
              <span className="font-bold text-amber-400">Ежедневный рейс</span>
            </div>
          </div>
        </div>
      </section>

      {/* INTERACTIVE TARIFF CALCULATOR */}
      <section
        id="company-calc"
        className={compact ? 'px-4 py-10' : 'px-8 py-16 lg:px-14'}
      >
        <div className="mx-auto max-w-6xl rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
                Мгновенный расчёт
              </span>
              <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                Калькулятор перевозки
              </h2>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
              <Clock className="h-3.5 w-3.5" />
              Срок: ~{calcHours} ч
            </span>
          </div>

          <div className={`mt-6 grid gap-6 ${compact ? 'grid-cols-1' : 'grid-cols-12 items-center'}`}>
            <div className={`space-y-4 ${compact ? '' : 'col-span-7'}`}>
              <div className="grid grid-cols-2 gap-2">
                {ROUTES.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setRouteId(r.id)}
                    className={`min-h-[46px] rounded-xl border px-3 py-2 text-left text-xs font-bold transition sm:text-sm ${
                      routeId === r.id
                        ? 'border-blue-600 bg-blue-50 text-blue-800'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>

              <div>
                <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                  <span>Объём груза (европаллеты)</span>
                  <span className="text-blue-600">{pallets} палл.</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={15}
                  value={pallets}
                  onChange={(e) => setPallets(Number(e.target.value))}
                  className="mt-2 w-full accent-blue-600"
                />
              </div>

              <label className="flex min-h-[46px] cursor-pointer items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4">
                <span className="text-xs font-semibold text-slate-700 sm:text-sm">
                  Экспресс-подача за 2 часа (+25%)
                </span>
                <input
                  type="checkbox"
                  checked={express}
                  onChange={(e) => setExpress(e.target.checked)}
                  className="h-4 w-4 accent-blue-600"
                />
              </label>
            </div>

            <div
              className={`rounded-2xl bg-[#0d1c36] p-5 text-white ${
                compact ? '' : 'col-span-5'
              }`}
            >
              <p className="text-xs text-slate-300">Ориентировочная стоимость</p>
              <div className="mt-1 text-3xl font-extrabold tracking-tight text-amber-400 sm:text-4xl">
                {calcPrice.toLocaleString('ru-RU')} ₽
              </div>
              <p className="mt-1.5 text-xs text-slate-300">
                {selectedRoute.label} · {pallets} палл. · доставка за ~{calcHours} ч
              </p>
              <button
                type="button"
                onClick={applyCalculation}
                className="mt-5 inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 text-sm font-bold text-white transition hover:bg-blue-500 active:scale-[0.98]"
              >
                Подставить в заявку
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* SERVICES TABS */}
      <section
        id="company-services"
        className={compact ? 'px-4 py-8' : 'px-8 py-14 lg:px-14'}
      >
        <div className="mx-auto max-w-6xl">
          <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Чем занимаемся
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Три направления, одна заявка и один персональный менеджер на весь путь.
          </p>

          <div className="mt-5 grid grid-cols-3 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-sm">
            {SERVICES_TABS.map((tab, i) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(i)}
                className={`relative min-h-[44px] rounded-xl text-xs font-bold transition sm:text-sm ${
                  activeTab === i ? 'text-white' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {activeTab === i && (
                  <motion.span
                    layoutId="company-tab-pill"
                    className="absolute inset-0 rounded-xl bg-blue-600"
                    transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={SERVICES_TABS[activeTab].id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className={`mt-4 grid gap-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8 ${
                compact ? 'grid-cols-1' : 'grid-cols-2 items-center'
              }`}
            >
              <div>
                <h3 className="text-xl font-extrabold text-slate-900 sm:text-2xl">
                  {SERVICES_TABS[activeTab].title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {SERVICES_TABS[activeTab].desc}
                </p>
              </div>
              <ul className="space-y-3">
                {SERVICES_TABS[activeTab].points.map((pt) => (
                  <li
                    key={pt}
                    className="flex items-start gap-2.5 rounded-xl bg-slate-50 p-3 text-sm font-medium text-slate-800"
                  >
                    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
                    {pt}
                  </li>
                ))}
              </ul>
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      {/* STEPS */}
      <section
        id="company-order"
        className={`border-y border-slate-200 bg-white ${
          compact ? 'px-4 py-10' : 'px-8 py-16 lg:px-14'
        }`}
      >
        <div className="mx-auto max-w-6xl">
          <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Как заказать
          </h2>
          <div
            className={`mt-6 grid gap-3 ${
              compact ? 'grid-cols-1' : 'grid-cols-4'
            }`}
          >
            {[
              { n: '01', t: 'Заявка', d: 'Оставляете расчёт на сайте или звоните.' },
              { n: '02', t: 'Договор', d: 'Фиксируем ставку и подачу транспорта.' },
              { n: '03', t: 'Забор груза', d: 'Приезжаем точно ко времени погрузки.' },
              { n: '04', t: 'Доставка', d: 'Передаём документы и закрываем рейс.' },
            ].map((s) => (
              <div
                key={s.n}
                className="rounded-2xl border border-slate-200 bg-[#f7f9fc] p-4"
              >
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600/10 text-xs font-extrabold text-blue-700">
                  {s.n}
                </span>
                <h3 className="mt-3 text-base font-bold text-slate-900">{s.t}</h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">{s.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CONTACT FORM */}
      <section
        id="company-contact"
        className={compact ? 'px-4 py-10' : 'px-8 py-16 lg:px-14'}
      >
        <div
          className={`mx-auto max-w-6xl grid gap-8 ${
            compact ? 'grid-cols-1' : 'grid-cols-12'
          }`}
        >
          <div className={compact ? '' : 'col-span-5'}>
            <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              Рассчитаем перевозку
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Ответим в рабочее время в течение 30 минут.
            </p>
            <div className="mt-5 space-y-2.5 text-sm">
              <a
                href="tel:+78120000000"
                className="flex min-h-[44px] items-center gap-2 font-bold text-blue-700"
              >
                <Phone className="h-4 w-4" /> +7 (812) 000-00-00
              </a>
              <p className="flex items-center gap-2 text-slate-600">
                <Package className="h-4 w-4 text-slate-400" />
                Санкт-Петербург, Шушары, Складская ул., 1
              </p>
            </div>
          </div>

          <div
            className={`rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7 ${
              compact ? '' : 'col-span-7'
            }`}
          >
            {sent ? (
              <div className="py-6 text-center">
                <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-500" />
                <h3 className="mt-3 text-2xl font-extrabold text-slate-900">
                  Заявка принята
                </h3>
                <p className="mt-1.5 text-sm text-slate-600">
                  Спасибо, {name}! Менеджер перезвонит по номеру {phone}.
                </p>
                <button
                  type="button"
                  onClick={() => setSent(false)}
                  className="mt-5 inline-flex min-h-[44px] items-center rounded-xl border border-slate-200 px-5 text-xs font-bold text-slate-700"
                >
                  Отправить ещё одну
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-600">
                    Имя
                  </label>
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Иван Петров"
                    className="mt-1 min-h-[46px] w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 text-sm outline-none focus:border-blue-600"
                  />
                  {errors.name && (
                    <p className="mt-1 text-xs font-semibold text-blue-600">{errors.name}</p>
                  )}
                </div>
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-600">
                    Телефон
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+7 (999) 123-45-67"
                    className="mt-1 min-h-[46px] w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 text-sm outline-none focus:border-blue-600"
                  />
                  {errors.phone && (
                    <p className="mt-1 text-xs font-semibold text-blue-600">{errors.phone}</p>
                  )}
                </div>
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-600">
                    Детали груза
                  </label>
                  <textarea
                    rows={3}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Откуда, куда, вес или паллеты"
                    className="mt-1 w-full rounded-xl border border-slate-300 bg-slate-50 p-3.5 text-sm outline-none focus:border-blue-600"
                  />
                </div>
                <button
                  type="submit"
                  className="min-h-[48px] w-full rounded-xl bg-blue-600 text-sm font-bold text-white shadow-md shadow-blue-600/20 transition hover:bg-blue-700"
                >
                  Отправить заявку
                </button>
                <p className="text-center text-xs text-slate-400">
                  Демо-заявка · данные никуда не передаются
                </p>
              </form>
            )}
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-200 px-5 py-7 text-center text-xs text-slate-500">
        © 2026 Ладога Логистик · концепт{' '}
        <a
          href="https://t.me/wsakito"
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold text-slate-900 underline"
        >
          Sakito (@wsakito)
        </a>
      </footer>
    </div>
  );
};
