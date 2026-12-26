import { Canvas, useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';

function Network({ still }) {
  const ref = useRef();
  const [nodes, links] = useMemo(() => {
    const pts = Array.from({ length: 160 }, (_, i) => {
      const y = 1 - (i / 159) * 2, r = Math.sqrt(1 - y * y), a = i * 2.39996;
      return new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r).multiplyScalar(2.1);
    });
    const seg = [];
    pts.forEach((p, i) => pts.slice(i + 1).forEach((q) => p.distanceTo(q) < 0.72 && seg.push(p, q)));
    return [new THREE.BufferGeometry().setFromPoints(pts), new THREE.BufferGeometry().setFromPoints(seg)];
  }, []);
  useFrame(({ pointer }, dt) => {
    if (still) return;
    ref.current.rotation.y += dt * 0.12 + pointer.x * dt * 0.4;
    ref.current.rotation.x = THREE.MathUtils.damp(ref.current.rotation.x, -pointer.y * 0.35, 3, dt);
  });
  return (
    <group ref={ref}>
      <points geometry={nodes}><pointsMaterial size={0.06} color="#22D3EE" /></points>
      <lineSegments geometry={links}><lineBasicMaterial color="#8B5CF6" transparent opacity={0.35} /></lineSegments>
    </group>
  );
}
export default function Lattice() {
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  return <Canvas camera={{ position: [0, 0, 5.6], fov: 48 }} dpr={[1, 1.5]} aria-hidden="true"><Network still={still} /></Canvas>;
}
