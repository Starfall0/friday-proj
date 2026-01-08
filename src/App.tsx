import { Canvas } from '@react-three/fiber'
import { EffectComposer, Bloom, ChromaticAberration, Vignette, Noise } from '@react-three/postprocessing'
import { StarField } from './components/StarField'
import { Spaceship } from './components/Spaceship'
import { CameraShake } from './components/CameraShake'
import './App.css'
import { Vector2 } from 'three'


import { useState, useEffect, useRef, Suspense } from 'react'
import { HUD } from './components/HUD'
import { GameManager } from './components/GameManager'

function App() {
  const [isWarping, setIsWarping] = useState(false)
  const fuelRef = useRef(100)
  const distanceRef = useRef(0)

  // Keep ref in sync - actually we don't need this anymore as we are using ref as source of truth
  // effectively removing the 'fuel' state variable entirely.

  useEffect(() => {
    const handleDown = () => {
      // Only allow warp if we have fuel
      if (fuelRef.current > 0) setIsWarping(true)
    }
    const handleUp = () => setIsWarping(false)

    // Using refs allows us to bind these once and never re-bind
    window.addEventListener('mousedown', handleDown)
    window.addEventListener('mouseup', handleUp)
    window.addEventListener('blur', handleUp) // Reset on tab out
    return () => {
      window.removeEventListener('mousedown', handleDown)
      window.removeEventListener('mouseup', handleUp)
      window.removeEventListener('blur', handleUp)
    }
  }, []) // Empty dependency array = binds only once!

  return (
    <>
      <HUD isWarping={isWarping} fuel={fuelRef} distance={distanceRef} />
      <Canvas
        camera={{ position: [0, 0, 5], fov: 60 }}
        style={{ background: 'black' }}
      >
        <GameManager
          isWarping={isWarping}
          setIsWarping={setIsWarping}
          fuel={fuelRef}
          distance={distanceRef}
        />
        <Suspense fallback={null}>
          <color attach="background" args={['#000000']} />
          <StarField count={4000} isWarping={isWarping} />
          <Spaceship />
          <CameraShake />
          <EffectComposer>
            <Bloom luminanceThreshold={0.2} luminanceSmoothing={0.9} height={300} intensity={1.5} />
            <ChromaticAberration offset={new Vector2(0.002, 0.002)} />
            <Vignette eskil={false} offset={0.1} darkness={1.1} />
            <Noise opacity={0.02} />
          </EffectComposer>
        </Suspense>

        <ambientLight intensity={1} />
        <directionalLight position={[10, 10, 5]} intensity={2} />
        <fog attach="fog" args={['black', 20, 100]} />
      </Canvas>
    </>
  )
}

export default App
