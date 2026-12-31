const BUBBLE_PRESETS = {
    hero: [
        { size: 132, top: '6%', right: '5%', delay: '0s', duration: '11s', opacity: 0.78, hideMobile: false },
        { size: 78, top: '22%', right: '38%', delay: '-3.5s', duration: '9.5s', opacity: 0.68, hideMobile: false },
        { size: 54, bottom: '18%', right: '8%', delay: '-2s', duration: '8.5s', opacity: 0.72, hideMobile: false },
        { size: 96, bottom: '10%', left: '3%', delay: '-5s', duration: '12s', opacity: 0.56, hideMobile: true },
        { size: 42, top: '14%', left: '42%', delay: '-1.5s', duration: '10s', opacity: 0.62, hideMobile: true },
        { size: 64, bottom: '28%', right: '44%', delay: '-6s', duration: '10.5s', opacity: 0.58, hideMobile: true },
    ],
    subtle: [
        { size: 112, top: '8%', right: '4%', delay: '-1s', duration: '13s', opacity: 0.5, hideMobile: false },
        { size: 64, bottom: '12%', left: '3%', delay: '-4s', duration: '11s', opacity: 0.45, hideMobile: true },
        { size: 46, top: '55%', right: '10%', delay: '-2.5s', duration: '9.5s', opacity: 0.48, hideMobile: true },
    ],
    dark: [
        { size: 120, top: '6%', right: '6%', delay: '-2s', duration: '12s', opacity: 0.45, hideMobile: false },
        { size: 72, bottom: '10%', left: '5%', delay: '-5s', duration: '10.5s', opacity: 0.38, hideMobile: false },
        { size: 48, top: '42%', left: '46%', delay: '-3s', duration: '11s', opacity: 0.32, hideMobile: true },
    ],
    auth: [
        { size: 140, top: '8%', left: '7%', delay: '0s', duration: '12s', opacity: 0.72, hideMobile: false },
        { size: 92, bottom: '10%', right: '8%', delay: '-3.5s', duration: '10.5s', opacity: 0.72, hideMobile: false },
        { size: 58, top: '20%', right: '14%', delay: '-2s', duration: '9s', opacity: 0.62, hideMobile: false },
        { size: 44, bottom: '24%', left: '16%', delay: '-5s', duration: '11s', opacity: 0.58, hideMobile: true },
    ],
};

function SoapBubbles({ variant = 'subtle', className = '' }) {
    const bubbles = BUBBLE_PRESETS[variant] ?? BUBBLE_PRESETS.subtle;
    const isDark = variant === 'dark';

    return (
        <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 overflow-hidden select-none ${className}`}
        >
            {bubbles.map((bubble, index) => (
                <span
                    key={`${variant}-${index}`}
                    className={`soap-bubble ${isDark ? 'soap-bubble--dark' : ''} ${bubble.hideMobile ? 'hidden sm:block' : 'block'}`}
                    style={{
                        width: `${bubble.size}px`,
                        height: `${bubble.size}px`,
                        top: bubble.top,
                        bottom: bubble.bottom,
                        left: bubble.left,
                        right: bubble.right,
                        opacity: bubble.opacity,
                        animationDelay: bubble.delay,
                        animationDuration: bubble.duration,
                    }}
                />
            ))}
        </div>
    );
}

export default SoapBubbles;
