/** The bench press demo from the mockups. */
export function BenchAnimation() {
  return (
    <>
      <div className="demo">
        <svg width="100%" viewBox="0 0 320 200" role="img" aria-label="Animated demo: lying on a bench, lower the bar to mid chest, then press it back up">
          <rect x="70" y="140" width="180" height="12" rx="6" fill="var(--accent3)" />
          <rect x="90" y="152" width="10" height="34" rx="3" fill="var(--accent3)" />
          <rect x="220" y="152" width="10" height="34" rx="3" fill="var(--accent3)" />
          <circle cx="232" cy="122" r="13" fill="var(--ink)" />
          <path d="M96 132 H218" stroke="var(--ink)" strokeWidth="14" strokeLinecap="round" />
          <path d="M96 132 L70 150 L66 186" stroke="var(--ink)" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <g className="arms"><path d="M176 128 V48 M196 128 V48" stroke="var(--ink)" strokeWidth="9" strokeLinecap="round" /></g>
          <g className="bar">
            <rect x="110" y="40" width="152" height="8" rx="4" fill="var(--accent)" />
            <rect x="112" y="24" width="12" height="40" rx="3" fill="var(--accent)" />
            <rect x="248" y="24" width="12" height="40" rx="3" fill="var(--accent)" />
          </g>
        </svg>
      </div>
      <p className="muted center">Lower for about 2 seconds, pause, press up in 1 second</p>
    </>
  )
}
