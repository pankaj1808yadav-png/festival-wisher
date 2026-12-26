const BULB_COLORS = ['#FACC15', '#EF4444', '#FEF08A', '#22C55E', '#F59E0B', '#F8F5EE'];

export function FairyLights() {
  const bulbs = Array.from({ length: 18 }, (_, i) => ({
    id: i,
    color: BULB_COLORS[i % BULB_COLORS.length],
    delay: `${(i * 0.27) % 2.4}s`,
    duration: `${1.9 + (i % 4) * 0.45}s`,
  }));

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none relative w-full overflow-hidden h-8 flex items-start justify-around px-2"
    >
      <svg
        className="absolute inset-x-0 top-0 w-full h-5"
        viewBox="0 0 1200 24"
        preserveAspectRatio="none"
      >
        <path
          d="M0,4 Q150,22 300,6 T600,6 T900,6 T1200,4"
          fill="none"
          stroke="rgba(234, 179, 8, 0.35)"
          strokeWidth="1.6"
        />
      </svg>
      {bulbs.map((bulb, idx) => (
        <div
          key={bulb.id}
          className="relative flex flex-col items-center shrink-0"
          style={{
            marginTop: idx % 2 === 0 ? '4px' : '11px',
          }}
        >
          <span className="w-1.5 h-1.5 rounded-sm bg-[#293a2f]" />
          <span
            className="animate-twinkle w-2.5 h-3.5 rounded-full block"
            style={{
              backgroundColor: bulb.color,
              boxShadow: `0 0 10px 2px ${bulb.color}99`,
              animationDelay: bulb.delay,
              animationDuration: bulb.duration,
            }}
          />
        </div>
      ))}
    </div>
  );
}
