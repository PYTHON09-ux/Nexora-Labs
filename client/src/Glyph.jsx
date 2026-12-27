import { Canvas, useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import * as THREE from 'three';

const webgl = (() => { try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; } })();
const Mat = ({ color, faint }) => <meshStandardMaterial color={color} transparent={faint} opacity={faint ? 0.45 : 1} />;
const Box = ({ at, size, color, faint }) => <mesh position={at}><boxGeometry args={size} /><Mat color={color} faint={faint} /></mesh>;
const Ball = ({ at, r = 0.16, color }) => <mesh position={at}><sphereGeometry args={[r, 20, 20]} /><Mat color={color} /></mesh>;
function Link({ a, b, color }) {
  const from = new THREE.Vector3(...a), dir = new THREE.Vector3(...b).sub(from);
  const turn = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
  return <mesh position={from.addScaledVector(dir, 0.5)} quaternion={turn}><cylinderGeometry args={[0.025, 0.025, dir.length(), 8]} /><Mat color={color} /></mesh>;
}

const layers = [[-1, 0, 0], [0, 0.8, 0], [0, 0, 0], [0, -0.8, 0], [1, 0, 0]];
const scenes = {
  // Full stack: interface, server and database layers
  web: (c) => <>
    <Box at={[0, 0.75, 0]} size={[2, 0.22, 1.2]} color={c} />
    {[-0.75, -0.55, -0.35].map((x) => <Ball key={x} at={[x, 0.9, 0.35]} r={0.06} color="#FF7A45" />)}
    <Box at={[0, 0.15, 0]} size={[2, 0.4, 1.2]} color={c} faint />
    {[-0.6, 0, 0.6].map((x) => <Ball key={x} at={[x, 0.15, 0.62]} r={0.07} color={c} />)}
    {[-0.5, -0.82].map((y) => <mesh key={y} position={[0, y, 0]}><cylinderGeometry args={[0.8, 0.8, 0.26, 32]} /><Mat color={c} /></mesh>)}
  </>,
  // AI: a small neural network
  ai: (c) => {
    const cols = [[-1, [0.55, -0.55]], [0, [0.85, 0, -0.85]], [1, [0]]].map(([x, ys]) => ys.map((y) => [x, y, 0]));
    return <>{cols.slice(1).flatMap((col, i) => col.flatMap((b) => cols[i].map((a) => <Link key={`${a}${b}`} a={a} b={b} color={c} />)))}
      {cols.flat().map((p) => <Ball key={`${p}`} at={p} r={0.2} color={c} />)}</>;
  },
  // Machine learning: data points with a fitted line
  data: (c) => <>
    <Link a={[-1.1, -0.9, 0]} b={[1.2, -0.9, 0]} color={c} /><Link a={[-1.1, -0.9, 0]} b={[-1.1, 1, 0]} color={c} />
    <Link a={[-1, -0.65, 0]} b={[1.1, 0.85, 0]} color="#FF7A45" />
    {[[-0.8, -0.3], [-0.5, -0.6], [-0.15, 0.25], [0.2, -0.15], [0.5, 0.7], [0.85, 0.35]].map(([x, y]) => <Ball key={x} at={[x, y, 0.1]} r={0.11} color={c} />)}
  </>,
  // Mentorship: two people in conversation
  mentor: (c) => <>
    {[[-0.75, c], [0.75, '#FF7A45']].map(([x, col]) => <group key={x} position-x={x}>
      <Ball at={[0, 0.15, 0]} r={0.3} color={col} />
      <mesh position-y={-0.65}><sphereGeometry args={[0.5, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2]} /><Mat color={col} /></mesh>
    </group>)}
    <Box at={[0, 0.85, 0]} size={[0.9, 0.45, 0.12]} color={c} faint />
    {layers.slice(1, 4).map((_, i) => <Ball key={i} at={[-0.2 + i * 0.2, 0.85, 0.1]} r={0.055} color={c} />)}
  </>,
};

function Scene({ kind, color, fast }) {
  const ref = useRef();
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Rock gently instead of spinning, so each shape stays readable
  useFrame(({ clock }) => { if (!still) ref.current.rotation.y = Math.sin(clock.elapsedTime * (fast ? 3 : 0.8)) * 0.45; });
  return <group ref={ref} rotation-x={0.15}>{scenes[kind](color)}</group>;
}
export default function Glyph({ kind, color, fast }) {
  if (!webgl) return null;
  return (<Canvas camera={{ position: [0, 0, 4], fov: 42 }} dpr={[1, 1.5]} aria-hidden="true">
    <ambientLight intensity={1.3} /><directionalLight position={[2, 3, 4]} intensity={1.8} />
    <Scene kind={kind} color={color} fast={fast} />
  </Canvas>);
}
