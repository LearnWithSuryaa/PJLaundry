import { useEffect, useRef, useState } from 'react';
import { formatPrice } from '../lib/money.js';

/**
 * Smoothly rolls a displayed currency value over ~240ms.
 * Respects prefers-reduced-motion by snapping immediately.
 */
function RollingPrice({ value, className = '' }) {
    const [displayed, setDisplayed] = useState(value);
    const previousRef = useRef(value);

    useEffect(() => {
        const startValue = previousRef.current;
        const endValue = value;
        previousRef.current = endValue;

        if (startValue === endValue) {
            setDisplayed(endValue);
            return undefined;
        }

        const reducedMotion =
            typeof window !== 'undefined' &&
            window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

        if (reducedMotion) {
            setDisplayed(endValue);
            return undefined;
        }

        const duration = 240;
        const startTime = performance.now();
        let frameId = 0;

        function tick(now) {
            const elapsed = now - startTime;
            const progress = Math.min(1, elapsed / duration);
            const eased = 1 - Math.pow(1 - progress, 3);
            const nextValue = Math.round(startValue + (endValue - startValue) * eased);
            setDisplayed(nextValue);

            if (progress < 1) {
                frameId = window.requestAnimationFrame(tick);
            }
        }

        frameId = window.requestAnimationFrame(tick);

        return () => {
            if (frameId) {
                window.cancelAnimationFrame(frameId);
            }
        };
    }, [value]);

    return <span className={`tabular-nums ${className}`}>{formatPrice(displayed)}</span>;
}

export default RollingPrice;
