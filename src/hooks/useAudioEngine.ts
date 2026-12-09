import { useCallback, useEffect, useRef, useState } from 'react';

export interface AudioEnergy {
  bass: number;
  mid: number;
  treble: number;
  level: number;
  bins: Uint8Array<ArrayBuffer>;
}

// Shared mutable energy object for 60fps Three.js & Canvas reads without React re-renders
export const sharedAudioEnergy: AudioEnergy = {
  bass: 0,
  mid: 0,
  treble: 0,
  level: 0,
  bins: new Uint8Array(new ArrayBuffer(64)),
};

export function useAudioEngine(src: string, isStill: boolean) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const ctxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const rafRef = useRef<number>(0);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const ensureGraph = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || ctxRef.current) return;
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      const source = ctx.createMediaElementSource(audio);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 128;
      analyser.smoothingTimeConstant = 0.78;
      source.connect(analyser);
      analyser.connect(ctx.destination);
      ctxRef.current = ctx;
      analyserRef.current = analyser;
      sharedAudioEnergy.bins = new Uint8Array(new ArrayBuffer(analyser.frequencyBinCount));
    } catch {
      ctxRef.current = null;
    }
  }, []);

  useEffect(() => {
    const audio = new Audio(src);
    audio.loop = true;
    audio.preload = 'metadata';
    audio.crossOrigin = 'anonymous';
    audio.volume = 0.58;
    audioRef.current = audio;

    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);
    const onMeta = () => setDuration(Number.isFinite(audio.duration) ? audio.duration : 0);
    const onTime = () => setCurrentTime(audio.currentTime || 0);

    audio.addEventListener('play', onPlay);
    audio.addEventListener('pause', onPause);
    audio.addEventListener('loadedmetadata', onMeta);
    audio.addEventListener('timeupdate', onTime);

    return () => {
      cancelAnimationFrame(rafRef.current);
      audio.pause();
      audio.removeEventListener('play', onPlay);
      audio.removeEventListener('pause', onPause);
      audio.removeEventListener('loadedmetadata', onMeta);
      audio.removeEventListener('timeupdate', onTime);
    };
  }, [src]);

  useEffect(() => {
    let active = true;
    const tick = () => {
      if (!active) return;
      const audio = audioRef.current;
      const analyser = analyserRef.current;
      const playing = Boolean(audio && !audio.paused);

      if (analyser && playing && !isStill) {
        analyser.getByteFrequencyData(sharedAudioEnergy.bins);
        const d = sharedAudioEnergy.bins;
        const bass = (d[1] + d[2] + d[3] + d[4]) / (4 * 255);
        const mid = (d[8] + d[10] + d[12] + d[14]) / (4 * 255);
        const treble = (d[20] + d[24] + d[28] + d[32]) / (4 * 255);
        sharedAudioEnergy.bass += (bass - sharedAudioEnergy.bass) * 0.32;
        sharedAudioEnergy.mid += (mid - sharedAudioEnergy.mid) * 0.28;
        sharedAudioEnergy.treble += (treble - sharedAudioEnergy.treble) * 0.25;
        sharedAudioEnergy.level = sharedAudioEnergy.bass;
      } else {
        sharedAudioEnergy.bass *= 0.9;
        sharedAudioEnergy.mid *= 0.9;
        sharedAudioEnergy.treble *= 0.9;
        sharedAudioEnergy.level *= 0.9;
        sharedAudioEnergy.bins.fill(0);
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      active = false;
      cancelAnimationFrame(rafRef.current);
    };
  }, [isStill]);

  const play = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio) return;
    ensureGraph();
    if (ctxRef.current?.state === 'suspended') {
      try {
        await ctxRef.current.resume();
      } catch {
        // ignore
      }
    }
    try {
      await audio.play();
      localStorage.removeItem('sakito-muted');
    } catch {
      // autoplay blocked until next gesture
    }
  }, [ensureGraph]);

  const pause = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.pause();
    localStorage.setItem('sakito-muted', '1');
  }, []);

  const toggle = useCallback(() => {
    if (audioRef.current?.paused) {
      void play();
    } else {
      pause();
    }
  }, [play, pause]);

  const seekTo = useCallback((ratio: number) => {
    const audio = audioRef.current;
    if (!audio || !audio.duration) return;
    audio.currentTime = Math.max(0, Math.min(1, ratio)) * audio.duration;
    setCurrentTime(audio.currentTime);
  }, []);

  return {
    isPlaying,
    currentTime,
    duration,
    play,
    pause,
    toggle,
    seekTo,
  };
}

export function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return '0:00';
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}
