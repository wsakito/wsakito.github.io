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
  MapPin,
  Menu,
  Package,
  Phone,
  ShieldCheck,
  Truck,
  X,
} from 'lucide-react';
import { WebGLErrorBoundary } from '../components/three/WebGLErrorBoundary';
import { useScopedScroll, useScrollProgress } from '../hooks/useSiteScroll';
import type { InnerSiteProps } from './WeddingSite';

const ROUTE_CURVE = new THREE.CatmullRomCurve3([
  new THREE.Vector3(-1.8, -0.75, 0.25),
  new THREE.Vector3(-0.7, -0.05, 0.55),
  new THREE.Vector3(0.25, 0.15, 0.2),
  new THREE.Vector3(1.15, 0.65, -0.05),
  new THREE.Vector3(1.85, 0.9, -0.3),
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
        -0.25 + state.pointer.x * 0.45 + Math.sin(t * 0.35) * 0.08,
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
      const u = (t * 0.2) % 1;
      cargoRef.current.position.copy(ROUTE_CURVE.getPointAt(u));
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
        <gridHelper
          args={[6.2, 16, '#38bdf8', '#152544']}
          position={[0, -1.15, 0]}
          rotation={[0, 0.2, 0]}
        />
        <mesh position={[0, -1.18, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[6.2, 6.2]} />
          <meshBasicMaterial color="#091326" transparent opacity={0.65} />
        </mesh>

        <Line points={curvePoints} color="#f59e0b" lineWidth={3.2} />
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

        {CITY_NODES.map((city, i) => (
          <group key={i} position={city.pos}>
            <mesh>
              <sphereGeometry args={[city.size, 20, 20]} />
              <meshStandardMaterial
                color="#e0f2fe"
                emissive="#38bdf8"
                emissiveIntensity={1.5}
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

        <mesh ref={pulseRef} position={[1.85, 0.9, -0.3]} rotation={[Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.14, 0.2, 32]} />
          <meshBasicMaterial
            color="#f59e0b"
            transparent
            opacity={0.5}
            side={THREE.DoubleSide}
          />
        </mesh>

        <mesh ref={cargoRef}>
          <sphereGeometry args={[0.14, 20, 20]} />
          <meshStandardMaterial
            color="#fef3c7"
            emissive="#f59e0b"
            emissiveIntensity={2.4}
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
  const { rootRef, scrollToSection } = useScopedScroll();
  const routeStageRef = useRef<HTMLDivElement>(null);
  const routeP = useScrollProgress(routeStageRef, 'sticky', !enable3D);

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
    scrollToSection('contact');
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

  const kmPassed = Math.round(routeP * 428);
  const currentLeg =
    routeP < 0.35
      ? 'Выезд из Санкт-Петербурга · терминал Шушары'
      : routeP < 0.72
      ? 'Прохождение участка Приозерск — Сортавала'
      : 'Прибытие в Петрозаводск · разгрузка на складе';

  return (
    <div
      ref={rootRef}
      className="min-h-full w-full bg-[#070b14] text-[#f1f5f9] font-manrope selection:bg-amber-400/30 selection:text-white"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      {/* DARK OBSIDIAN GLASS HEADER */}
      <header
        className="sticky top-0 z-30 border-b border-white/10 bg-[#070b14]/88 backdrop-blur-xl"
        style={{ paddingTop: standalone ? 'env(safe-area-inset-top)' : undefined }}
      >
        <div
          className={`mx-auto flex min-h-[60px] max-w-6xl items-center justify-between gap-3 ${
            compact ? 'px-4' : 'px-8'
          }`}
        >
          <button
            type="button"
            onClick={() => scrollToSection('top')}
            className="flex items-center gap-2.5 font-display text-sm font-medium tracking-tight text-white"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500 text-slate-950 shadow-md shadow-amber-500/25">
              <Truck className="h-4 w-4" />
            </span>
            ЛАДОГА ЛОГИСТИК
          </button>

          {compact ? (
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label="Меню"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/[0.05] text-white"
            >
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          ) : (
            <div className="flex items-center gap-6 text-xs font-semibold uppercase tracking-wider text-slate-300">
              <button type="button" onClick={() => scrollToSection('calc')} className="hover:text-amber-400">
                Калькулятор
              </button>
              <button type="button" onClick={() => scrollToSection('services')} className="hover:text-amber-400">
                Услуги
              </button>
              <button type="button" onClick={() => scrollToSection('order')} className="hover:text-amber-400">
                Этапы
              </button>
              {standalone && onBackToPortfolio && (
                <button
                  type="button"
                  onClick={onBackToPortfolio}
                  className="text-slate-400 hover:text-white"
                >
                  ← Sakito
                </button>
              )}
              <button
                type="button"
                onClick={() => scrollToSection('contact')}
                className="inline-flex min-h-[38px] items-center rounded-xl bg-amber-500 px-4 text-xs font-bold normal-case tracking-normal text-slate-950 transition hover:bg-amber-400"
              >
                Рассчитать рейс
              </button>
            </div>
          )}
        </div>

        <AnimatePresence>
          {compact && menuOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden border-t border-white/10 bg-[#0c1220] px-4 pb-4"
            >
              <div className="flex flex-col divide-y divide-white/10 text-sm font-semibold text-white">
                {[
                  { sec: 'calc', label: 'Калькулятор тарифа' },
                  { sec: 'services', label: 'Услуги' },
                  { sec: 'order', label: 'Как заказать' },
                  { sec: 'contact', label: 'Контакты и заявка' },
                ].map((link) => (
                  <button
                    key={link.sec}
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      scrollToSection(link.sec);
                    }}
                    className="flex min-h-[48px] items-center justify-between text-left"
                  >
                    {link.label}
                    <ArrowRight className="h-4 w-4 text-amber-400" />
                  </button>
                ))}
                {standalone && onBackToPortfolio && (
                  <button
                    type="button"
                    onClick={onBackToPortfolio}
                    className="flex min-h-[48px] items-center text-sky-400"
                  >
                    ← К портфолио Sakito
                  </button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* CINEMATIC HIGHWAY + 3D ROUTE COMMAND HERO */}
      <section
        data-sec="top"
        className={`relative overflow-hidden ${
          compact ? 'px-4 py-9' : 'px-8 py-16 lg:px-14'
        }`}
      >
        <img
          src="./assets/images/logistics-freight.jpg"
          alt="Ночная трасса Северо-Запада"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-35"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#070b14]/75 via-[#070b14]/82 to-[#070b14]" />

        <div
          className={`relative z-10 mx-auto max-w-6xl ${
            compact ? 'space-y-6' : 'grid grid-cols-12 items-center gap-10'
          }`}
        >
          <div className={compact ? '' : 'col-span-6'}>
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/25 bg-amber-500/10 px-3 py-1 text-xs font-semibold text-amber-300 backdrop-blur">
              <span className="h-2 w-2 animate-pulse rounded-full bg-amber-400" />
              СПб — Карелия — Ленобласть
            </div>
            <h1
              className={`mt-4 font-display font-normal leading-[1.04] tracking-[-0.03em] text-white ${
                compact ? 'text-[1.9rem]' : 'text-4xl lg:text-5xl'
              }`}
            >
              Грузы по Северо‑Западу за сутки
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
              Собственный автопарк, тёплый склад в Шушарах и онлайн-контроль каждого километра трассы.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => scrollToSection('calc')}
                className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl bg-amber-500 px-5 text-sm font-bold text-slate-950 shadow-lg shadow-amber-500/25 transition hover:bg-amber-400 sm:flex-none"
              >
                <Calculator className="h-4 w-4" />
                Рассчитать цену
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('services')}
                className="inline-flex min-h-[48px] flex-1 items-center justify-center rounded-xl border border-white/15 bg-white/[0.06] px-5 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/12 sm:flex-none"
              >
                Услуги
              </button>
            </div>
          </div>

          <div
            className={`relative overflow-hidden rounded-2xl border border-white/12 bg-[#060c18]/85 backdrop-blur-md ${
              compact ? 'h-56' : 'col-span-6 h-[350px]'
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
            ) : (
              <img
                src="./assets/images/logistics-freight.jpg"
                alt="Рейс по Северо-Западу"
                className="h-full w-full object-cover"
              />
            )}
            <div className="pointer-events-none absolute inset-x-3 bottom-3 flex items-center justify-between rounded-xl border border-white/10 bg-[#091224]/85 px-3 py-2 text-[11px] backdrop-blur">
              <span className="font-semibold text-sky-200">
                СПб → Сортавала → Петрозаводск
              </span>
              <span className="font-bold text-amber-400">Ежедневный рейс</span>
            </div>
          </div>
        </div>
      </section>

      {/* SCROLL-DRIVEN LIVE ROUTE TELEMETRY STAGE */}
      {enable3D && (
        <section
          ref={routeStageRef}
          className="relative"
          style={{ height: compact ? '130vh' : '145vh' }}
        >
          <div className="sticky top-14 flex h-[78vh] max-h-[620px] items-center justify-center px-4 sm:px-8">
            <div
              className="relative w-full max-w-6xl overflow-hidden rounded-[28px] border border-white/15 bg-[#0b1222] shadow-2xl"
              style={{
                transform: `scale(${(0.92 + routeP * 0.08).toFixed(3)})`,
              }}
            >
              <img
                src="./assets/images/logistics-freight.jpg"
                alt="Трасса СПб — Петрозаводск"
                className="absolute inset-0 h-full w-full object-cover"
                style={{
                  transform: `scale(${(1.2 - routeP * 0.16).toFixed(3)})`,
                  opacity: 0.48,
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#070b14] via-[#070b14]/65 to-[#070b14]/45" />

              <div className="relative z-10 p-6 sm:p-10">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-sky-300">
                  <span className="inline-flex items-center gap-1.5 font-semibold">
                    <MapPin className="h-3.5 w-3.5 text-amber-400" />
                    {currentLeg}
                  </span>
                  <span className="font-mono text-sm font-bold text-amber-400">
                    {kmPassed} / 428 км
                  </span>
                </div>

                {/* Animated Progress Track */}
                <div className="relative mt-5 h-2 w-full overflow-hidden rounded-full bg-white/15">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-sky-400 via-amber-400 to-amber-500"
                    style={{ width: `${Math.max(4, routeP * 100).toFixed(1)}%` }}
                  />
                </div>
                <div className="mt-2 flex justify-between text-[11px] font-medium text-slate-300">
                  <span>Санкт-Петербург</span>
                  <span>Сортавала</span>
                  <span>Петрозаводск</span>
                </div>

                <div className="mt-7 grid grid-cols-3 gap-2 sm:gap-4">
                  {[
                    { k: '99,4%', v: 'В срок' },
                    { k: '24/7', v: 'GPS-контроль' },
                    { k: '20 т', v: 'Фуры' },
                  ].map((m) => (
                    <div
                      key={m.v}
                      className="rounded-2xl border border-white/12 bg-black/50 px-2.5 py-3 text-center backdrop-blur-md sm:p-4 sm:text-left"
                    >
                      <div className="whitespace-nowrap font-display text-sm font-medium text-white sm:text-2xl">
                        {m.k}
                      </div>
                      <div className="mt-1 truncate text-[10px] text-slate-300 sm:text-xs">{m.v}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* DARK GLASS TARIFF CALCULATOR */}
      <section
        data-sec="calc"
        className={compact ? 'px-4 py-10' : 'px-8 py-16 lg:px-14'}
      >
        <div className="mx-auto max-w-6xl rounded-3xl border border-white/12 bg-[#0d1424] p-5 shadow-xl sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-2xl font-normal tracking-[-0.03em] text-white sm:text-3xl">
              Калькулятор перевозки
            </h2>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/25 bg-sky-500/10 px-3 py-1 text-xs font-semibold text-sky-300">
              <Clock className="h-3.5 w-3.5" />
              Срок: ~{calcHours} ч
            </span>
          </div>

          <div
            className={`mt-6 grid gap-6 ${
              compact ? 'grid-cols-1' : 'grid-cols-12 items-center'
            }`}
          >
            <div className={`space-y-4 ${compact ? '' : 'col-span-7'}`}>
              <div className="grid grid-cols-2 gap-2">
                {ROUTES.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setRouteId(r.id)}
                    className={`min-h-[46px] rounded-xl border px-3 py-2 text-left text-xs font-bold transition sm:text-sm ${
                      routeId === r.id
                        ? 'border-amber-400 bg-amber-500/15 text-amber-200'
                        : 'border-white/12 bg-white/[0.03] text-slate-300 hover:border-white/25'
                    }`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>

              <div>
                <div className="flex items-center justify-between text-xs font-bold text-slate-300">
                  <span>Объём груза (европаллеты)</span>
                  <span className="text-amber-400">{pallets} палл.</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={15}
                  value={pallets}
                  onChange={(e) => setPallets(Number(e.target.value))}
                  className="mt-2 w-full accent-amber-500"
                />
              </div>

              <label className="flex min-h-[46px] cursor-pointer items-center justify-between rounded-xl border border-white/12 bg-white/[0.03] px-4">
                <span className="text-xs font-semibold text-slate-200 sm:text-sm">
                  Экспресс-подача за 2 часа (+25%)
                </span>
                <input
                  type="checkbox"
                  checked={express}
                  onChange={(e) => setExpress(e.target.checked)}
                  className="h-4 w-4 accent-amber-500"
                />
              </label>
            </div>

            <div
              className={`rounded-2xl border border-amber-400/20 bg-gradient-to-br from-[#131d33] to-[#0a101d] p-5 text-white ${
                compact ? '' : 'col-span-5'
              }`}
            >
              <p className="text-xs text-slate-400">Ориентировочная стоимость</p>
              <div className="mt-1 font-display text-3xl font-medium text-amber-400 sm:text-4xl">
                {calcPrice.toLocaleString('ru-RU')} ₽
              </div>
              <p className="mt-1.5 text-xs text-slate-300">
                {selectedRoute.label} · {pallets} палл. · ~{calcHours} ч
              </p>
              <button
                type="button"
                onClick={applyCalculation}
                className="mt-5 inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-amber-500 px-4 text-sm font-bold text-slate-950 transition hover:bg-amber-400 active:scale-[0.98]"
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
        data-sec="services"
        className={compact ? 'px-4 py-8' : 'px-8 py-14 lg:px-14'}
      >
        <div className="mx-auto max-w-6xl">
          <h2 className="font-display text-2xl font-normal tracking-[-0.03em] text-white sm:text-4xl">
            Чем занимаемся
          </h2>
          <p className="mt-2 text-sm text-slate-400">
            Три направления, одна заявка и один персональный менеджер.
          </p>

          <div className="mt-5 grid grid-cols-3 rounded-2xl border border-white/12 bg-[#0d1424] p-1.5">
            {SERVICES_TABS.map((tab, i) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(i)}
                className={`relative min-h-[44px] rounded-xl text-xs font-bold transition sm:text-sm ${
                  activeTab === i
                    ? 'bg-amber-500 text-slate-950'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={SERVICES_TABS[activeTab].id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className={`mt-4 grid gap-6 rounded-2xl border border-white/12 bg-[#0d1424] p-5 sm:p-8 ${
                compact ? 'grid-cols-1' : 'grid-cols-2 items-center'
              }`}
            >
              <div>
                <h3 className="font-display text-xl font-normal text-white sm:text-2xl">
                  {SERVICES_TABS[activeTab].title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
                  {SERVICES_TABS[activeTab].desc}
                </p>
              </div>
              <ul className="space-y-2.5">
                {SERVICES_TABS[activeTab].points.map((pt) => (
                  <li
                    key={pt}
                    className="flex items-start gap-2.5 rounded-xl border border-white/8 bg-white/[0.03] p-3 text-sm text-slate-200"
                  >
                    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                    {pt}
                  </li>
                ))}
              </ul>
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      {/* ORDER STEPS */}
      <section
        data-sec="order"
        className={`border-y border-white/10 bg-[#0a101d] ${
          compact ? 'px-4 py-10' : 'px-8 py-16 lg:px-14'
        }`}
      >
        <div className="mx-auto max-w-6xl">
          <h2 className="font-display text-2xl font-normal tracking-[-0.03em] text-white sm:text-3xl">
            Как заказать
          </h2>
          <div className={`mt-6 grid gap-3 ${compact ? 'grid-cols-1' : 'grid-cols-4'}`}>
            {[
              { n: '01', t: 'Заявка', d: 'Оставляете расчёт на сайте или звоните.' },
              { n: '02', t: 'Договор', d: 'Фиксируем ставку и подачу транспорта.' },
              { n: '03', t: 'Забор груза', d: 'Приезжаем точно ко времени погрузки.' },
              { n: '04', t: 'Доставка', d: 'Передаём документы и закрываем рейс.' },
            ].map((s) => (
              <div
                key={s.n}
                className="rounded-2xl border border-white/10 bg-[#0e1628] p-4"
              >
                <span className="font-mono text-xs font-bold text-amber-400">
                  {s.n}
                </span>
                <h3 className="mt-2.5 text-base font-bold text-white">{s.t}</h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-400">{s.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CONTACT FORM */}
      <section
        data-sec="contact"
        className={compact ? 'px-4 py-10' : 'px-8 py-16 lg:px-14'}
      >
        <div
          className={`mx-auto max-w-6xl grid gap-8 ${
            compact ? 'grid-cols-1' : 'grid-cols-12'
          }`}
        >
          <div className={compact ? '' : 'col-span-5'}>
            <h2 className="font-display text-2xl font-normal tracking-[-0.03em] text-white sm:text-4xl">
              Рассчитаем перевозку
            </h2>
            <p className="mt-2 text-sm text-slate-400">
              Ответим в рабочее время в течение 30 минут.
            </p>
            <div className="mt-5 space-y-2.5 text-sm">
              <a
                href="tel:+78120000000"
                className="flex min-h-[44px] items-center gap-2 font-bold text-amber-400"
              >
                <Phone className="h-4 w-4" /> +7 (812) 000-00-00
              </a>
              <p className="flex items-center gap-2 text-slate-400">
                <Package className="h-4 w-4 text-slate-500" />
                Санкт-Петербург, Шушары, Складская ул., 1
              </p>
            </div>
          </div>

          <div
            className={`rounded-3xl border border-white/12 bg-[#0d1424] p-5 sm:p-7 ${
              compact ? '' : 'col-span-7'
            }`}
          >
            {sent ? (
              <div className="py-6 text-center">
                <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-400" />
                <h3 className="mt-3 font-display text-xl font-medium text-white">
                  Заявка принята
                </h3>
                <p className="mt-1.5 text-sm text-slate-300">
                  Спасибо, {name}! Менеджер перезвонит по номеру {phone}.
                </p>
                <button
                  type="button"
                  onClick={() => setSent(false)}
                  className="mt-5 inline-flex min-h-[44px] items-center rounded-xl border border-white/15 px-5 text-xs font-bold text-white"
                >
                  Отправить ещё одну
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                <div>
                  <label className="text-xs font-semibold text-slate-400">Имя</label>
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Иван Петров"
                    className="mt-1 min-h-[46px] w-full rounded-xl border border-white/12 bg-[#070b14] px-3.5 text-sm text-white outline-none focus:border-amber-400"
                  />
                  {errors.name && (
                    <p className="mt-1 text-xs font-semibold text-amber-400">{errors.name}</p>
                  )}
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-400">Телефон</label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+7 (999) 123-45-67"
                    className="mt-1 min-h-[46px] w-full rounded-xl border border-white/12 bg-[#070b14] px-3.5 text-sm text-white outline-none focus:border-amber-400"
                  />
                  {errors.phone && (
                    <p className="mt-1 text-xs font-semibold text-amber-400">{errors.phone}</p>
                  )}
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-400">
                    Детали груза
                  </label>
                  <textarea
                    rows={3}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Откуда, куда, вес или паллеты"
                    className="mt-1 w-full rounded-xl border border-white/12 bg-[#070b14] p-3.5 text-sm text-white outline-none focus:border-amber-400"
                  />
                </div>
                <button
                  type="submit"
                  className="min-h-[48px] w-full rounded-xl bg-amber-500 text-sm font-bold text-slate-950 transition hover:bg-amber-400"
                >
                  Отправить заявку
                </button>
                <p className="text-center text-xs text-slate-500">
                  Демо-заявка · данные никуда не передаются
                </p>
              </form>
            )}
          </div>
        </div>
      </section>

      <footer className="border-t border-white/10 px-5 py-7 text-center text-xs text-slate-500">
        © 2026 Ладога Логистик · концепт{' '}
        <a
          href="https://t.me/wsakito"
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold text-slate-200 underline"
        >
          Sakito (@wsakito)
        </a>
      </footer>
    </div>
  );
};
