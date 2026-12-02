export default function LoginIllustration() {
  return (
    <svg
      viewBox="0 0 640 420"
      className="h-auto w-full"
      role="img"
      aria-label="Large-format digital printing machine producing a printed banner"
    >
      <defs>
        <pattern
          id="production-grid"
          width="32"
          height="32"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M 32 0 L 0 0 0 32"
            fill="none"
            stroke="#FFFFFF"
            strokeOpacity="0.06"
            strokeWidth="1"
          />
        </pattern>

        <clipPath id="print-paper">
          <path d="M139 222H497V343L139 378Z" />
        </clipPath>
      </defs>

      {/* Technical background */}
      <rect
        width="640"
        height="420"
        fill="url(#production-grid)"
      />

      <path
        d="M40 85V40H85 M555 40H600V85
           M40 335V380H85 M555 380H600V335"
        fill="none"
        stroke="#E96532"
        strokeWidth="2"
        opacity="0.6"
      />

      {/* Machine shadow */}
      <ellipse
        cx="320"
        cy="385"
        rx="252"
        ry="18"
        fill="#000000"
        opacity="0.22"
      />

      {/* Supporting legs */}
      <path
        d="M112 245H135V365H112Z
           M505 245H528V365H505Z"
        fill="#61736B"
      />

      <path
        d="M88 360H159V374H88Z
           M481 360H552V374H481Z"
        fill="#87968E"
      />

      {/* Machine top */}
      <path
        d="M95 125H525L567 159H137Z"
        fill="#899A91"
      />

      {/* Main machine body */}
      <rect
        x="95"
        y="125"
        width="430"
        height="128"
        rx="8"
        fill="#B6C1BA"
      />

      {/* Side panel */}
      <path
        d="M525 125L567 159V271L525 253Z"
        fill="#53645C"
      />

      {/* Printing chamber */}
      <rect
        x="112"
        y="149"
        width="396"
        height="77"
        rx="5"
        fill="#101915"
      />

      {/* Print head rail */}
      <rect
        x="127"
        y="168"
        width="365"
        height="10"
        rx="3"
        fill="#52635B"
      />

      {/* Print head */}
      <rect
        x="315"
        y="158"
        width="55"
        height="48"
        rx="5"
        fill="#E96532"
      />

      <rect
        x="327"
        y="169"
        width="31"
        height="7"
        rx="2"
        fill="#18211F"
      />

      {/* Printed material */}
      <path
        d="M139 222H497V343L139 378Z"
        fill="#F7F7F2"
      />

      <g clipPath="url(#print-paper)">
        <path
          d="M115 272L520 222V270L115 328Z"
          fill="#E96532"
        />

        <path
          d="M115 328L520 270V318L115 374Z"
          fill="#267D68"
        />

        <path
          d="M115 374L520 318V344L115 400Z"
          fill="#18211F"
        />

        <circle
          cx="430"
          cy="266"
          r="65"
          fill="#F7F7F2"
          opacity="0.25"
        />
      </g>

      {/* Paper output roller */}
      <rect
        x="125"
        y="214"
        width="386"
        height="12"
        rx="6"
        fill="#43534B"
      />

      {/* Control panel */}
      <rect
        x="535"
        y="172"
        width="24"
        height="43"
        rx="4"
        fill="#18211F"
      />

      <rect
        x="540"
        y="178"
        width="14"
        height="11"
        rx="2"
        fill="#72B9A1"
      />

      <circle cx="547" cy="201" r="4" fill="#E96532" />

      {/* Machine indicators */}
      <circle cx="480" cy="138" r="4" fill="#267D68" />
      <circle cx="495" cy="138" r="4" fill="#E96532" />

      {/* Technical measurement marks */}
      <path
        d="M95 104H525 M95 98V110 M525 98V110"
        fill="none"
        stroke="#AAB8B0"
        strokeWidth="1"
        opacity="0.5"
      />

      <text
        x="310"
        y="92"
        textAnchor="middle"
        fill="#AAB8B0"
        fontSize="11"
        letterSpacing="3"
      >
        LARGE FORMAT PRINTING
      </text>

      <text
        x="320"
        y="409"
        textAnchor="middle"
        fill="#AAB8B0"
        fontSize="10"
        letterSpacing="4"
      >
        PRECISION IN EVERY PRINT
      </text>
    </svg>
  )
}