import { useGLTF } from '@react-three/drei'
import { useRef } from 'react'
import { Group } from 'three'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

export function Spaceship() {
    const spaceship = useGLTF('/models/spaceship.glb')
    const pilot = useGLTF('/models/pilot.glb')

    const shipRef = useRef<Group>(null)

    useFrame((state) => {
        if (!shipRef.current) return

        const { x, y } = state.pointer

        // Target rotation
        const targetRotationZ = -x * 0.5 // Roll
        const targetRotationX = -y * 0.2 // Pitch

        // Smooth interpolation
        shipRef.current.rotation.z = THREE.MathUtils.lerp(shipRef.current.rotation.z, targetRotationZ, 0.1)
        shipRef.current.rotation.x = THREE.MathUtils.lerp(shipRef.current.rotation.x, targetRotationX, 0.1)
    })

    return (
        <group ref={shipRef} position={[0, -1, -2]}>
            {/* Main Ship - scaled down significantly, rotated to face forward (-z) */}
            <primitive
                object={spaceship.scene}
                scale={0.1}
                rotation={[-Math.PI / 2, 0, 0]}
            />

            {/* Pilot - scaled to match ship */}
            <primitive
                object={pilot.scene}
                position={[0, 0.1, 0.2]}
                scale={0.05}
                rotation={[0, 0, 0]}
            />

            {/* Engine Lights */}
            <pointLight position={[0, 0.2, 1.5]} intensity={1} color="orange" distance={3} />
        </group>
    )
}

// Preload models
useGLTF.preload('/models/spaceship.glb')
useGLTF.preload('/models/pilot.glb')
