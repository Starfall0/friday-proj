import { useFrame } from "@react-three/fiber"
import { useEffect, useState } from "react"
import * as THREE from "three"

// Simple Camera Shake that listens to Warp State
export function CameraShake() {
    const [warp, setWarp] = useState(false)

    // Listen to same events as StarField to sync state
    // ideally this state should be lifted to App, but this is a quick decoupled way
    useEffect(() => {
        const handleDown = () => setWarp(true)
        const handleUp = () => setWarp(false)
        window.addEventListener('mousedown', handleDown)
        window.addEventListener('mouseup', handleUp)
        return () => {
            window.removeEventListener('mousedown', handleDown)
            window.removeEventListener('mouseup', handleUp)
        }
    }, [])

    useFrame((state) => {
        if (warp) {
            // Random shake
            const shakeIntensity = 0.05
            const rx = (Math.random() - 0.5) * shakeIntensity
            const ry = (Math.random() - 0.5) * shakeIntensity


            // Apply to camera position offset or rotation
            // We'll shake position slightly
            state.camera.position.x = THREE.MathUtils.lerp(state.camera.position.x, rx, 0.1)
            state.camera.position.y = THREE.MathUtils.lerp(state.camera.position.y, ry, 0.1)
        } else {
            // Reset to 0,0
            state.camera.position.x = THREE.MathUtils.lerp(state.camera.position.x, 0, 0.1)
            state.camera.position.y = THREE.MathUtils.lerp(state.camera.position.y, 0, 0.1)
        }
    })

    return null
}
