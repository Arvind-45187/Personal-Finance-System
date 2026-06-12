import React, { useEffect, useState } from 'react';

const SplashScreen = () => {
    const [isVisible, setIsVisible] = useState(true);
    const [fadeOut, setFadeOut] = useState(false);

    // Generate binary/data fragments for the background
    const fragments = Array.from({ length: 40 }).map((_, i) => ({
        id: i,
        left: `${Math.random() * 100}%`,
        delay: `${Math.random() * 6}s`,
        content: Math.random() > 0.5 ? '1' : '0',
        duration: `${Math.random() * 4 + 4}s`
    }));

    useEffect(() => {
        // Cinematic flow timing (Speed up to 4.5 seconds total)
        const fadeTimer = setTimeout(() => {
            setFadeOut(true);
        }, 4200);

        const removeTimer = setTimeout(() => {
            setIsVisible(false);
        }, 5500);

        return () => {
            clearTimeout(fadeTimer);
            clearTimeout(removeTimer);
        };
    }, []);

    if (!isVisible) return null;

    return (
        <div className={`splash-wrapper ${fadeOut ? 'fade-out' : ''}`}>
            {/* 3D Deep Space Data Fragments */}
            <div className="data-fragments">
                {fragments.map((f) => (
                    <div
                        key={f.id}
                        className="fragment"
                        style={{
                            left: f.left,
                            animationDelay: f.delay,
                            animationDuration: f.duration
                        }}
                    >
                        {f.content}
                    </div>
                ))}
            </div>

            {/* Volumetric Backlight */}
            <div className="volumetric-light"></div>

            {/* Cinematic Center Stage */}
            <div className="cinematic-stage">
                {/* Revolving Financial Rings */}
                <div className="cinematic-rings">
                    <div className="cinematic-ring ring-gold-1"></div>
                    <div className="cinematic-ring ring-gold-2"></div>
                    <div className="cinematic-ring ring-gold-3"></div>
                </div>

                {/* Brushed Gold 3D Rupee Symbol */}
                <div className="metallic-rupee">
                    ₹
                    {/* Light Sweep Overlay */}
                    <div className="light-sweep-realistic"></div>
                </div>

                {/* Premium Logo Text */}
                <h1 className="cinematic-logo-text">Personal Finance Management System</h1>
            </div>

            {/* Final Golden Energy Pulse */}
            <div className="final-golden-pulse"></div>
        </div>
    );
};

export default SplashScreen;
