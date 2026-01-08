import React, { useState, useEffect, useRef } from 'react';
import './HUD.css';

interface HUDProps {
    isWarping?: boolean;
    fuel: React.MutableRefObject<number>;
    distance: React.MutableRefObject<number>;
}

export const HUD: React.FC<HUDProps> = ({ isWarping = false, fuel, distance }) => {
    const [velocity, setVelocity] = useState(5400);
    const fuelBarRef = useRef<HTMLDivElement>(null);
    const distRef = useRef<HTMLDivElement>(null);
    const fuelTextRef = useRef<HTMLSpanElement>(null); /* Add ref for text percentage */

    useEffect(() => {
        let interval: number;
        if (isWarping) {
            // Ramp up
            interval = setInterval(() => {
                setVelocity(v => {
                    if (v < 299792) return v + 5000 + Math.random() * 1000;
                    return 299792 + Math.random() * 500; // Jitter at max speed
                });
            }, 50);
        } else {
            // Ramp down
            interval = setInterval(() => {
                setVelocity(v => {
                    if (v > 5400) return v - 8000;
                    return 5400;
                });
            }, 50);
        }
        return () => clearInterval(interval);
    }, [isWarping]);

    // High-performance direct DOM update loop
    useEffect(() => {
        let rAF: number;

        const tick = () => {
            // Update Fuel Bar Width
            if (fuelBarRef.current) {
                const f = fuel.current;
                fuelBarRef.current.style.width = `${f}%`;
                // Optional: Update color based on threshold directly if needed, 
                // but keeping it simple for now or replicating the logic:
                fuelBarRef.current.style.background = f < 30 ? 'red' : 'cyan';
            }

            // Update Fuel Text
            if (fuelTextRef.current) {
                fuelTextRef.current.innerText = `${Math.floor(fuel.current)}%`;
            }

            // Update Distance Text
            if (distRef.current) {
                // Format: TRAVEL: 123,456 km
                // We only want to update the number part ideally to avoid text thrashing, but innerText is fast enough here.
                // Actually the DOM structure has "TRAVEL: " as text node then the number.
                // Let's just update the specific text node or span.
                // Checking structure: "TRAVEL: {Math.floor(distance).toLocaleString()} km"
                // Easier to just target the logic.
                distRef.current.innerText = Math.floor(distance.current).toLocaleString();
            }

            rAF = requestAnimationFrame(tick);
        };

        tick();
        return () => cancelAnimationFrame(rAF);
    }, []); // Run once on mount

    return (
        <div className="hud-container">
            {/* Left Sidebar */}
            <div className="hud-sidebar hud-left">
                <div className="hud-panel">
                    <h3>Nav</h3>
                    <div className="hud-text-small">
                        SECTOR: 7G-alpha<br />
                        TRAVEL: <span ref={distRef}>0</span> km
                    </div>
                </div>

                <div className="hud-panel">
                    <h3>Systems</h3>
                    <div className="hud-text-small">
                        ENGINES: <span className="blink">ONLINE</span><br />
                        POWER LEVELS:
                    </div>
                    <div className="hud-chart-row">
                        {[...Array(8)].map((_, i) => (
                            <div
                                key={i}
                                className="hud-chart-bar"
                                style={{ animationDelay: `${Math.random()} s`, height: `${20 + Math.random() * 80}% ` }}
                            />
                        ))}
                    </div>
                </div>

                <div className="hud-line" style={{ width: '100%' }}></div>

                <div className="hud-panel">
                    <h3>Reactor</h3>
                    <div className="hud-reactor">
                        <div className="hud-reactor-ring"></div>
                        <div className="hud-reactor-ring" style={{ width: '40px', height: '40px', top: '10px', left: '10px', animationDirection: 'reverse', animationDuration: '3s' }}></div>
                        <div className="hud-reactor-core"></div>
                    </div>
                    <div className="hud-text-small" style={{ textAlign: 'center' }}>
                        CORE TEMP: NORMAL
                    </div>
                </div>
            </div>

            {/* Right Sidebar */}
            <div className="hud-sidebar hud-right">
                <div className="hud-panel" style={{ textAlign: 'right' }}>
                    <h3>Telemetry</h3>
                    <div className="hud-text-small">
                        VELOCITY: {velocity.toLocaleString()} m/s<br />
                        FUEL: <span ref={fuelTextRef}>{Math.floor(fuel.current)}%</span>
                    </div>
                    <div style={{ width: '100%', height: '4px', background: '#004444', marginBottom: '10px' }}>
                        <div ref={fuelBarRef} style={{ width: '100%', height: '100%', background: 'cyan', transition: 'none' }}></div> {/* removed transition for instant response */}
                    </div>
                    <div className="hud-chart-row" style={{ justifyContent: 'flex-end' }}>
                        {[...Array(5)].map((_, i) => (
                            <div
                                key={i}
                                className="hud-chart-bar"
                                style={{ animationDelay: `${Math.random()} s`, background: 'tomato', height: `${30 + Math.random() * 50}% ` }}
                            />
                        ))}
                    </div>
                </div>

                <div className="hud-line" style={{ width: '100%', alignSelf: 'flex-end' }}></div>

                <div className="hud-panel" style={{ textAlign: 'right' }}>
                    <h3>Log</h3>
                    <div className="hud-text-small">
                        Scanning area...<br />
                        Sector clear.<br />
                        <span style={{ opacity: 0.5 }}>...awaiting input</span>
                    </div>
                </div>
            </div>
        </div>
    );
};
