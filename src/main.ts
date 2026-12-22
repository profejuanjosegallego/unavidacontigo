import Phaser from 'phaser'; import './styles/main.css';
import { save } from './systems/SaveManager'; import { audio } from './systems/AudioManager'; import { input } from './systems/InputManager';
import { MainMenuScene } from './scenes/MainMenuScene'; import { IntroScene } from './scenes/IntroScene'; import { WorldMapScene } from './scenes/WorldMapScene'; import { SunsetScene } from './scenes/SunsetScene';
import { FirstDateScene } from './scenes/worlds/FirstDateScene'; import { FirstKissScene } from './scenes/worlds/FirstKissScene'; import { FirstHomeScene } from './scenes/worlds/FirstHomeScene'; import { Christmas2024Scene } from './scenes/worlds/Christmas2024Scene'; import { AdventuresScene } from './scenes/worlds/AdventuresScene'; import { SportsScene } from './scenes/worlds/SportsScene'; import { AchievementsScene } from './scenes/worlds/AchievementsScene'; import { Christmas2025Scene } from './scenes/worlds/Christmas2025Scene'; import { WeddingScene } from './scenes/worlds/WeddingScene'; import { HoneymoonScene } from './scenes/worlds/HoneymoonScene'; import { NewHomeScene } from './scenes/worlds/NewHomeScene'; import { FamilyTravelScene } from './scenes/worlds/FamilyTravelScene'; import { Christmas2026Scene } from './scenes/worlds/Christmas2026Scene'; import { FutureScene } from './scenes/worlds/FutureScene';

/** Resolución virtual: un píxel del juego = un número entero de píxeles reales, para que nada se vea borroso. */
function medidas() { const dpr = window.devicePixelRatio || 1, W = window.innerWidth * dpr, H = window.innerHeight * dpr, z = Math.max(1, Math.round(Math.min(W, H) / 280)); return { w: Math.max(64, Math.ceil(W / z)), h: Math.max(64, Math.ceil(H / z)), zoom: z / dpr }; }

async function iniciar(): Promise<void> {
  audio.aj = save.cfg.audio;
  await Promise.race([Promise.all(['600 20px Pixel', '600 17px Texto', '800 17px Texto'].map((f) => document.fonts.load(f))), new Promise((r) => setTimeout(r, 2500))]).catch(() => undefined);
  const m = medidas();
  const juego = new Phaser.Game({ type: Phaser.AUTO, parent: 'juego', backgroundColor: '#1c1530', pixelArt: true, antialias: false, roundPixels: true, banner: false, audio: { noAudio: true }, input: { keyboard: false }, scale: { mode: Phaser.Scale.NONE, width: m.w, height: m.h, zoom: m.zoom }, scene: [MainMenuScene, IntroScene, WorldMapScene, SunsetScene, FirstDateScene, FirstKissScene, FirstHomeScene, Christmas2024Scene, AdventuresScene, SportsScene, AchievementsScene, Christmas2025Scene, WeddingScene, HoneymoonScene, NewHomeScene, FamilyTravelScene, Christmas2026Scene, FutureScene] });
  const ajustar = () => { const q = medidas(); juego.scale.setZoom(q.zoom); juego.scale.resize(q.w, q.h); }; window.addEventListener('resize', ajustar); window.addEventListener('orientationchange', () => setTimeout(ajustar, 250));
  document.getElementById('carga')?.remove(); window.addEventListener('pagehide', () => save.guardar());
  // evita zoom y menús accidentales mientras se juega
  for (const e of ['gesturestart', 'contextmenu', 'dblclick']) document.addEventListener(e, (x) => x.preventDefault());
  if (new URLSearchParams(location.search).has('prueba')) (window as unknown as Record<string, unknown>).__lj = { juego, save, audio, input };
}
void iniciar();
