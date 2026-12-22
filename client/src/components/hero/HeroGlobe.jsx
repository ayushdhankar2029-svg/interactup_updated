import { useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Line } from '@react-three/drei'
import * as THREE from 'three'
import { ARC_PAIRS, CAMPUS_HUBS } from '@/data/campusHubs'

const GLOBE_RADIUS = 1.92

function latLonToVec3(lat, lon, r = GLOBE_RADIUS) {
  const phi = (90 - lat) * (Math.PI / 180)
  const theta = (lon + 180) * (Math.PI / 180)
  return new THREE.Vector3(
    -r * Math.sin(phi) * Math.cos(theta),
    r * Math.cos(phi),
    r * Math.sin(phi) * Math.sin(theta)
  )
}

function isLand(lat, lon) {
  if (lat >= 7 && lat <= 35 && lon >= 68 && lon <= 90) return true
  if (lat >= 36 && lat <= 64 && lon >= -10 && lon <= 38) return true
  if (lat >= 58 && lat <= 70 && lon >= 6 && lon <= 32) return true
  if (lat >= 4 && lat <= 34 && lon >= -16 && lon <= 42) return true
  if (lat >= -33 && lat <= 4 && lon >= 11 && lon <= 40) return true
  if (lat >= 13 && lat <= 38 && lon >= 36 && lon <= 62) return true
  if (lat >= 42 && lat <= 70 && lon >= 38 && lon <= 165) return true
  if (lat >= 18 && lat <= 46 && lon >= 78 && lon <= 126) return true
  if (lat >= 1 && lat <= 22 && lon >= 94 && lon <= 112) return true
  if (lat >= 31 && lat <= 44 && lon >= 130 && lon <= 145) return true
  if (lat >= -38 && lat <= -12 && lon >= 114 && lon <= 153) return true
  if (lat >= 25 && lat <= 64 && lon >= -132 && lon <= -60) return true
  if (lat >= 10 && lat <= 26 && lon >= -106 && lon <= -78) return true
  if (lat >= 60 && lat <= 80 && lon >= -52 && lon <= -20) return true
  if (lat >= -18 && lat <= 11 && lon >= -78 && lon <= -36) return true
  if (lat >= -52 && lat <= -18 && lon >= -73 && lon <= -52) return true
  return false
}

const FRESNEL_VERT = `
varying vec3 vNormal;
varying vec3 vViewPos;
void main() {
  vNormal = normalize(normalMatrix * normal);
  vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
  vViewPos = -mvPos.xyz;
  gl_Position = projectionMatrix * mvPos;
}
`

const FRESNEL_FRAG = `
uniform vec3 uCoreColor;
uniform vec3 uMidColor;
uniform vec3 uRimColor;
uniform vec3 uGlowColor;
uniform float uDark;
varying vec3 vNormal;
varying vec3 vViewPos;

void main() {
  vec3 N = normalize(vNormal);
  vec3 V = normalize(vViewPos);
  float ndotv = clamp(dot(N, V), 0.0, 1.0);
  float fresnel = pow(1.0 - ndotv, 2.3);
  float spec = pow(clamp(dot(reflect(normalize(vec3(-0.6, 0.75, 0.8)), N), V), 0.0, 1.0), 18.0);

  vec3 col = mix(uMidColor, uCoreColor, pow(ndotv, 1.4));
  col = mix(col, uRimColor, fresnel * 0.92);
  col += uGlowColor * pow(fresnel, 3.0) * (uDark > 0.5 ? 0.65 : 0.35);
  col += vec3(1.0) * spec * (uDark > 0.5 ? 0.24 : 0.55);

  gl_FragColor = vec4(col, uDark > 0.5 ? 0.95 : 0.92);
}
`

const HALO_FRAG = `
uniform vec3 uColor;
uniform float uOpacity;
varying vec3 vNormal;
varying vec3 vViewPos;
void main() {
  float rim = pow(clamp(0.72 - dot(normalize(vNormal), normalize(vViewPos)), 0.0, 1.0), 2.8);
  gl_FragColor = vec4(uColor, rim * uOpacity);
}
`

function FresnelSphere({ isDark }) {
  const matRef = useRef(null)
  const uniforms = useMemo(
    () => ({
      uCoreColor: { value: new THREE.Color('#DBEAFE') },
      uMidColor: { value: new THREE.Color('#93C5FD') },
      uRimColor: { value: new THREE.Color('#2563EB') },
      uGlowColor: { value: new THREE.Color('#6D28D9') },
      uDark: { value: 0 },
    }),
    []
  )

  const haloUniforms = useMemo(
    () => ({
      uColor: { value: new THREE.Color('#38BDF8') },
      uOpacity: { value: 0.5 },
    }),
    []
  )

  const targets = useMemo(
    () => ({
      lCore: new THREE.Color('#FFFFFF'),
      lMid: new THREE.Color('#BFDBFE'),
      lRim: new THREE.Color('#2563EB'),
      lGlow: new THREE.Color('#7C3AED'),
      lHalo: new THREE.Color('#60A5FA'),
      dCore: new THREE.Color('#2563EB'),
      dMid: new THREE.Color('#0F2350'),
      dRim: new THREE.Color('#22D3EE'),
      dGlow: new THREE.Color('#A78BFA'),
      dHalo: new THREE.Color('#38BDF8'),
    }),
    []
  )

  useFrame((_, delta) => {
    const k = Math.min(1, delta * 5)
    uniforms.uCoreColor.value.lerp(isDark ? targets.dCore : targets.lCore, k)
    uniforms.uMidColor.value.lerp(isDark ? targets.dMid : targets.lMid, k)
    uniforms.uRimColor.value.lerp(isDark ? targets.dRim : targets.lRim, k)
    uniforms.uGlowColor.value.lerp(isDark ? targets.dGlow : targets.lGlow, k)
    uniforms.uDark.value = THREE.MathUtils.lerp(uniforms.uDark.value, isDark ? 1 : 0, k)
    haloUniforms.uColor.value.lerp(isDark ? targets.dHalo : targets.lHalo, k)
    haloUniforms.uOpacity.value = THREE.MathUtils.lerp(
      haloUniforms.uOpacity.value,
      isDark ? 0.85 : 0.62,
      k
    )
  })

  return (
    <group>
      <mesh>
        <sphereGeometry args={[GLOBE_RADIUS, 64, 64]} />
        <shaderMaterial
          ref={matRef}
          vertexShader={FRESNEL_VERT}
          fragmentShader={FRESNEL_FRAG}
          uniforms={uniforms}
          transparent
        />
      </mesh>
      <mesh scale={1.16}>
        <sphereGeometry args={[GLOBE_RADIUS, 48, 48]} />
        <shaderMaterial
          vertexShader={FRESNEL_VERT}
          fragmentShader={HALO_FRAG}
          uniforms={haloUniforms}
          transparent
          side={THREE.BackSide}
          depthWrite={false}
        />
      </mesh>
    </group>
  )
}

function SpeechWaveRibbon({ index, isDark, scrollProgressRef }) {
  const lineRef = useRef(null)
  const segments = 120

  const geometry = useMemo(() => {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array((segments + 1) * 3), 3))
    return g
  }, [])

  const color = useMemo(() => {
    if (index % 2 === 0) return isDark ? '#22D3EE' : '#0891B2'
    return isDark ? '#A78BFA' : '#6D28D9'
  }, [index, isDark])

  useFrame((state) => {
    const t = state.clock.elapsedTime
    const sp = scrollProgressRef?.current ?? 0
    const attr = geometry.getAttribute('position')
    const baseR = GLOBE_RADIUS * (1.16 + index * 0.1 + sp * (0.12 + index * 0.09))
    const speed = index % 2 === 0 ? 1.8 - index * 0.2 : -1.5 + index * 0.15

    for (let i = 0; i <= segments; i += 1) {
      const a = (i / segments) * Math.PI * 2
      const ripple =
        Math.sin(a * 7 + t * speed + index * 1.1) * (0.065 + index * 0.02 + sp * 0.08) +
        Math.cos(a * 3 - t * 0.9) * 0.035
      const r = baseR + ripple
      const y = Math.sin(a * 3 + t * 0.8 + index) * 0.12
      attr.setXYZ(i, Math.cos(a) * r, y, Math.sin(a) * r)
    }
    attr.needsUpdate = true
  })

  return (
    <line ref={lineRef} geometry={geometry} rotation={[0.24 - index * 0.07, 0, index * 0.06 - 0.08]}>
      <lineBasicMaterial
        color={color}
        transparent
        opacity={(isDark ? 0.62 : 0.48) - index * 0.1}
      />
    </line>
  )
}

function ContinentDots({ isDark }) {
  const positions = useMemo(() => {
    const pts = []
    const latStep = 3.8
    for (let lat = -58; lat <= 74; lat += latStep) {
      const cosLat = Math.max(0.22, Math.cos((lat * Math.PI) / 180))
      const lonStep = latStep / cosLat
      for (let lon = -180; lon < 180; lon += lonStep) {
        if (isLand(lat, lon)) {
          const v = latLonToVec3(lat, lon, GLOBE_RADIUS + 0.018)
          pts.push(v.x, v.y, v.z)
        }
      }
    }
    return new Float32Array(pts)
  }, [])

  return (
    <points>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={positions.length / 3}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        color={isDark ? '#E0F2FE' : '#0A1D4D'}
        size={0.042}
        sizeAttenuation
        transparent
        opacity={isDark ? 0.72 : 0.48}
        depthWrite={false}
      />
    </points>
  )
}

function TrajectoryArc({ startVec, endVec, color, isHighlighted, isDimmed, speed = 0.22, phase = 0 }) {
  const beadRef = useRef(null)
  const haloRef = useRef(null)

  const curve = useMemo(() => {
    const mid = startVec.clone().add(endVec).multiplyScalar(0.5)
    const dist = startVec.distanceTo(endVec)
    mid.normalize().multiplyScalar(GLOBE_RADIUS + Math.min(0.95, dist * 0.34))
    return new THREE.QuadraticBezierCurve3(startVec, mid, endVec)
  }, [startVec, endVec])

  const points = useMemo(() => curve.getPoints(48), [curve])

  useFrame((state) => {
    const t = (state.clock.elapsedTime * speed + phase) % 1
    if (beadRef.current) curve.getPoint(t, beadRef.current.position)
    if (haloRef.current) curve.getPoint(t, haloRef.current.position)
  })

  const arcOpacity = isHighlighted ? 0.98 : isDimmed ? 0.16 : 0.72

  return (
    <group>
      <Line
        points={points}
        color={color}
        lineWidth={isHighlighted ? 2.9 : 1.75}
        transparent
        opacity={arcOpacity}
      />
      <mesh ref={haloRef}>
        <sphereGeometry args={[isHighlighted ? 0.095 : 0.068, 12, 12]} />
        <meshBasicMaterial color={color} transparent opacity={isDimmed ? 0.12 : 0.44} />
      </mesh>
      <mesh ref={beadRef}>
        <sphereGeometry args={[isHighlighted ? 0.045 : 0.032, 12, 12]} />
        <meshBasicMaterial color="#FFFFFF" transparent opacity={isDimmed ? 0.25 : 1} />
      </mesh>
    </group>
  )
}

function CoordinateRing({ isDark }) {
  const ringRef = useRef(null)
  const tickCount = 72
  const innerR = GLOBE_RADIUS * 1.13
  const outerR = GLOBE_RADIUS * 1.165

  const tickPositions = useMemo(() => {
    const arr = new Float32Array(tickCount * 2 * 3)
    for (let i = 0; i < tickCount; i += 1) {
      const a = (i / tickCount) * Math.PI * 2
      const isMajor = i % 9 === 0
      const r2 = isMajor ? outerR + 0.045 : outerR
      const idx = i * 6
      arr[idx] = Math.cos(a) * innerR
      arr[idx + 1] = 0
      arr[idx + 2] = Math.sin(a) * innerR
      arr[idx + 3] = Math.cos(a) * r2
      arr[idx + 4] = 0
      arr[idx + 5] = Math.sin(a) * r2
    }
    return arr
  }, [innerR, outerR])

  useFrame((_, delta) => {
    if (ringRef.current) ringRef.current.rotation.y += delta * 0.025
  })

  return (
    <group ref={ringRef} rotation={[0.18, 0, -0.06]}>
      <lineSegments>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={tickCount * 2}
            array={tickPositions}
            itemSize={3}
          />
        </bufferGeometry>
        <lineBasicMaterial
          color={isDark ? '#60A5FA' : '#1D4ED8'}
          transparent
          opacity={isDark ? 0.28 : 0.22}
        />
      </lineSegments>
    </group>
  )
}

function OrbitDust({ isDark }) {
  const outerRef = useRef(null)
  const innerRef = useRef(null)

  const makeRing = (count, radius, seed) => {
    const arr = new Float32Array(count * 3)
    for (let i = 0; i < count; i += 1) {
      const a = (i / count) * Math.PI * 2 + seed
      const r = radius + Math.sin(i * 3.7 + seed) * 0.18
      const y = Math.cos(i * 5.3 + seed) * 0.36
      arr[i * 3] = Math.cos(a) * r
      arr[i * 3 + 1] = y
      arr[i * 3 + 2] = Math.sin(a) * r
    }
    return arr
  }

  const outerPos = useMemo(() => makeRing(42, GLOBE_RADIUS * 1.38, 0.4), [])
  const innerPos = useMemo(() => makeRing(28, GLOBE_RADIUS * 1.22, 1.8), [])

  useFrame((_, delta) => {
    if (outerRef.current) outerRef.current.rotation.y += delta * 0.045
    if (innerRef.current) innerRef.current.rotation.y -= delta * 0.06
  })

  return (
    <group>
      <points ref={outerRef} rotation={[0.26, 0, -0.14]}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" count={42} array={outerPos} itemSize={3} />
        </bufferGeometry>
        <pointsMaterial
          color={isDark ? '#22D3EE' : '#0891B2'}
          size={0.045}
          sizeAttenuation
          transparent
          opacity={isDark ? 0.52 : 0.38}
          depthWrite={false}
        />
      </points>
      <points ref={innerRef} rotation={[-0.2, 0, 0.18]}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" count={28} array={innerPos} itemSize={3} />
        </bufferGeometry>
        <pointsMaterial
          color={isDark ? '#A78BFA' : '#6D28D9'}
          size={0.038}
          sizeAttenuation
          transparent
          opacity={isDark ? 0.44 : 0.3}
          depthWrite={false}
        />
      </points>
    </group>
  )
}

function HubPin({ hub, isActive, isDark, onSelect, onHover }) {
  const pos = useMemo(() => latLonToVec3(hub.lat, hub.lon, GLOBE_RADIUS + 0.025), [hub.lat, hub.lon])
  const pingRef = useRef(null)
  const pingMatRef = useRef(null)
  const pinColor = hub.primary
    ? isDark
      ? '#22D3EE'
      : '#1D4ED8'
    : isDark
      ? '#A78BFA'
      : '#0891B2'

  // Expanding hotspot-ping ripple inspired by Maison Orvelle
  useFrame((state) => {
    if (!pingRef.current || !pingMatRef.current) return
    const cycle = ((state.clock.elapsedTime * 0.65 + (hub.lat * 0.07)) % 1 + 1) % 1
    const scale = isActive ? 1.35 + cycle * 2.1 : 0.8 + cycle * 1.9
    pingRef.current.scale.setScalar(scale)
    pingMatRef.current.opacity = (1 - cycle) * (isActive ? 0.62 : 0.38)
  })

  return (
    <group position={pos}>
      <mesh
        visible={false}
        onClick={(e) => {
          e.stopPropagation()
          onSelect(hub)
        }}
        onPointerOver={(e) => {
          e.stopPropagation()
          document.body.style.cursor = 'pointer'
          onHover(hub.id)
        }}
        onPointerOut={() => {
          document.body.style.cursor = ''
          onHover(null)
        }}
      >
        <sphereGeometry args={[0.28, 12, 12]} />
        <meshBasicMaterial />
      </mesh>

      <mesh ref={pingRef}>
        <sphereGeometry args={[hub.primary ? 0.088 : 0.062, 16, 16]} />
        <meshBasicMaterial ref={pingMatRef} color={pinColor} transparent opacity={0.38} depthWrite={false} />
      </mesh>
      <mesh scale={isActive ? 1.35 : 1}>
        <sphereGeometry args={[hub.primary ? 0.052 : 0.038, 16, 16]} />
        <meshBasicMaterial color={pinColor} />
      </mesh>
      <mesh>
        <sphereGeometry args={[hub.primary ? 0.022 : 0.016, 12, 12]} />
        <meshBasicMaterial color="#FFFFFF" />
      </mesh>
    </group>
  )
}

function GlobeRig({ isDark, activeHubId, onHoverHub, onSelectHub, scrollProgressRef, pointerRef }) {
  const groupRef = useRef(null)
  const driftRef = useRef(0)

  const hubMap = useMemo(() => {
    const map = {}
    CAMPUS_HUBS.forEach((h) => {
      map[h.id] = { ...h, vec: latLonToVec3(h.lat, h.lon, GLOBE_RADIUS + 0.025) }
    })
    return map
  }, [])

  useFrame((state, delta) => {
    if (!groupRef.current) return
    const sp = scrollProgressRef?.current ?? 0
    const px = pointerRef?.current?.x ?? state.pointer.x
    const py = pointerRef?.current?.y ?? state.pointer.y
    const k = Math.min(1, delta * 3.2)

    // Subtle interactive rotation bias toward the hovered campus hub
    const activeHub = activeHubId ? hubMap[activeHubId] : null
    const hubBiasY = activeHub
      ? THREE.MathUtils.clamp((77.2 - activeHub.lon) * (Math.PI / 180) * 0.38, -0.58, 0.58)
      : 0
    const hubBiasX = activeHub
      ? THREE.MathUtils.clamp((activeHub.lat - 22) * (Math.PI / 180) * 0.28, -0.22, 0.22)
      : 0

    driftRef.current += delta * (activeHub ? 0.012 : 0.06)
    const targetRotY = -2.72 + driftRef.current + hubBiasY + px * 0.28 + sp * 0.78
    const targetRotX = 0.24 + hubBiasX + py * 0.14 + sp * 0.2
    const targetScale = 1 + sp * 0.16

    groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, targetRotY, k)
    groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, targetRotX, k)
    groupRef.current.scale.setScalar(
      THREE.MathUtils.lerp(groupRef.current.scale.x, targetScale, k)
    )
  })

  return (
    <group ref={groupRef}>
      <FresnelSphere isDark={isDark} />
      <ContinentDots isDark={isDark} />
      <CoordinateRing isDark={isDark} />

      {[0, 1, 2, 3].map((idx) => (
        <SpeechWaveRibbon
          key={idx}
          index={idx}
          isDark={isDark}
          scrollProgressRef={scrollProgressRef}
        />
      ))}

      <OrbitDust isDark={isDark} />

      {ARC_PAIRS.map(([a, b], idx) => {
        const isHighlighted = activeHubId === a || activeHubId === b
        const isDimmed = Boolean(activeHubId) && !isHighlighted
        const color =
          idx % 3 === 0
            ? isDark
              ? '#22D3EE'
              : '#0891B2'
            : idx % 3 === 1
              ? isDark
                ? '#60A5FA'
                : '#1D4ED8'
              : isDark
                ? '#A78BFA'
                : '#6D28D9'
        return (
          <TrajectoryArc
            key={`${a}-${b}`}
            startVec={hubMap[a].vec}
            endVec={hubMap[b].vec}
            color={color}
            isHighlighted={isHighlighted}
            isDimmed={isDimmed}
            speed={0.2 + (idx % 3) * 0.04}
            phase={idx * 0.14}
          />
        )
      })}

      {CAMPUS_HUBS.map((hub) => (
        <HubPin
          key={hub.id}
          hub={hub}
          isActive={activeHubId === hub.id}
          isDark={isDark}
          onHover={onHoverHub}
          onSelect={onSelectHub}
        />
      ))}
    </group>
  )
}

export function HeroGlobe({
  theme = 'light',
  activeHubId,
  onHoverHub,
  onSelectHub,
  scrollProgressRef,
  pointerRef,
  isVisible = true,
  onContextLost,
}) {
  return (
    <Canvas
      dpr={[1, 1.75]}
      frameloop={isVisible ? 'always' : 'never'}
      camera={{ position: [0, 0.2, 5.75], fov: 44 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      onCreated={({ gl }) => {
        gl.domElement.addEventListener('webglcontextlost', (e) => {
          e.preventDefault()
          onContextLost?.()
        })
      }}
      aria-hidden="true"
      className="h-full w-full"
    >
      <GlobeRig
        isDark={theme === 'dark'}
        activeHubId={activeHubId}
        onHoverHub={onHoverHub}
        onSelectHub={onSelectHub}
        scrollProgressRef={scrollProgressRef}
        pointerRef={pointerRef}
      />
    </Canvas>
  )
}

export default HeroGlobe
