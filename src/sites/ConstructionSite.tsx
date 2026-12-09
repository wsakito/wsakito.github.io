import React, { useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Float } from '@react-three/drei';
import { AnimatePresence, motion } from 'framer-motion';
import * as THREE from 'three';
import {
  ArrowRight,
  Building2,
  Calculator,
  CheckCircle2,
  Compass,
  HardHat,
  Layers,
  Menu,
  Phone,
  Ruler,
  X,
} from 'lucide-react';
import { WebGLErrorBoundary } from '../components/three/WebGLErrorBoundary';
import type { InnerSiteProps } from './WeddingSite';

function ArchitecturalBuildingMesh({ blueprint }: { blueprint: boolean }) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (groupRef.current) {
      groupRef.current.rotation.y = THREE.MathUtils.damp(
        groupRef.current.rotation.y,
        t * 0.22 + state.pointer.x * 0.6,
        3,
        delta
      );
      groupRef.current.rotation.x = THREE.MathUtils.damp(
        groupRef.current.rotation.x,
        0.22 - state.pointer.y * 0.25,
        3,
        delta
      );
    }
  });

  const concreteColor = blueprint ? '#38bdf8' : '#d8d4cc';
  const darkMetal = blueprint ? '#d96b27' : '#242933';
  const glassColor = blueprint ? '#7dd3fc' : '#182b44';

  return (
    <group ref={groupRef} position={[0, -0.25, 0]}>
      <Float speed={1.1} rotationIntensity={0.08} floatIntensity={0.16}>
        {/* Architectural Base Site Grid */}
        <gridHelper
          args={[5.6, 14, '#d96b27', '#262b36']}
          position={[0, -0.82, 0]}
        />

        {/* Foundation Plinth */}
        <mesh position={[0, -0.72, 0]}>
          <boxGeometry args={[2.8, 0.16, 2.1]} />
          <meshStandardMaterial
            color={darkMetal}
            wireframe={blueprint}
            roughness={0.6}
          />
        </mesh>

        {/* Ground Floor Concrete Core */}
        <mesh position={[-0.35, -0.26, 0]}>
          <boxGeometry args={[1.65, 0.76, 1.45]} />
          <meshStandardMaterial
            color={concreteColor}
            wireframe={blueprint}
            roughness={0.45}
            metalness={0.08}
          />
        </mesh>

        {/* Ground Floor Panoramic Glass Hall */}
        <mesh position={[0.72, -0.26, 0.05]}>
          <boxGeometry args={[0.92, 0.72, 1.28]} />
          <meshPhysicalMaterial
            color={glassColor}
            wireframe={blueprint}
            roughness={0.08}
            metalness={0.2}
            transmission={blueprint ? 0 : 0.45}
            clearcoat={1}
          />
        </mesh>

        {/* Warm Interior Lighting Strip (visible in facade mode) */}
        {!blueprint && (
          <mesh position={[0.68, -0.26, 0.05]}>
            <boxGeometry args={[0.72, 0.48, 0.96]} />
            <meshBasicMaterial color="#f59e0b" transparent opacity={0.34} />
          </mesh>
        )}

        {/* Cantilevered 2nd Floor Monolith Slab */}
        <mesh position={[0.18, 0.36, 0.12]}>
          <boxGeometry args={[2.55, 0.56, 1.52]} />
          <meshStandardMaterial
            color={concreteColor}
            wireframe={blueprint}
            roughness={0.4}
            metalness={0.1}
          />
        </mesh>

        {/* Cantilevered Dark Steel Band */}
        <mesh position={[0.18, 0.68, 0.12]}>
          <boxGeometry args={[2.62, 0.08, 1.58]} />
          <meshStandardMaterial
            color={darkMetal}
            wireframe={blueprint}
            metalness={0.7}
            roughness={0.25}
          />
        </mesh>

        {/* Upper Penthouse Glass Pavilion */}
        <mesh position={[-0.3, 1.04, -0.05]}>
          <boxGeometry args={[1.4, 0.62, 1.1]} />
          <meshPhysicalMaterial
            color={glassColor}
            wireframe={blueprint}
            roughness={0.08}
            metalness={0.25}
            transmission={blueprint ? 0 : 0.4}
            clearcoat={1}
          />
        </mesh>

        {/* Roof Parapet + Copper Accent Beam */}
        <mesh position={[-0.3, 1.39, -0.05]}>
          <boxGeometry args={[1.56, 0.09, 1.24]} />
          <meshStandardMaterial
            color="#d96b27"
            emissive="#d96b27"
            emissiveIntensity={blueprint ? 0.8 : 0.25}
            wireframe={blueprint}
            metalness={0.6}
            roughness={0.3}
          />
        </mesh>

        {/* Structural Support Columns */}
        {[
          [1.25, -0.26, 0.65],
          [1.25, -0.26, -0.55],
        ].map(([x, y, z], idx) => (
          <mesh key={idx} position={[x, y, z]}>
            <cylinderGeometry args={[0.045, 0.045, 0.78, 16]} />
            <meshStandardMaterial
              color="#d96b27"
              wireframe={blueprint}
              metalness={0.75}
              roughness={0.25}
            />
          </mesh>
        ))}
      </Float>
    </group>
  );
}

const PROJECTS = [
  {
    id: 'nord',
    name: 'Вилла «Норд»',
    type: 'Частная резиденция',
    area: '340 м²',
    term: '9 месяцев',
    material: 'Архитектурный бетон и алюминиевый витраж',
    status: 'Сдан в 2026',
  },
  {
    id: 'vector',
    name: 'Деловой центр «Вектор»',
    type: 'Коммерческий объект',
    area: '4 200 м²',
    term: '16 месяцев',
    material: 'Монолитный каркас, вентфасад из кортена',
    status: 'Введён в эксплуатацию',
  },
  {
    id: 'horizon',
    name: 'Клубный дом «Горизонт»',
    type: 'Малоэтажный девелопмент',
    area: '1 850 м²',
    term: '12 месяцев',
    material: 'Монолит + клинкерный кирпич и панорамные террасы',
    status: 'Финальная отделка',
  },
];

const OBJECT_TYPES = [
  { id: 'house', label: 'Частный дом', rate: 88000 },
  { id: 'commercial', label: 'Коммерция', rate: 76000 },
  { id: 'recon', label: 'Реконструкция', rate: 62000 },
] as const;

const FINISH_TIERS = [
  { id: 'shell', label: 'Монолит и кровля', mult: 0.75, months: 6 },
  { id: 'white', label: 'White Box', mult: 1.0, months: 9 },
  { id: 'turnkey', label: 'Под ключ', mult: 1.32, months: 12 },
] as const;

export const ConstructionSite: React.FC<InnerSiteProps> = ({
  compact = false,
  standalone = false,
  onBackToPortfolio,
  enable3D = true,
}) => {
  const [blueprint, setBlueprint] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeProject, setActiveProject] = useState(0);

  const [objType, setObjType] = useState<(typeof OBJECT_TYPES)[number]['id']>('house');
  const [area, setArea] = useState(280);
  const [finish, setFinish] = useState<(typeof FINISH_TIERS)[number]['id']>('white');

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [err, setErr] = useState('');
  const [sent, setSent] = useState(false);

  const objMeta = OBJECT_TYPES.find((o) => o.id === objType) ?? OBJECT_TYPES[0];
  const finMeta = FINISH_TIERS.find((f) => f.id === finish) ?? FINISH_TIERS[1];
  const totalRub = Math.round(area * objMeta.rate * finMeta.mult);
  const totalMln = (totalRub / 1_000_000).toFixed(1).replace('.', ',');
  const estMonths = Math.max(4, Math.round(finMeta.months + (area - 200) / 180));

  const project = PROJECTS[activeProject];

  const transferToForm = () => {
    setNotes(
      `${objMeta.label}, ${area} м², формат «${finMeta.label}» (ориентир ~${totalMln} млн ₽, ${estMonths} мес.)`
    );
    document.getElementById('build-contact')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || phone.replace(/\D/g, '').length < 10) {
      setErr('Укажите имя и корректный номер телефона.');
      return;
    }
    setErr('');
    setSent(true);
  };

  return (
    <div
      className="min-h-full w-full bg-[#edeae4] text-[#14161a] font-manrope selection:bg-[#d96b27]/25"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      {/* STICKY ARCHITECTURAL HEADER */}
      <header
        className="sticky top-0 z-30 border-b border-black/10 bg-[#edeae4]/90 backdrop-blur-xl"
        style={{ paddingTop: standalone ? 'env(safe-area-inset-top)' : undefined }}
      >
        <div
          className={`mx-auto flex min-h-[60px] max-w-6xl items-center justify-between gap-3 ${
            compact ? 'px-4' : 'px-8'
          }`}
        >
          <a href="#build-top" className="flex items-center gap-2.5 font-display text-sm font-medium tracking-tight text-[#14161a]">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#14161a] text-[#d96b27]">
              <Building2 className="h-4 w-4" />
            </span>
            МОНОЛИТ СТРОЙ
          </a>

          {compact ? (
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label="Меню"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-black/15 bg-white/70"
            >
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          ) : (
            <div className="flex items-center gap-6 text-xs font-semibold uppercase tracking-wider text-[#3b4049]">
              <a href="#build-projects" className="hover:text-[#d96b27]">
                Объекты
              </a>
              <a href="#build-calc" className="hover:text-[#d96b27]">
                Смета
              </a>
              <a href="#build-stages" className="hover:text-[#d96b27]">
                Этапы
              </a>
              {standalone && onBackToPortfolio && (
                <button
                  type="button"
                  onClick={onBackToPortfolio}
                  className="text-[#14161a] underline"
                >
                  ← Sakito
                </button>
              )}
              <a
                href="#build-contact"
                className="inline-flex min-h-[38px] items-center rounded-lg bg-[#14161a] px-4 text-xs font-semibold normal-case tracking-normal text-white transition hover:bg-[#d96b27]"
              >
                Получить смету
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
              className="overflow-hidden border-t border-black/10 bg-[#f5f2ec] px-4 pb-4"
            >
              <div className="flex flex-col divide-y divide-black/10 text-sm font-semibold">
                {[
                  { href: '#build-projects', label: 'Реализованные объекты' },
                  { href: '#build-calc', label: 'Калькулятор сметы' },
                  { href: '#build-stages', label: 'Этапы строительства' },
                  { href: '#build-contact', label: 'Связаться с инженером' },
                ].map((l) => (
                  <a
                    key={l.href}
                    href={l.href}
                    onClick={() => setMenuOpen(false)}
                    className="flex min-h-[46px] items-center justify-between"
                  >
                    {l.label}
                    <ArrowRight className="h-4 w-4 text-[#d96b27]" />
                  </a>
                ))}
                {standalone && onBackToPortfolio && (
                  <button
                    type="button"
                    onClick={onBackToPortfolio}
                    className="flex min-h-[46px] items-center text-[#d96b27]"
                  >
                    ← К портфолио Sakito
                  </button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* DARK ARCHITECTURAL HERO + 3D BUILDING MODEL */}
      <section
        id="build-top"
        className={`relative overflow-hidden bg-[#111317] text-[#f4f1eb] ${
          compact ? 'px-4 py-9' : 'px-8 py-16 lg:px-14'
        }`}
      >
        <div
          className={`mx-auto max-w-6xl grid gap-8 ${
            compact ? 'grid-cols-1' : 'grid-cols-12 items-center'
          }`}
        >
          <div className={compact ? '' : 'col-span-6'}>
            <div className="inline-flex items-center gap-2 border border-white/15 bg-white/[0.04] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#e09d6f]">
              <HardHat className="h-3.5 w-3.5 text-[#d96b27]" />
              Генподряд и монолит · СРО
            </div>
            <h1
              className={`mt-4 font-display font-normal leading-[1.02] tracking-[-0.03em] ${
                compact ? 'text-[2rem]' : 'text-4xl lg:text-5xl'
              }`}
            >
              Строим дома и бизнес-центры с фиксированной сметой
            </h1>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-300">
              Собственный проектный отдел, технадзор на каждом этапе и гарантия 10 лет на несущие конструкции.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href="#build-calc"
                className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#d96b27] px-5 text-sm font-bold text-white transition hover:bg-[#e57c3a] sm:flex-none"
              >
                <Calculator className="h-4 w-4" />
                Рассчитать объект
              </a>
              <a
                href="#build-projects"
                className="inline-flex min-h-[48px] flex-1 items-center justify-center rounded-xl border border-white/15 bg-white/[0.04] px-5 text-sm font-semibold text-white transition hover:bg-white/10 sm:flex-none"
              >
                Объекты
              </a>
            </div>
          </div>

          {/* 3D Interactive Architectural Model with Blueprint Mode */}
          <div
            className={`relative overflow-hidden rounded-2xl border border-white/12 bg-[#0c0e12] ${
              compact ? 'h-64' : 'col-span-6 h-[360px]'
            }`}
          >
            {enable3D ? (
              <WebGLErrorBoundary fallback={null}>
                <Canvas
                  dpr={[1, 1.5]}
                  camera={{ position: [3.2, 2.2, 4.1], fov: 38 }}
                  gl={{ antialias: true, alpha: true }}
                >
                  <ambientLight intensity={0.55} />
                  <directionalLight position={[5, 8, 5]} intensity={2.2} color="#fff3e2" />
                  <pointLight position={[-4, 2, -2]} intensity={1.3} color="#d96b27" />
                  <Environment preset="city" environmentIntensity={0.45} />
                  <ArchitecturalBuildingMesh blueprint={blueprint} />
                </Canvas>
              </WebGLErrorBoundary>
            ) : (
              <div className="flex h-full items-center justify-center">
                <div className="h-24 w-36 border-2 border-[#d96b27]/70 bg-white/5" />
              </div>
            )}

            {/* Mode Toggle: Facade vs Blueprint */}
            <div className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-2">
              <span className="rounded-lg bg-black/65 px-2.5 py-1 text-[11px] font-medium text-slate-300 backdrop-blur">
                {blueprint ? 'Конструктивная схема' : 'Архитектурный макет'}
              </span>
              <div className="flex rounded-lg border border-white/15 bg-black/75 p-0.5 backdrop-blur">
                <button
                  type="button"
                  onClick={() => setBlueprint(false)}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition ${
                    !blueprint ? 'bg-[#d96b27] text-white' : 'text-slate-300'
                  }`}
                >
                  Фасад
                </button>
                <button
                  type="button"
                  onClick={() => setBlueprint(true)}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition ${
                    blueprint ? 'bg-sky-500 text-slate-950' : 'text-slate-300'
                  }`}
                >
                  Чертёж
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* REALIZED OBJECTS SWITCHER */}
      <section
        id="build-projects"
        className={compact ? 'px-4 py-10' : 'px-8 py-16 lg:px-14'}
      >
        <div className="mx-auto max-w-6xl">
          <h2 className="font-display text-2xl font-normal tracking-[-0.03em] sm:text-4xl">
            Объекты в работе и сданные
          </h2>

          <div className="mt-5 flex flex-wrap gap-2">
            {PROJECTS.map((p, idx) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setActiveProject(idx)}
                className={`min-h-[42px] rounded-xl border px-4 text-xs font-bold transition ${
                  activeProject === idx
                    ? 'border-[#14161a] bg-[#14161a] text-white'
                    : 'border-black/15 bg-white/75 text-[#2c3038] hover:border-black/40'
                }`}
              >
                {p.name}
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={project.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className={`mt-4 grid gap-4 rounded-3xl border border-black/12 bg-[#f7f5f0] p-5 sm:p-7 ${
                compact ? 'grid-cols-1' : 'grid-cols-12 items-center'
              }`}
            >
              <div className={compact ? '' : 'col-span-7'}>
                <span className="inline-flex rounded-md bg-[#d96b27]/15 px-2.5 py-1 text-[11px] font-bold text-[#b85315]">
                  {project.status}
                </span>
                <h3 className="mt-3 font-display text-2xl font-normal text-[#14161a]">
                  {project.name}
                </h3>
                <p className="mt-1 text-sm text-[#575d68]">{project.type}</p>
                <p className="mt-3 text-sm text-[#2d3138]">{project.material}</p>
              </div>
              <div
                className={`grid grid-cols-2 gap-3 ${
                  compact ? '' : 'col-span-5'
                }`}
              >
                <div className="rounded-2xl border border-black/10 bg-white p-4">
                  <div className="flex items-center gap-1.5 text-xs text-[#69707c]">
                    <Ruler className="h-3.5 w-3.5 text-[#d96b27]" />
                    Площадь
                  </div>
                  <div className="mt-1.5 font-display text-xl font-medium">
                    {project.area}
                  </div>
                </div>
                <div className="rounded-2xl border border-black/10 bg-white p-4">
                  <div className="flex items-center gap-1.5 text-xs text-[#69707c]">
                    <Compass className="h-3.5 w-3.5 text-[#d96b27]" />
                    Срок
                  </div>
                  <div className="mt-1.5 font-display text-xl font-medium">
                    {project.term}
                  </div>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      {/* INTERACTIVE CONSTRUCTION ESTIMATOR */}
      <section
        id="build-calc"
        className={`border-y border-black/10 bg-[#f7f5f0] ${
          compact ? 'px-4 py-10' : 'px-8 py-16 lg:px-14'
        }`}
      >
        <div className="mx-auto max-w-6xl">
          <h2 className="font-display text-[1.35rem] font-normal leading-tight tracking-[-0.03em] sm:text-4xl">
            Предварительная смета
          </h2>
          <p className="mt-1.5 text-sm text-[#5b616d]">
            Выберите параметры объекта — расчёт обновится сразу.
          </p>

          <div
            className={`mt-6 grid gap-6 ${
              compact ? 'grid-cols-1' : 'grid-cols-12 items-center'
            }`}
          >
            <div className={`space-y-5 ${compact ? '' : 'col-span-7'}`}>
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#5b616d]">
                  Тип объекта
                </span>
                <div className="mt-2 grid grid-cols-3 gap-2">
                  {OBJECT_TYPES.map((o) => (
                    <button
                      key={o.id}
                      type="button"
                      onClick={() => setObjType(o.id)}
                      className={`min-h-[44px] rounded-xl border px-2 text-xs font-bold transition ${
                        objType === o.id
                          ? 'border-[#14161a] bg-[#14161a] text-white'
                          : 'border-black/15 bg-white text-[#2d3138]'
                      }`}
                    >
                      {o.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold text-[#2d3138]">
                  <span>Общая площадь</span>
                  <span className="text-[#d96b27]">{area} м²</span>
                </div>
                <input
                  type="range"
                  min={120}
                  max={1200}
                  step={20}
                  value={area}
                  onChange={(e) => setArea(Number(e.target.value))}
                  className="mt-2 w-full accent-[#d96b27]"
                />
              </div>

              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#5b616d]">
                  Комплектация
                </span>
                <div className="mt-2 grid grid-cols-3 gap-2">
                  {FINISH_TIERS.map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setFinish(f.id)}
                      className={`min-h-[44px] rounded-xl border px-2 text-xs font-bold transition ${
                        finish === f.id
                          ? 'border-[#d96b27] bg-[#d96b27]/15 text-[#9c4510]'
                          : 'border-black/15 bg-white text-[#2d3138]'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div
              className={`rounded-3xl bg-[#14161a] p-6 text-white ${
                compact ? '' : 'col-span-5'
              }`}
            >
              <div className="text-xs text-slate-400">Ориентир по бюджету</div>
              <div className="mt-1 font-display text-3xl font-medium text-[#f19253] sm:text-4xl">
                ~{totalMln} млн ₽
              </div>
              <div className="mt-2 flex items-center gap-2 text-xs text-slate-300">
                <Layers className="h-3.5 w-3.5 text-[#d96b27]" />
                {objMeta.label} · {area} м² · срок ~{estMonths} мес.
              </div>
              <button
                type="button"
                onClick={transferToForm}
                className="mt-6 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#d96b27] px-5 text-sm font-bold text-white transition hover:bg-[#e57c3a]"
              >
                Перенести в заявку
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* STAGES */}
      <section
        id="build-stages"
        className={compact ? 'px-4 py-10' : 'px-8 py-14 lg:px-14'}
      >
        <div className="mx-auto max-w-6xl">
          <h2 className="font-display text-2xl font-normal tracking-[-0.03em] sm:text-3xl">
            Четыре этапа
          </h2>
          <div className={`mt-5 grid gap-3 ${compact ? 'grid-cols-1' : 'grid-cols-4'}`}>
            {[
              { n: '01', t: 'Геология и проект', d: 'Изыскания, конструктив КР и точная смета.' },
              { n: '02', t: 'Фундамент и монолит', d: 'Армирование, бетон М350 и контроль прочности.' },
              { n: '03', t: 'Фасад и инженерия', d: 'Окна, кровля, отопление, электрика и вентиляция.' },
              { n: '04', t: 'Сдача и гарантия', d: 'Акт приёмки, исполнительная документация и 10 лет гарантии.' },
            ].map((s) => (
              <div key={s.n} className="rounded-2xl border border-black/10 bg-[#f7f5f0] p-4">
                <span className="font-mono text-xs font-bold text-[#d96b27]">{s.n}</span>
                <h3 className="mt-2 text-base font-bold text-[#14161a]">{s.t}</h3>
                <p className="mt-1 text-xs leading-relaxed text-[#5c626e]">{s.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CONSULTATION FORM */}
      <section
        id="build-contact"
        className={`border-t border-black/10 bg-[#f7f5f0] ${
          compact ? 'px-4 py-10' : 'px-8 py-16 lg:px-14'
        }`}
      >
        <div
          className={`mx-auto max-w-6xl grid gap-8 ${
            compact ? 'grid-cols-1' : 'grid-cols-12'
          }`}
        >
          <div className={compact ? '' : 'col-span-5'}>
            <h2 className="font-display text-2xl font-normal tracking-[-0.03em] sm:text-4xl">
              Обсудить стройку
            </h2>
            <p className="mt-2 text-sm text-[#5b616d]">
              Главный инженер перезвонит, проверит участок и подготовит детальную смету.
            </p>
            <a
              href="tel:+74950000000"
              className="mt-5 inline-flex min-h-[44px] items-center gap-2 text-base font-bold text-[#14161a]"
            >
              <Phone className="h-4 w-4 text-[#d96b27]" /> +7 (495) 000-00-00
            </a>
          </div>

          <div
            className={`rounded-3xl border border-black/12 bg-white p-5 sm:p-7 ${
              compact ? '' : 'col-span-7'
            }`}
          >
            {sent ? (
              <div className="py-6 text-center">
                <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
                <h3 className="mt-3 font-display text-xl font-medium">
                  Заявка отправлена
                </h3>
                <p className="mt-1 text-sm text-[#5b616d]">
                  Спасибо, {name}! Свяжемся по номеру {phone}.
                </p>
                <button
                  type="button"
                  onClick={() => setSent(false)}
                  className="mt-4 min-h-[42px] rounded-xl border border-black/15 px-5 text-xs font-bold"
                >
                  Новый расчёт
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                <div className={`grid gap-3 ${compact ? 'grid-cols-1' : 'grid-cols-2'}`}>
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ваше имя"
                    className="min-h-[46px] rounded-xl border border-black/15 bg-[#f7f5f0] px-3.5 text-sm outline-none focus:border-[#d96b27]"
                  />
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+7 (999) 000-00-00"
                    className="min-h-[46px] rounded-xl border border-black/15 bg-[#f7f5f0] px-3.5 text-sm outline-none focus:border-[#d96b27]"
                  />
                </div>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Локация участка, площадь или ссылка на проект"
                  className="w-full rounded-xl border border-black/15 bg-[#f7f5f0] p-3.5 text-sm outline-none focus:border-[#d96b27]"
                />
                {err && <p className="text-xs font-semibold text-[#d96b27]">{err}</p>}
                <button
                  type="submit"
                  className="min-h-[48px] w-full rounded-xl bg-[#14161a] text-sm font-bold text-white transition hover:bg-[#d96b27]"
                >
                  Запросить смету
                </button>
                <p className="text-center text-xs text-slate-400">
                  Демо-заявка · данные никуда не передаются
                </p>
              </form>
            )}
          </div>
        </div>
      </section>

      <footer className="border-t border-black/10 px-5 py-7 text-center text-xs text-[#69707c]">
        © 2026 Монолит Строй · концепт{' '}
        <a
          href="https://t.me/wsakito"
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold text-[#14161a] underline"
        >
          Sakito (@wsakito)
        </a>
      </footer>
    </div>
  );
};
