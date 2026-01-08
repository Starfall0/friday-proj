import { useFrame } from '@react-three/fiber'
import { useEffect, useRef } from 'react'

interface GameManagerProps {
    isWarping: boolean
    setIsWarping: (v: boolean) => void
    fuel: React.MutableRefObject<number>
    distance: React.MutableRefObject<number>
}

export function GameManager({ isWarping, setIsWarping, fuel, distance }: GameManagerProps) {
    const warpRef = useRef(isWarping)
    const lastTimeRef = useRef(Date.now())

    useEffect(() => {
        warpRef.current = isWarping
    }, [isWarping])

    useFrame(() => {
        const now = Date.now()
        // Cap delta to prevent huge jumps if tab was inactive
        const delta = Math.min((now - lastTimeRef.current) / 1000, 0.1)
        lastTimeRef.current = now

        // Distance Calculation
        const speed = warpRef.current ? 50 : 1
        distance.current += speed * delta * 100

        // Fuel Calculation
        if (warpRef.current) {
            // Draining ~15% per second
            fuel.current -= delta * 15
            if (fuel.current <= 0) {
                fuel.current = 0
                setIsWarping(false)
            }
        } else {
            // Recharging ~5% per second
            fuel.current += delta * 5
            if (fuel.current > 100) fuel.current = 100
        }
    })

    return null
}
