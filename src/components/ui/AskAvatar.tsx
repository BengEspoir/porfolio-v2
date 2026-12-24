import s from "@/components/site/site.module.css";

/**
 * Vector reconstruction of the owner's supplied 320px avatar image.
 * The export contains only a raster image fill, not the original SVG layers.
 * Paths follow its silhouette and sampled palette; pupils are independent.
 */
export function AskAvatar(){
 return <svg viewBox="0 0 320 320" aria-hidden="true" className={s.avatarVector} data-component="ask-avatar-vector">
  <rect width="320" height="320" fill="#F7F7F5"/>
  <circle cx="160" cy="160" r="160" fill="#E8EEFF"/>
  <path d="M48 320V310C48 271 75 247 129 237L160 234L191 237C245 247 272 271 272 310V320Z" fill="#1769FF"/>
  <path d="M128 239Q160 269 192 239L185 235H135Z" fill="#0F4BC2"/>
  <path d="M134 211H186V236C186 247 175 250 160 250S134 247 134 236Z" fill="#6B3F22"/>
  <path d="M94 121C94 104 119 97 160 97S226 104 226 121V132C240 135 244 163 225 167C215 201 187 224 160 224S105 201 95 167C76 163 80 135 94 132Z" fill="#7B4A2B"/>
  <path d="M84 77Q90 62 108 60Q115 44 130 44Q137 44 142 46Q151 36 160 36Q170 36 178 46Q192 40 203 49Q209 54 212 60Q236 62 236 82Q236 89 232 96Q242 103 239 114Q235 125 221 124Q208 123 207 106Q160 92 112 106Q111 123 98 124Q83 125 80 112Q77 102 87 96Q81 87 84 77Z" fill="#15151A"/>
  <path d="M114 118Q133 110 150 118M170 118Q188 110 206 118" fill="none" stroke="#15151A" strokeWidth="5" strokeLinecap="round"/>
  <rect x="111.5" y="127.5" width="42" height="32" rx="12" fill="#7B5749" stroke="#D7B25E" strokeWidth="5"/>
  <rect x="166.5" y="127.5" width="42" height="32" rx="12" fill="#7B5749" stroke="#D7B25E" strokeWidth="5"/>
  <path d="M95 140H111M154 140H166M209 140H225" fill="none" stroke="#D7B25E" strokeWidth="4" strokeLinecap="round"/>
  <g className={s.avatarEyes}>
   <g className={s.avatarGaze}>
    <circle cx="132.5" cy="143.5" r="5.8" fill="#242A37" data-avatar-eye="left"/>
    <circle cx="187.5" cy="143.5" r="5.8" fill="#242A37" data-avatar-eye="right"/>
   </g>
  </g>
  <path d="M160 145Q154 162 156 167Q160 172 164 167Q166 162 160 145" fill="#6B3F22"/>
  <path d="M142 190Q160 202 178 190" fill="none" stroke="#3A1E12" strokeWidth="5" strokeLinecap="round"/>
 </svg>;
}
