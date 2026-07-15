import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

const FLOOR_RADIUS = 220

const vertexShader = `
  varying vec2 vUv;
  varying vec3 vLocal;

  void main() {
    vUv = uv;
    vLocal = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

// Concentric rings + a slow radial sweep. Reads as a field of influence around the
// Core rather than a CAD grid, and fades to nothing before the world bounds so
// there is no hard edge to walk off.
const fragmentShader = `
  uniform float uTime;
  uniform vec3 uColor;
  uniform float uRadius;

  varying vec3 vLocal;

  void main() {
    float dist = length(vLocal.xy);
    float radial = dist / uRadius;

    // Rings, tightening towards the centre.
    float rings = sin(dist * 0.35 - uTime * 0.25);
    rings = smoothstep(0.965, 1.0, rings);

    // Faint spokes so orientation is readable when standing still.
    float angle = atan(vLocal.y, vLocal.x);
    float spokes = smoothstep(0.992, 1.0, sin(angle * 12.0));
    spokes *= smoothstep(1.0, 0.25, radial);

    // A single pulse travelling outwards from the Core.
    float sweep = smoothstep(0.06, 0.0, abs(radial - fract(uTime * 0.045)));

    float intensity = rings * 0.28 + spokes * 0.16 + sweep * 0.22;

    // Bright near the Core, gone by the rim. Keep a soft hole at the very centre
    // so the floor frames the nucleus instead of glowing over it.
    float falloff = smoothstep(1.0, 0.05, radial) * smoothstep(0.02, 0.14, radial);
    intensity *= falloff;
    intensity += falloff * falloff * 0.02;

    if (intensity < 0.002) discard;

    gl_FragColor = vec4(uColor * intensity, intensity * 0.7);
  }
`

export default function NeuralFloor({ color = '#00FFCC', radius = FLOOR_RADIUS }) {
  const materialRef = useRef(null)

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uColor: { value: new THREE.Color(color) },
      uRadius: { value: radius },
    }),
    [color, radius],
  )

  useFrame(({ clock }) => {
    if (materialRef.current) {
      materialRef.current.uniforms.uTime.value = clock.elapsedTime
    }
  })

  return (
    <mesh name="neural-floor" rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 0]}>
      <circleGeometry args={[radius, 128]} />
      <shaderMaterial
        ref={materialRef}
        uniforms={uniforms}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        transparent
        depthWrite={false}
        side={THREE.DoubleSide}
        blending={THREE.AdditiveBlending}
      />
    </mesh>
  )
}
