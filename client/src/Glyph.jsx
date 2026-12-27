import { Canvas, useFrame } from '@react-three/fiber';
import { useRef } from 'react';

const webgl = (() => { try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; } })();
const shapes = {
  web: <torusKnotGeometry args={[0.8, 0.22, 80, 10]} />, ai: <icosahedronGeometry args={[1.25, 1]} />,
  data: <cylinderGeometry args={[0.95, 0.95, 1.5, 20, 4]} />, mentor: <torusGeometry args={[0.95, 0.38, 12, 32]} />,
};
function Shape({ kind, color, fast }) {
  const ref = useRef();
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  useFrame((_, dt) => { if (still) return; ref.current.rotation.x += dt * (fast ? 1.4 : 0.25); ref.current.rotation.y += dt * (fast ? 1.8 : 0.35); });
  return <mesh ref={ref} rotation={[0.5, 0.4, 0]}>{shapes[kind]}<meshBasicMaterial wireframe color={color} /></mesh>;
}
export default function Glyph({ kind, color = '#14151A', fast }) {
  if (!webgl) return null;
  return <Canvas camera={{ position: [0, 0, 4], fov: 45 }} dpr={[1, 1.5]} aria-hidden="true"><Shape kind={kind} color={color} fast={fast} /></Canvas>;
}
