import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

const UP = new THREE.Vector3(0, 1, 0);
const rand = (i) => (Math.sin(i * 91.7) * 43758.5453) % 1;

function texture(size, draw) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  draw(c.getContext('2d'), size);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}
const boardArt = () => texture(1024, (g, s) => {
  g.fillStyle = '#0B2A33'; g.fillRect(0, 0, s, s);
  for (let i = 0; i < 700; i++) {
    const x = Math.abs(rand(i + 1)) * s, y = Math.abs(rand(i + 801)) * s;
    g.strokeStyle = '#1D5560'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + (i % 2) * 60, y + ((i + 1) % 2) * 60); g.stroke();
    g.fillStyle = '#9C8A55'; g.beginPath(); g.arc(x, y, 3.5, 0, 7); g.fill();
  }
  g.strokeStyle = g.fillStyle = '#D7E3E6'; g.lineWidth = 3; g.strokeRect(318, 318, 388, 388);
  g.font = '22px monospace'; g.fillText('U1', 318, 305); g.fillText('NEXORA LABS  REV A', 60, 980);
});
const chipArt = () => texture(512, (g, s) => {
  g.fillStyle = '#17181C'; g.fillRect(0, 0, s, s);
  for (let i = 0; i < 9000; i++) { g.fillStyle = i % 2 ? '#202228' : '#101114'; g.fillRect(Math.abs(rand(i + 3)) * s, Math.abs(rand(i + 9007)) * s, 2, 2); }
  g.fillStyle = '#B9BEC9'; g.textAlign = 'center'; g.font = 'bold 120px sans-serif'; g.fillText('NX', 256, 235);
  g.font = '34px monospace'; g.fillText('NEXORA LABS', 256, 310); g.fillText('NXL-2026', 256, 360);
  g.strokeStyle = '#4A4D57'; g.lineWidth = 6; g.beginPath(); g.arc(70, 442, 22, 0, 7); g.stroke();
});

function leadGeometry() {
  const s = new THREE.Shape();
  [[0, 0.2], [0.11, 0.2], [0.16, 0.07], [0.25, 0.07], [0.25, 0.1], [0.18, 0.1], [0.13, 0.23], [0, 0.23]]
    .forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
  return new THREE.ExtrudeGeometry(s, { depth: 0.045, bevelEnabled: false }).translate(0, 0, -0.022);
}

const paths = [0, 1, 2, 3].flatMap((side) => Array.from({ length: 16 }, (_, i) => {
  const o = -0.75 + i * 0.1, bend = o * 0.9;
  return [[1.14, o], [1.45, o], [1.45 + Math.abs(bend), o + bend], [2.5, o + bend]]
    .map(([x, z]) => new THREE.Vector3(x, 0.065, z).applyAxisAngle(UP, side * Math.PI / 2));
}));

const Metal = ({ color }) => <meshStandardMaterial color={color} metalness={1} roughness={0.28} />;
const Part = ({ at, size, color, metal = 0, rough = 0.5, turn = 0 }) => (
  <mesh position={at} rotation-y={turn} castShadow receiveShadow><boxGeometry args={size} />
    <meshStandardMaterial color={color} metalness={metal} roughness={rough} /></mesh>);

function Studio() {
  const { gl, scene } = useThree();
  useEffect(() => {
    const gen = new THREE.PMREMGenerator(gl), env = gen.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = env.texture; scene.environmentIntensity = 0.55;
    return () => { scene.environment = null; env.dispose(); gen.dispose(); };
  }, [gl, scene]);
  return null;
}

function Board({ color, still }) {
  const board = useRef(), pulses = useRef([]);
  const { art, etch, body, lead, curves } = useMemo(() => ({
    art: boardArt(), etch: chipArt(), body: new RoundedBoxGeometry(1.8, 0.28, 1.8, 4, 0.04), lead: leadGeometry(),
    curves: paths.filter((_, i) => i % 3 === 0).map((t) => {
      const p = new THREE.CurvePath(); [0, 1, 2].forEach((i) => p.add(new THREE.LineCurve3(t[i], t[i + 1]))); return p;
    }),
  }), []);
  useFrame(({ pointer, clock }, dt) => {
    curves.forEach((c, i) => pulses.current[i] && c.getPointAt(((still ? 0 : clock.elapsedTime * 0.3) + i * 0.137) % 1, pulses.current[i].position));
    if (still) return;
    board.current.rotation.y = THREE.MathUtils.damp(board.current.rotation.y, 0.65 + pointer.x * 0.45, 3, dt);
    board.current.rotation.x = THREE.MathUtils.damp(board.current.rotation.x, -pointer.y * 0.2, 3, dt);
  });
  return (
    <group ref={board} rotation-y={0.65}>
      <Part at={[0, -0.02, 0]} size={[5.4, 0.16, 5.4]} color="#081C23" />
      <mesh position-y={0.061} rotation-x={-Math.PI / 2} receiveShadow><planeGeometry args={[5.4, 5.4]} /><meshStandardMaterial map={art} roughness={0.55} /></mesh>
      {paths.map((t, i) => [0, 1, 2].map((j) => {
        const a = t[j], b = t[j + 1];
        return <Part key={`${i}-${j}`} at={[(a.x + b.x) / 2, 0.065, (a.z + b.z) / 2]} size={[a.distanceTo(b), 0.006, 0.028]}
          color="#C98F52" metal={1} rough={0.35} turn={-Math.atan2(b.z - a.z, b.x - a.x)} />;
      }))}
      <mesh geometry={body} position-y={0.27} castShadow><meshStandardMaterial color="#17181C" roughness={0.5} metalness={0.2} /></mesh>
      <mesh position-y={0.412} rotation-x={-Math.PI / 2}><planeGeometry args={[1.68, 1.68]} /><meshStandardMaterial map={etch} roughness={0.42} metalness={0.25} /></mesh>
      {[0, 1, 2, 3].map((side) => <group key={side} rotation-y={side * Math.PI / 2}>
        {Array.from({ length: 16 }, (_, i) => <mesh key={i} geometry={lead} position={[0.89, 0, -0.75 + i * 0.1]} castShadow><Metal color="#D5D8DE" /></mesh>)}
        {Array.from({ length: 6 }, (_, i) => <group key={i} position={[2.3, 0.1, -0.95 + i * 0.38]}>
          <Part at={[0, 0, 0]} size={[0.1, 0.08, 0.1]} color={i % 2 ? '#8A6B4A' : '#111216'} />
          {[-0.07, 0.07].map((x) => <Part key={x} at={[x, 0, 0]} size={[0.045, 0.084, 0.104]} color="#C9CDD6" metal={1} rough={0.3} />)}
        </group>)}
      </group>)}
      {[[-1.9, -1.9], [1.9, 1.9]].map(([x, z]) => <group key={x} position={[x, 0, z]}>
        <mesh position-y={0.33} castShadow><cylinderGeometry args={[0.23, 0.23, 0.54, 40]} /><Metal color="#A8B0BF" /></mesh>
        <mesh position-y={0.601} rotation-x={-Math.PI / 2}><circleGeometry args={[0.18, 40]} /><Metal color="#6D7482" /></mesh>
      </group>)}
      {[[-1.9, 1.9], [1.9, -1.9]].map(([x, z]) => <Part key={x} at={[x, 0.15, z]} size={[0.7, 0.18, 0.42]} color="#C4C9D2" metal={1} rough={0.25} />)}
      {curves.map((_, i) => <mesh key={i} ref={(m) => (pulses.current[i] = m)}><sphereGeometry args={[0.026, 8, 8]} /><meshBasicMaterial color={color} toneMapped={false} /></mesh>)}
      <pointLight position={[0, 1.1, 1.4]} color={color} intensity={3} />
    </group>
  );
}
export default function Lattice({ color }) {
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  return (<Canvas shadows camera={{ position: [0, 4.2, 5], fov: 40 }} dpr={[1, 2]} aria-hidden="true"
    eventSource={document.getElementById('root')} eventPrefix="client">
    <Studio />
    <ambientLight intensity={0.25} />
    <directionalLight position={[3, 6, 2]} intensity={2.4} castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.0005} />
    <Board color={color} still={still} />
  </Canvas>);
}
