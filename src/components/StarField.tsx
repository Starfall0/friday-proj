import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

export function StarField({ count = 4000, isWarping = false }: { count?: number, isWarping?: boolean }) {
    const mesh = useRef<THREE.InstancedMesh>(null)
    const dummy = useMemo(() => new THREE.Object3D(), [])

    // Random initial positions & colors
    const particles = useMemo(() => {
        const temp = []
        for (let i = 0; i < count; i++) {
            // Cylindrical distribution
            const r = Math.random() * 50 + 10
            const theta = Math.random() * Math.PI * 2
            const x = r * Math.cos(theta)
            const y = r * Math.sin(theta)
            const z = (Math.random() - 0.5) * 200 - 100

            // Colors: mix of white, blue-ish, orange-ish
            const colorType = Math.random()
            let color = new THREE.Color('white')
            if (colorType > 0.9) color = new THREE.Color('#ffddaa') // Pale Orange
            else if (colorType > 0.8) color = new THREE.Color('#aaddff') // Light Blue

            temp.push({ x, y, z, color })
        }
        return temp
    }, [count])

    useFrame((_state, delta) => {
        if (!mesh.current) return

        // Prevent huge jumps when tabbing back in
        const safeDelta = Math.min(delta, 0.1)

        // Move speed - Warp = 100, Normal = 20
        const currentSpeed = isWarping ? 100 : 20

        particles.forEach((particle, i) => {
            // Update Z
            particle.z += currentSpeed * safeDelta

            // Reset loop
            if (particle.z > 10) {
                // Fix wall effect: Randomize Z reset so they don't all appear at once
                particle.z = -200 - Math.random() * 100

                // Randomize x/y circular again
                const r = Math.random() * 50 + 10
                const theta = Math.random() * Math.PI * 2
                particle.x = r * Math.cos(theta)
                particle.y = r * Math.sin(theta)
            }

            // Update instance matrix
            dummy.position.set(particle.x, particle.y, particle.z)
            // Stretch stars in warp
            const scaleZ = isWarping ? 5 : 1
            dummy.scale.set(1, 1, scaleZ)

            dummy.updateMatrix()

            // Set Color 
            if (mesh.current) {
                mesh.current.setColorAt(i, particle.color)
            }

            mesh.current!.setMatrixAt(i, dummy.matrix)
        })

        if (mesh.current) {
            mesh.current.instanceColor!.needsUpdate = true
        }

        mesh.current.instanceMatrix.needsUpdate = true
    })

    return (
        <instancedMesh ref={mesh} args={[undefined, undefined, count]}>
            {/* BoxGeometry or Octahedron for stars, minimal poly count */}
            <boxGeometry args={[0.2, 0.2, 0.2]} />
            {/* MeshBasicMaterial for bright white, no lighting needed */}
            <meshBasicMaterial color="white" />
        </instancedMesh>
    )
}
