/** Language-neutral drawings used by the Hungarian job-posting guide. */
export function CountryWorkflowIllustration({ privacy, label }: { privacy: boolean; label: string }) {
  return <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 260" fill="none" role="img" aria-label={label}>
    {privacy ? <>
      <path d="M64 53h153v166H64z" fill="#F9F6EE" stroke="#173750" strokeWidth="3"/>
      <path d="M87 84h82M87 107h105M87 130h71" stroke="#A6B9BA" strokeWidth="7" strokeLinecap="round"/>
      <path d="M87 164h45M87 183h75" stroke="#E87932" strokeWidth="7" strokeLinecap="round"/>
      <path d="m231 99 58-22 43 22v45c0 44-28 67-50 77-28-13-51-35-51-77V99Z" fill="#173750"/>
      <rect x="263" y="130" width="39" height="32" rx="5" stroke="#F9F6EE" strokeWidth="4"/>
      <path d="M271 130v-9a12 12 0 0 1 24 0v9" stroke="#F9F6EE" strokeWidth="4"/>
      <path d="m266 182 12 12 22-25" stroke="#E87932" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round"/>
    </> : <>
      <path d="M55 130h250" stroke="#A6B9BA" strokeWidth="3" strokeDasharray="7 7"/>
      <path d="m292 119 13 11-13 11" stroke="#A6B9BA" strokeWidth="3"/>
      <circle cx="66" cy="130" r="38" fill="#173750"/>
      <circle cx="180" cy="130" r="38" fill="#E87932"/>
      <circle cx="294" cy="130" r="38" fill="#173750"/>
      <path d="M49 120h34v25H49zM55 114h22v6H55" stroke="#F9F6EE" strokeWidth="3" strokeLinejoin="round"/>
      <path d="M164 128c0-11 7-20 16-20s16 9 16 20c0 11-16 26-16 26s-16-15-16-26Z" stroke="#F9F6EE" strokeWidth="3"/>
      <circle cx="180" cy="128" r="5" fill="#F9F6EE"/>
      <path d="m278 130 11 11 20-23" stroke="#F9F6EE" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M51 197h258" stroke="#A6B9BA" strokeWidth="2"/>
    </>}
  </svg>;
}