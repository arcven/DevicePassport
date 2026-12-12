import { BatteryMedium, Monitor, Keyboard, Check } from 'lucide-react'
import type { Category } from '../reports/catalog'
function Callout({ name, x, y }: { name: string; x: number; y: number }) {
  const Icon = name === 'Display' ? Monitor : name === 'Battery' ? BatteryMedium : Keyboard
  const width = name === 'Keyboard' ? 147 : 132
  return (
    <g transform={'translate(' + x + ' ' + y + ')'}>
      <rect x="0" y="3" width={width} height="42" rx="9" fill="#090d10" opacity=".35" />
      <rect width={width} height="42" rx="9" fill="url(#label)" stroke="#485459" />
      <Icon color="#c4cdd1" size={19} x={13} y={11.5} strokeWidth={1.65} />
      <text x="40" y="26.5" fontWeight="510" fontSize="15" fill="#eef3f5">
        {name}
      </text>
      <circle cx={width - 22} cy="21" r="8.5" fill="#bce7cd" />
      <Check x={width - 28} y={15} color="#183326" size="12" strokeWidth="3" />
    </g>
  )
}
const keys = [
  [1.3, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.3],
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.7],
  [1.4, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.3],
  [1.75, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.95],
  [2.25, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.45],
  [1, 1, 1.1, 1.3, 5.3, 1.3, 1, 1, 1, 1.7],
]
const legends = [
  '· · · · · · · · · · · · · ·',
  '~ 1 2 3 4 5 6 7 8 9 0 - + ←',
  '→ Q W E R T Y U I O P [ ] /',
  '· A S D F G H J K L : ’ ↵',
  '⇧ Z X C V B N M , . ? ⇧',
  'fn ^ ⌥ ⌘  ⌘ ⌥ ◀ ▲ ▶',
]
export function HeroArt() {
  return (
    <svg
      className="hero-art"
      viewBox="0 0 680 490"
      fill="none"
      aria-label="Illustration of a laptop with display, battery and keyboard checks"
      role="img"
    >
      <defs>
        <linearGradient id="label" x2="0" y2="1">
          <stop stopColor="#262d32" />
          <stop offset="1" stopColor="#1b2025" />
        </linearGradient>
        <linearGradient id="rim" x2=".93" y2=".32">
          <stop stopColor="#81898e" />
          <stop offset=".02" stopColor="#d4d9da" />
          <stop offset=".19" stopColor="#43484f" />
          <stop offset=".68" stopColor="#a4acae" />
          <stop offset=".97" stopColor="#575e62" />
          <stop offset="1" stopColor="#cbd4d9" />
        </linearGradient>
        <linearGradient id="deck" x1=".2" x2=".65" y2="1">
          <stop stopColor="#202429" />
          <stop offset=".15" stopColor="#53595e" />
          <stop offset=".55" stopColor="#696f74" />
          <stop offset="1" stopColor="#888f94" />
        </linearGradient>
        <linearGradient id="metal">
          <stop stopColor="#34383c" />
          <stop offset=".02" stopColor="#aeb4b8" />
          <stop offset=".06" stopColor="#666c71" />
          <stop offset=".5" stopColor="#474b51" />
          <stop offset=".97" stopColor="#3b4046" />
          <stop offset="1" stopColor="#a1aaae" />
        </linearGradient>
        <linearGradient id="glass" x1=".1" y1="0" x2=".8" y2=".94">
          <stop stopColor="#344548" />
          <stop offset=".29" stopColor="#192827" />
          <stop offset="1" stopColor="#091114" />
        </linearGradient>
        <radialGradient id="halo">
          <stop stopColor="#88e6b0" stopOpacity=".24" />
          <stop offset="1" stopColor="#5fddb2" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="shield" x2="0" y2="1">
          <stop stopColor="#c4f6d9" stopOpacity=".24" />
          <stop offset="1" stopColor="#8ae9c3" stopOpacity=".04" />
        </linearGradient>
        <pattern id="matrix" width="9" height="9" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r=".7" fill="#a6dbce" opacity=".32" />
        </pattern>
        <pattern id="speaker" width="3.6" height="3.6" patternUnits="userSpaceOnUse">
          <circle cx="1.8" cy="1.8" r="1.15" fill="#0d1217" />
        </pattern>
        <filter id="shadow" x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="13" />
        </filter>
      </defs>
      <g stroke="var(--art-line)" strokeWidth="1.2">
        {[
          [70, 33],
          [615, 400],
          [63, 280],
          [430, 464],
          [660, 142],
          [140, 207],
        ].map(([x, y]) => (
          <path key={x} d={'M' + (x - 5) + ' ' + y + 'h10m-5 -5v10'} />
        ))}
      </g>
      <path d="M55 368 225 285 584 357 435 465Z" fill="#030506" opacity=".7" filter="url(#shadow)" />
      <g transform="matrix(1 .194 -.134 1 215 21)">
        <rect
          x="3"
          y="-2"
          width="402"
          height="248"
          rx="14"
          fill="url(#rim)"
          stroke="#9ca7aa"
          strokeWidth=".8"
        />
        <rect width="402" height="248" rx="13" fill="#090c0e" stroke="url(#rim)" strokeWidth="2" />
        <rect x="10" y="10" width="382" height="220" rx="6" fill="url(#glass)" stroke="#2d3539" />
        <rect x="10" y="10" width="382" height="220" rx="6" fill="url(#matrix)" />
        <path d="M16 10H220L78 230H10V16Q10 10 16 10" fill="white" opacity=".024" />
        <circle cx="201" cy="5.4" r="2.1" fill="#27363f" />
        <circle cx="201" cy="5.4" r=".89" fill="#8b9ba5" />
        <path
          d="M26 42V27H41 M361 27H376V42 M26 198V213H41 M361 213H376V198"
          stroke="#94bca9"
          opacity=".7"
          strokeWidth="1.25"
        />
        <g transform="translate(201 120)">
          <ellipse rx="183" ry="110" fill="url(#halo)" />
          <g stroke="#a6f5cf">
            <circle r="93" opacity=".16" />
            <circle r="83" opacity=".48" strokeDasharray="1 5.52" strokeWidth="4" />
            <circle r="72" opacity=".28" />
            {Array.from({ length: 12 }, (_, i) => (
              <path key={i} d="M0 -87V-79" transform={'rotate(' + i * 30 + ')'} opacity=".65" />
            ))}
            <path d="M-93 0H-118M93 0H118M0 -93V-106M0 93V106" opacity=".5" />
            <path d="M-72 0H-58M72 0H58M0 -72V-60M0 72V60" opacity=".35" />
          </g>
          <path
            d="M0 -48C14 -39 26 -35 40 -33V-6Q40 32 0 49Q-40 32 -40 -6V-33Q-17 -36 0 -48Z"
            stroke="#bcefd2"
            strokeWidth="3.8"
            fill="url(#shield)"
            strokeLinejoin="round"
          />
          <path
            d="M-17 -2 -4 11 18 -14"
            stroke="#bcefd2"
            strokeWidth="6.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
        <rect x="46" y="238" width="310" height="9" rx="3" fill="#272c30" />
      </g>
      <g transform="matrix(1 .194 -.81 .5 182 267)">
        <path d="M0 177H402L410 193Q406 205 386 205H21Q0 205 -6 190Z" fill="url(#metal)" />
        <path d="M402 6 413 18V182Q413 196 400 200L388 184Z" fill="#34393e" />
        <rect width="402" height="188" rx="13" fill="url(#deck)" stroke="url(#rim)" strokeWidth="1.8" />
        <rect x="40" y="0" width="322" height="8" rx="3" fill="#101317" />
        <rect
          x="35"
          y="16"
          width="332"
          height="103"
          rx="6"
          stroke="#949a9d"
          strokeWidth="1"
          fill="#25292d"
        />
        <rect x="12" y="19" width="16" height="96" rx="3" fill="url(#speaker)" />
        <rect x="374" y="19" width="16" height="96" rx="3" fill="url(#speaker)" />
        {keys.map((row, i) => {
          let x = 38
          const step = 326 / row.reduce((n, k) => n + k, 0)
          return (
            <g key={i} transform={'translate(0 ' + (i ? 14 + i * 17 : 18) + ')'}>
              {row.map((w, j) => {
                const l = x
                x += w * step
                const width = w * step - 2,
                  height = i ? 15 : 10
                return (
                  <g key={j}>
                    <rect x={l} y="1.6" width={width} height={height} rx="2.5" fill="#06090d" />
                    <rect
                      x={l}
                      width={width}
                      height={height}
                      rx="2.4"
                      fill="#171a1e"
                      stroke="#6a7075"
                      strokeWidth=".64"
                    />
                    <text
                      x={l + width / 2}
                      y={height * 0.69}
                      fill="#b1b9bc"
                      textAnchor="middle"
                      fontSize="5.8"
                    >
                      {legends[i].split(' ')[j]}
                    </text>
                  </g>
                )
              })}
            </g>
          )
        })}
        <rect
          x="130"
          y="124"
          width="142"
          height="57"
          rx="5"
          fill="#646b70"
          stroke="#363d42"
          strokeWidth="1.35"
        />
        <path d="M132 181H270M21 188H381" stroke="#c7cdd1" opacity=".65" />
        <path d="M163 188H239L236 193Q235 196 231 196H174Q170 196 168 194Z" fill="#24292e" />
      </g>
      <g transform="matrix(.81 -.5 0 1 432 439)" fill="#0c1015" stroke="#71767a" strokeWidth=".6">
        <rect x="102" y="3" width="18" height="4" rx="2" />
        <rect x="126" y="3" width="18" height="4" rx="2" />
        <circle cx="155" cy="5" r="2.7" />
      </g>
      <g stroke="#a6cfbb" strokeWidth="1.2" opacity=".85">
        <path d="M155 104H192L253 147M564 227H537L492 262M178 428H215L266 343" />
      </g>
      {[
        [253, 147],
        [492, 262],
        [266, 343],
      ].map(([x, y]) => (
        <g key={x}>
          <circle cx={x} cy={y} r="8" fill="#9be8c0" opacity=".18" />
          <circle cx={x} cy={y} r="3.4" fill="#c9f6dd" />
        </g>
      ))}
      <Callout x={25} y={83} name="Display" />
      <Callout x={544} y={206} name="Battery" />
      <Callout x={47} y={407} name="Keyboard" />
    </svg>
  )
}
export function DeviceArt({ category }: { category: Category }) {
  const phone = category === 'Smartphone',
    w = phone ? 33 : 55
  return (
    <svg
      className="device-art"
      viewBox="0 0 116 78"
      role="img"
      aria-label={category + ' illustration'}
      fill="var(--device)"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {category === 'Laptop' ? (
        <g>
          <rect x="22" y="11" width="72" height="49" rx="4" />
          <rect x="26" y="15" width="64" height="41" rx="1.5" className="glass" />
          <path d="M22 60H94L103 66Q102 69 99 69H17Q14 69 13 66Z" />
          <path d="M14 66H102M50 63H66" />
        </g>
      ) : category === 'Desktop computer' ? (
        <g>
          <rect x="13" y="18" width="59" height="39" rx="3" />
          <rect x="16" y="21" width="53" height="31" rx="1" className="glass" />
          <path d="M38 57V65H30V67H55V65H47V57" />
          <rect x="78" y="9" width="23" height="58" rx="3" />
          <circle cx="89.5" cy="20" r="3" />
          <path d="M84 50H95M84 55H95M84 60H95M85 30H94" />
        </g>
      ) : category === 'Monitor' ? (
        <g>
          <rect x="15" y="9" width="86" height="51" rx="4" />
          <rect x="19" y="13" width="78" height="42" rx="1" className="glass" />
          <path d="M53 60 51 68H40Q38 68 38 70H78Q78 68 76 68H65L63 60" />
        </g>
      ) : category === 'Gaming controller' ? (
        <g>
          <path d="M44 20Q25 12 20 31L12 55Q9 74 25 65L40 51H76L91 65Q107 74 104 55L96 31Q91 12 72 20Z" />
          <path d="M28 34H40M34 28V40" strokeWidth="4" />
          <circle cx="47" cy="43" r="4.5" />
          <circle cx="69" cy="43" r="4.5" />
          <path d="M51 29H54M62 29H65" />
          {[
            [82, 28],
            [88, 34],
            [76, 34],
            [82, 40],
          ].map(([x, y]) => (
            <circle key={x + '-' + y} cx={x} cy={y} r="1.55" />
          ))}
        </g>
      ) : (
        <g transform={'translate(' + (58 - w / 2) + ' 5)'}>
          <rect width={w} height="68" rx={phone ? 6 : 4} />
          <rect x="3.5" y="3.5" width={w - 7} height="61" rx={phone ? 3 : 1.5} className="glass" />
          <path d={'M' + (w / 2 - 5) + ' 6h10M' + (w / 2 - 6) + ' 61h12'} />
          {phone && <path d="M-1 14V21M-1 25V32M34 19V29" />}
        </g>
      )}
    </svg>
  )
}
