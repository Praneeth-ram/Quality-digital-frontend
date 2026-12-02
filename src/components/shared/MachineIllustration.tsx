import type {
  MachineType,
  MachineOperationalStatus,
} from '@/types/machinetypes'

interface MachineIllustrationProps {
  type: MachineType
  status: MachineOperationalStatus
}

export default function MachineIllustration({
  type,
  status,
}: MachineIllustrationProps) {
  const isActive =
    status === 'processing' ||
    status === 'finishing'

  const isCutter = type === 'cutting_machine'

  const isUV = type === 'uv_printer'

  const accent = isActive
    ? '#e96532'
    : '#78837f'

  return (
    <svg
      viewBox="0 0 280 145"
      className="h-full w-full"
      fill="none"
      aria-hidden="true"
    >
      <ellipse
        cx="140"
        cy="132"
        rx="114"
        ry="7"
        fill="#e0e5df"
      />

      <path
        d="M42 36L61 21H245L226 36Z"
        fill="#a9b8af"
      />

      <rect
        x="42"
        y="36"
        width="184"
        height={isCutter ? 40 : 51}
        rx="5"
        fill="#b6c1ba"
      />

      <path
        d="M226 36L245 21V73L226 87Z"
        fill="#61736b"
      />

      <rect
        x="53"
        y="45"
        width="162"
        height="28"
        rx="3"
        fill="#293631"
      />

      <rect
        x="61"
        y="53"
        width="146"
        height="5"
        rx="2.5"
        fill="#78837f"
      />

      <rect
        x={isUV ? 155 : 120}
        y="48"
        width="25"
        height="22"
        rx="3"
        fill={accent}
      />

      <rect
        x="230"
        y="41"
        width="10"
        height="15"
        rx="2"
        fill="#18211f"
      />

      <circle
        cx="235"
        cy="46"
        r="2"
        fill={isActive ? '#8fd5b9' : '#78837f'}
      />

      <path
        d="M57 86V126M212 86V126"
        stroke="#61736b"
        strokeWidth="9"
        strokeLinecap="round"
      />

      <path
        d="M47 128H67M202 128H222"
        stroke="#34413c"
        strokeWidth="6"
        strokeLinecap="round"
      />

      <path
        d="M62 111H208"
        stroke="#899a91"
        strokeWidth="5"
      />

      {!isCutter && (
        <>
          <path
            d="M70 72H199V106L70 124Z"
            fill="#ffffff"
            stroke="#d6ded7"
          />

          {isActive && (
            <>
              <path
                d="M70 82L199 74V87L70 99Z"
                fill="#e96532"
              />

              <path
                d="M70 99L199 87V99L70 116Z"
                fill="#267d68"
              />

              <path
                d="M70 116L199 99V106L70 124Z"
                fill="#d9e5dd"
              />
            </>
          )}
        </>
      )}

      {isCutter && (
        <path
          d="M76 73H193V92H76Z"
          fill="#eef0eb"
          stroke="#a9b8af"
        />
      )}

      <rect
        x="22"
        y="48"
        width="15"
        height="24"
        rx="3"
        fill="#78837f"
      />

      <rect
        x="26"
        y="52"
        width="7"
        height="10"
        rx="1"
        fill="#18211f"
      />
    </svg>
  )
}