// 모노라인 SVG 아이콘 세트 — 24px 그리드, 1.75px 스트로크, 둥근 끝단.
// 이모지를 쓰지 않고 같은 굵기·같은 곡률의 선으로만 그려 화면 전체의 인상을 하나로 맞춥니다.
import type { ReactNode, SVGProps } from 'react'

type IconProps = SVGProps<SVGSVGElement> & { size?: number }

function Icon({ size = 24, children, ...rest }: IconProps & { children: ReactNode }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...rest}
    >
      {children}
    </svg>
  )
}

export const PlaneIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M2 22h20" />
    <path d="M6.36 17.4 4 17l-2-4 1.1-.55a2 2 0 0 1 1.8 0l.17.1a2 2 0 0 0 1.8 0L8 12 5 6l1.85-.5a2 2 0 0 1 1.85.5l4.2 4.2 4.9-2.4a2 2 0 0 1 2.7 1l.4.9a2 2 0 0 1-1 2.6L6.36 17.4Z" />
  </Icon>
)

export const BusIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M8 6v6" />
    <path d="M15 6v6" />
    <path d="M2 12h19.6" />
    <path d="M18 18h3s.5-1.7.8-2.8c.1-.4.2-.8.2-1.2s-.1-.8-.2-1.2l-1.4-5C20.1 6.8 19.1 6 18 6H4a2 2 0 0 0-2 2v10h3" />
    <circle cx="7" cy="18" r="2" />
    <path d="M9 18h5" />
    <circle cx="16" cy="18" r="2" />
  </Icon>
)

export const TrainIcon = (p: IconProps) => (
  <Icon {...p}>
    <rect x="4" y="3" width="16" height="16" rx="3" />
    <path d="M4 11h16" />
    <path d="M12 3v8" />
    <path d="m8 19-2 3" />
    <path d="m18 22-2-3" />
    <path d="M8 15h.01" />
    <path d="M16 15h.01" />
  </Icon>
)

export const ParkingIcon = (p: IconProps) => (
  <Icon {...p}>
    <rect x="3" y="3" width="18" height="18" rx="4.5" />
    <path d="M9.5 17V7.5h3.25a3.25 3.25 0 0 1 0 6.5H9.5" />
  </Icon>
)

// 시설 안내 — 터미널 건물(지붕·기둥·입구) 모노라인.
export const FacilityIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M3 20.5h18" />
    <path d="M5 20.5V8.6l7-3.9 7 3.9v11.9" />
    <path d="M9.6 20.5v-5.4h4.8v5.4" />
    <path d="M9.6 10.6h.01" />
    <path d="M14.4 10.6h.01" />
  </Icon>
)

export const ChecklistIcon = (p: IconProps) => (
  <Icon {...p}>
    <rect x="4" y="4.5" width="16" height="16.5" rx="3" />
    <path d="M9 4.5V3h6v1.5" />
    <path d="m8.5 12.8 2.2 2.2 4.3-4.5" />
  </Icon>
)

export const RefreshIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M20.5 12a8.5 8.5 0 1 1-2.6-6.1" />
    <path d="M20.5 3.5v5h-5" />
  </Icon>
)

export const SearchIcon = (p: IconProps) => (
  <Icon {...p}>
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.6-3.6" />
  </Icon>
)

export const ArrowUpRightIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M7 17 17 7" />
    <path d="M8.5 7H17v8.5" />
  </Icon>
)

export const ChevronRightIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="m9.5 6 6 6-6 6" />
  </Icon>
)

export const LoungeIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M19 10V6.5A2.5 2.5 0 0 0 16.5 4h-9A2.5 2.5 0 0 0 5 6.5V10" />
    <path d="M3 14.5v-2a2 2 0 0 1 4 0V15h10v-2.5a2 2 0 0 1 4 0v2a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 14.5Z" />
    <path d="M5.5 17v2" />
    <path d="M18.5 17v2" />
  </Icon>
)

export const SignalIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M2.5 8.8a15.5 15.5 0 0 1 19 0" />
    <path d="M5.8 12.6a10.5 10.5 0 0 1 12.4 0" />
    <path d="M9.2 16.4a5.5 5.5 0 0 1 5.6 0" />
    <path d="M12 20h.01" />
  </Icon>
)

export const BedIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M2 20v-8a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v8" />
    <path d="M4 10V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v4" />
    <path d="M12 4v6" />
    <path d="M2 18h20" />
  </Icon>
)

export const CheckIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="m5 12.5 4.2 4.2L19 6.5" />
  </Icon>
)

export const TrashIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M4 7h16" />
    <path d="M9.5 7V4.8h5V7" />
    <path d="m6.5 7 .9 11.2A2 2 0 0 0 9.4 20h5.2a2 2 0 0 0 2-1.8L17.5 7" />
    <path d="M10.5 11v5" />
    <path d="M13.5 11v5" />
  </Icon>
)

export const AlertIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M12 3.8 2.8 19.7a1 1 0 0 0 .86 1.5h16.68a1 1 0 0 0 .86-1.5L12 3.8Z" />
    <path d="M12 9.5v4.2" />
    <path d="M12 17h.01" />
  </Icon>
)

export const ShieldCheckIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M12 3.2 5 5.8v5.6c0 4 2.9 7.4 7 8.4 4.1-1 7-4.4 7-8.4V5.8L12 3.2Z" />
    <path d="m9 11.8 2.2 2.2 4-4.3" />
  </Icon>
)

export const MapPinIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M19 10.4c0 4.4-4.7 8.4-6.3 9.7a1.1 1.1 0 0 1-1.4 0C9.7 18.8 5 14.8 5 10.4a7 7 0 0 1 14 0Z" />
    <circle cx="12" cy="10.2" r="2.6" />
  </Icon>
)

export const InfoIcon = (p: IconProps) => (
  <Icon {...p}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M12 11v5" />
    <path d="M12 7.8h.01" />
  </Icon>
)

export const PhoneIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M22 16.9v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.2 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.9.34 1.85.57 2.81.7A2 2 0 0 1 22 16.9Z" />
  </Icon>
)

export const ClockIcon = (p: IconProps) => (
  <Icon {...p}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M12 7.5V12l3 1.8" />
  </Icon>
)

export const HomeIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M3.5 10.5 12 3.5l8.5 7v9.5a1.5 1.5 0 0 1-1.5 1.5H5a1.5 1.5 0 0 1-1.5-1.5v-9.5Z" />
    <path d="M9.5 21.5v-6.5h5v6.5" />
  </Icon>
)

export const ArrowLeftIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M19 12H5" />
    <path d="m11.5 18.5-6.5-6.5 6.5-6.5" />
  </Icon>
)

export const SunIcon = (p: IconProps) => (
  <Icon {...p}>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2.5v2" />
    <path d="M12 19.5v2" />
    <path d="m4.9 4.9 1.4 1.4" />
    <path d="m17.7 17.7 1.4 1.4" />
    <path d="M2.5 12h2" />
    <path d="M19.5 12h2" />
    <path d="m4.9 19.1 1.4-1.4" />
    <path d="m17.7 6.3 1.4-1.4" />
  </Icon>
)
