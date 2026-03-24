import { useRef, useMemo } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import * as THREE from 'three'

/* ── Starfield ── */
function Stars() {
  const ref = useRef<THREE.Points>(null!)
  const N = 4000
  const pos = useMemo(() => {
    const a = new Float32Array(N * 3)
    for (let i = 0; i < N; i++) {
      a[i*3]   = (Math.random() - 0.5) * 60
      a[i*3+1] = (Math.random() - 0.5) * 60
      a[i*3+2] = (Math.random() - 0.5) * 60
    }
    return a
  }, [])
  useFrame(s => {
    ref.current.rotation.y = s.clock.elapsedTime * 0.012
    ref.current.rotation.x = s.clock.elapsedTime * 0.006
  })
  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[pos, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.06} color="#ffffff" transparent opacity={0.55} sizeAttenuation />
    </points>
  )
}

/* ── Glowing orbs ── */
function Orb({ pos, col, speed }: { pos: [number,number,number]; col: string; speed: number }) {
  const ref = useRef<THREE.Mesh>(null!)
  useFrame(s => {
    ref.current.position.y = pos[1] + Math.sin(s.clock.elapsedTime * speed + pos[0]) * 1.2
    ref.current.rotation.x = s.clock.elapsedTime * 0.4
    ref.current.rotation.z = s.clock.elapsedTime * 0.25
  })
  return (
    <mesh ref={ref} position={pos}>
      <icosahedronGeometry args={[0.55, 1]} />
      <meshBasicMaterial color={col} wireframe transparent opacity={0.18} />
    </mesh>
  )
}

/* ── Torus ring ── */
function Ring() {
  const ref = useRef<THREE.Mesh>(null!)
  useFrame(s => {
    ref.current.rotation.x = s.clock.elapsedTime * 0.18
    ref.current.rotation.y = s.clock.elapsedTime * 0.12
  })
  return (
    <mesh ref={ref} position={[5, 0, -6]}>
      <torusGeometry args={[2.5, 0.015, 8, 80]} />
      <meshBasicMaterial color="#00ff96" transparent opacity={0.2} />
    </mesh>
  )
}

/* ── DNA helix ── */
function DNA() {
  const g = useRef<THREE.Group>(null!)
  const [c1, c2] = useMemo(() => {
    const p1: THREE.Vector3[] = [], p2: THREE.Vector3[] = []
    for (let i = 0; i < 200; i++) {
      const t = (i / 200) * Math.PI * 10
      const y = (i / 200) * 22 - 11
      p1.push(new THREE.Vector3(Math.cos(t) * 1.2, y, Math.sin(t) * 1.2))
      p2.push(new THREE.Vector3(Math.cos(t + Math.PI) * 1.2, y, Math.sin(t + Math.PI) * 1.2))
    }
    return [new THREE.CatmullRomCurve3(p1), new THREE.CatmullRomCurve3(p2)]
  }, [])
  useFrame(s => {
    g.current.rotation.y = s.clock.elapsedTime * 0.22
    g.current.position.x = -7 + Math.sin(s.clock.elapsedTime * 0.15) * 1.5
  })
  return (
    <group ref={g}>
      <mesh><tubeGeometry args={[c1, 200, 0.025, 5, false]} /><meshBasicMaterial color="#00ff96" transparent opacity={0.3} /></mesh>
      <mesh><tubeGeometry args={[c2, 200, 0.025, 5, false]} /><meshBasicMaterial color="#00d4ff" transparent opacity={0.3} /></mesh>
    </group>
  )
}

export default function ParticleBackground() {
  return (
    <div className="fixed inset-0 z-0">
      <Canvas camera={{ position: [0, 0, 12], fov: 55 }} gl={{ antialias: true }}>
        <Stars />
        <DNA />
        <Ring />
        <Orb pos={[-8, 3, -4]} col="#00ff96" speed={0.6} />
        <Orb pos={[7, -2, -5]} col="#a78bfa" speed={0.8} />
        <Orb pos={[2, 5, -8]} col="#00d4ff" speed={0.5} />
      </Canvas>
    </div>
  )
}
