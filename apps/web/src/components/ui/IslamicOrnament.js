export function SectionDivider({ light = false }) {
  const stroke = light ? '#F4D78A' : '#D9AE52';
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, margin: '0 auto 1rem' }} aria-hidden="true">
      <span style={{ width: 56, height: 1, background: `linear-gradient(90deg, transparent, ${stroke})` }} />
      <svg width="26" height="20" viewBox="0 0 26 20" fill="none">
        <path d="M13 2C11.2 4.4 9.5 6 9.5 8.8V16H16.5V8.8C16.5 6 14.8 4.4 13 2Z" fill={stroke} />
        <path d="M4.5 9V16H7.5V9C7.5 7.7 6 6.8 6 6.8C6 6.8 4.5 7.7 4.5 9Z" fill={stroke} opacity="0.7" />
        <path d="M18.5 9V16H21.5V9C21.5 7.7 20 6.8 20 6.8C20 6.8 18.5 7.7 18.5 9Z" fill={stroke} opacity="0.7" />
        <rect x="2" y="16" width="22" height="1.6" rx="0.8" fill={stroke} />
      </svg>
      <span style={{ width: 56, height: 1, background: `linear-gradient(270deg, transparent, ${stroke})` }} />
    </div>
  );
}

export function MosqueSilhouette({ className = '' }) {
  return (
    <svg
      className={className}
      viewBox="0 0 1200 180"
      preserveAspectRatio="none"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M0 180V145H68V118L76 92L84 118V145H142C146 118 164 102 184 96C204 102 222 118 226 145H290V108L298 66L306 108V145H378C388 100 426 68 470 54C514 68 552 100 562 145H638C648 100 686 68 730 54C774 68 812 100 822 145H894V108L902 66L910 108V145H974C978 118 996 102 1016 96C1036 102 1054 118 1058 145H1116V118L1124 92L1132 118V145H1200V180H0Z"
        fill="currentColor"
      />
    </svg>
  );
}
