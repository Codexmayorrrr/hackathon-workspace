import React from 'react';

interface IconProps {
  className?: string;
}

export const NavHomeIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
    <path
      d="M3 11.9896V14.5C3 17.7998 3 19.4497 4.02513 20.4749C5.05025 21.5 6.70017 21.5 10 21.5H14C17.2998 21.5 18.9497 21.5 19.9749 20.4749C21 19.4497 21 17.7998 21 14.5V11.9896C21 10.3083 21 9.46773 20.6441 8.74005C20.2882 8.01237 19.6247 7.49628 18.2976 6.46411L16.2976 4.90855C14.2331 3.30285 13.2009 2.5 12 2.5C10.7991 2.5 9.76689 3.30285 7.70242 4.90855L5.70241 6.46411C4.37533 7.49628 3.71179 8.01237 3.3559 8.74005C3 9.46773 3 10.3083 3 11.9896Z"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const NavSavedIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
    <path
      d="M19 21L12 17L5 21V5C5 4.46957 5.21071 3.96086 5.58579 3.58579C5.96086 3.21071 6.46957 3 7 3H17C17.5304 3 18.0391 3.21071 18.4142 3.58579C18.7893 3.96086 19 4.46957 19 5V21Z"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const NavTemplatesIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
    <path
      d="M13.2426 21.5038L13.1799 21.4536C12.9495 21.2692 12.8343 21.177 12.7189 21.114C12.2709 20.8692 11.7291 20.8691 11.2811 21.1139C11.1657 21.177 11.0505 21.2692 10.8201 21.4536L10.7574 21.5037C10.5611 21.6609 10.4629 21.7394 10.3684 21.7947C9.84905 22.0985 9.1985 22.0625 8.71585 21.7031C8.62807 21.6378 8.53916 21.5488 8.36134 21.3709C8.22382 21.2334 8.15507 21.1646 8.08501 21.1094C7.70335 20.809 7.19993 20.712 6.73405 20.8492C6.64855 20.8743 6.55914 20.9127 6.38042 20.9893L6.09629 21.1111C5.47233 21.3787 5.16032 21.5125 4.90727 21.4889C4.57528 21.4579 4.28054 21.2635 4.12134 20.9704C4 20.747 4 20.4074 4 19.7281V8.00302C4 5.17314 4 3.7582 4.87869 2.87908C5.75738 1.99996 7.17161 1.99997 10.0001 2L14.0001 2.00005C16.8285 2.00008 18.2427 2.00009 19.1213 2.87921C20 3.75833 20 5.17324 20 8.00307V19.7283C20 20.4075 20 20.747 19.8787 20.9704C19.7195 21.2636 19.4247 21.4581 19.0926 21.489C18.8396 21.5125 18.5277 21.3788 17.9038 21.1112L17.6196 20.9894C17.4409 20.9127 17.3515 20.8744 17.2661 20.8492C16.8001 20.712 16.2966 20.809 15.9149 21.1095C15.8449 21.1647 15.7761 21.2335 15.6387 21.371C15.4609 21.5489 15.372 21.6378 15.2842 21.7032C14.8015 22.0626 14.1509 22.0986 13.6315 21.7947C13.5371 21.7395 13.4389 21.6609 13.2426 21.5038Z"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path d="M8 7H16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M8 11H12M8 15H12M16 11H15.5M16 15H15.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const NavRemindersIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
    <path d="M8.5 3.70802C8.19377 3.57422 7.85555 3.5 7.5 3.5C6.11929 3.5 5 4.61929 5 6C5 6.8178 5.39267 7.54389 5.99976 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M3.375 16.4998C2.61561 16.4998 2 15.8586 2 15.0675C2 13.4583 3.66644 11.849 6.5 11.54" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M15.5 3.70802C15.8062 3.57423 16.1444 3.5 16.5 3.5C17.8807 3.5 19 4.61929 19 6C19 6.8178 18.6073 7.54389 18.0002 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M20.6248 16.4998C21.3842 16.4998 21.9998 15.8585 21.9998 15.0675C21.9998 13.4583 20.3334 11.8491 17.5 11.54" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M15 8.5C15 10.1569 13.6569 11.5 12 11.5C10.3431 11.5 9 10.1569 9 8.5C9 6.84315 10.3431 5.5 12 5.5C13.6569 5.5 15 6.84315 15 8.5Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M12 14.5C8.25 14.5 6 16.6429 6 18.7857C6 19.7325 6.67157 20.5 7.5 20.5H16.5C17.3284 20.5 18 19.7325 18 18.7857C18 16.6429 15.75 14.5 12 14.5Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const NavWinnersIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
    <path d="M14.4999 17.5V7.5H7.50004C5.14304 7.5 3.96454 7.5 3.23231 8.23222C2.50007 8.96445 2.50006 10.1429 2.50004 12.5L2.5 16.5C2.49998 18.857 2.49997 20.0355 3.2322 20.7678C3.96444 21.5 5.14296 21.5 7.5 21.5H10.4999C12.3855 21.5 13.3283 21.5 13.9141 20.9142C14.4999 20.3284 14.4999 19.3856 14.4999 17.5Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M14.4998 16.5H16.4998C18.8568 16.5 20.0354 16.5 20.7676 15.7678C21.4998 15.0355 21.4998 13.857 21.4998 11.5V7.5C21.4998 5.14298 21.4998 3.96447 20.7676 3.23223C20.0354 2.5 18.8568 2.5 16.4998 2.5H9.5L9.50014 7.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M5.5 12.5H9M5.5 16.5H11.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M9.5 2.5L14.5 7.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const NavSettingsIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
    <path
      d="M3.95628 10.5829L3.03251 9.07084C2.74502 8.60024 2.73887 8.00978 3.01649 7.5333L3.6353 6.47124C3.9095 6.00064 4.41718 5.71571 4.96159 5.7269L6.69128 5.76245C6.92613 5.76728 7.15376 5.68727 7.3433 5.54846C7.79528 5.21745 8.28331 4.93276 8.80039 4.70139C9.01188 4.60675 9.19219 4.45165 9.30466 4.24903L10.1203 2.77965C10.3847 2.30328 10.8865 2.00781 11.4312 2.00781H12.6937C13.2384 2.00781 13.7403 2.30329 14.0047 2.77966L14.8202 4.24902C14.9327 4.45165 15.113 4.60675 15.3245 4.70139C15.8416 4.93274 16.3296 5.2174 16.7815 5.54838C16.9711 5.68718 17.1987 5.76718 17.4336 5.76235L19.1634 5.72676C19.7078 5.71557 20.2155 6.00049 20.4897 6.47111L21.1085 7.53314C21.3862 8.00963 21.38 8.60009 21.0925 9.07068L20.1687 10.5828C20.0481 10.7803 20.002 11.0134 20.0235 11.2439C20.0707 11.7486 20.0707 12.267 20.0235 12.7717C20.002 13.0022 20.0481 13.2353 20.1687 13.4329L21.0924 14.9448C21.3799 15.4154 21.3861 16.0058 21.1084 16.4823L20.4896 17.5444C20.2154 18.015 19.7077 18.2999 19.1633 18.2887L17.4338 18.2531C17.1989 18.2483 16.9713 18.3283 16.7817 18.4671C16.3297 18.7982 15.8416 19.0829 15.3245 19.3142C15.113 19.4089 14.9327 19.564 14.8202 19.7666L14.0047 21.236C13.7403 21.7123 13.2384 22.0078 12.6937 22.0078H11.4312C10.8866 22.0078 10.3847 21.7123 10.1203 21.236L9.30465 19.7665C9.19219 19.5639 9.01188 19.4088 8.80039 19.3142C8.28326 19.0828 7.79516 18.798 7.34313 18.467C7.15359 18.3282 6.92594 18.2482 6.69108 18.253L4.96172 18.2886C4.4173 18.2998 3.9096 18.0148 3.6354 17.5442L3.0166 16.4822C2.73897 16.0057 2.74512 15.4152 3.03261 14.9446L3.95628 13.4327C4.07696 13.2351 4.12306 13.002 4.10151 12.7715C4.05434 12.267 4.05435 11.7486 4.10151 11.244C4.12305 11.0135 4.07696 10.7805 3.95628 10.5829Z"
      stroke="currentColor"
      strokeWidth="1.5"
    />
    <path d="M15.5625 12.0078C15.5625 13.9408 13.9955 15.5078 12.0625 15.5078C10.1295 15.5078 8.5625 13.9408 8.5625 12.0078C8.5625 10.0748 10.1295 8.50781 12.0625 8.50781C13.9955 8.50781 15.5625 10.0748 15.5625 12.0078Z" stroke="currentColor" strokeWidth="1.5" />
  </svg>
);

export const ToolVaultIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
    <path d="M22.6663 25.3332C22.6663 26.8059 21.4724 27.9998 19.9997 27.9998C18.5269 27.9998 17.333 26.8059 17.333 25.3332C17.333 23.8604 18.5269 22.6665 19.9997 22.6665C21.4724 22.6665 22.6663 23.8604 22.6663 25.3332Z" stroke="currentColor" strokeWidth="2.33333" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M27.867 26.4C28.3108 26.1764 28.6833 25.8332 28.9425 25.4091C29.2016 24.985 29.3371 24.497 29.3337 24V10.6667C29.3337 9.95942 29.0527 9.28115 28.5526 8.78105C28.0525 8.28095 27.3742 8 26.667 8H16.1337C15.6877 8.00437 15.2477 7.89682 14.8541 7.68717C14.4604 7.47753 14.1256 7.1725 13.8803 6.8L12.8003 5.2C12.5575 4.83129 12.227 4.52864 11.8383 4.3192C11.4497 4.10975 11.0151 4.00007 10.5737 4H5.33366C4.62641 4 3.94814 4.28095 3.44804 4.78105C2.94794 5.28115 2.66699 5.95942 2.66699 6.66667V24C2.66699 24.7072 2.94794 25.3855 3.44804 25.8856C3.94814 26.3857 4.62641 26.6667 5.33366 26.6667H12.1337" stroke="currentColor" strokeWidth="2.33333" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M20 14.6668V13.3335" stroke="currentColor" strokeWidth="2.33333" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M20 22.6667V20" stroke="currentColor" strokeWidth="2.33333" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const ToolCalendarIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
    <path d="M10.667 2.6665V7.99984" stroke="currentColor" strokeWidth="2.33333" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M21.333 2.6665V7.99984" stroke="currentColor" strokeWidth="2.33333" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M6.66667 5.3335H25.3333C26.8061 5.3335 28 6.5274 28 8.00016V26.6668C28 28.1396 26.8061 29.3335 25.3333 29.3335H6.66667C5.19391 29.3335 4 28.1396 4 26.6668V8.00016C4 6.5274 5.19391 5.3335 6.66667 5.3335Z" stroke="currentColor" strokeWidth="2.33333" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M4 13.3335H28" stroke="currentColor" strokeWidth="2.33333" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const SidebarCollapseIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
    <path d="M6.66667 4H25.3333C26.8061 4 28 5.19391 28 6.66667V25.3333C28 26.8061 26.8061 28 25.3333 28H6.66667C5.19391 28 4 26.8061 4 25.3333V6.66667C4 5.19391 5.19391 4 6.66667 4Z" stroke="currentColor" strokeWidth="2.33333" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M12 4V28" stroke="currentColor" strokeWidth="2.33333" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M21.333 20L17.333 16L21.333 12" stroke="currentColor" strokeWidth="2.33333" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const TimezoneClockIcon: React.FC<IconProps> = ({ className = 'w-3.5 h-3.5' }) => (
  <svg viewBox="0 0 28 28" fill="none" aria-hidden="true" className={className}>
    <path d="M25.6663 14.0002C25.6663 20.4435 20.443 25.6668 13.9997 25.6668C7.55635 25.6668 2.33301 20.4435 2.33301 14.0002C2.33301 7.55684 7.55635 2.3335 13.9997 2.3335C20.443 2.3335 25.6663 7.55684 25.6663 14.0002Z" stroke="currentColor" strokeWidth="2.33333" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M14 7V14L18.6667 16.3333" stroke="currentColor" strokeWidth="2.33333" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const CardLocationIcon: React.FC<IconProps> = ({ className = 'w-3 h-3' }) => (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
    <path d="M20 10C20 14.993 14.461 20.193 12.601 21.799C12.4277 21.9293 12.2168 21.9998 12 21.9998C11.7832 21.9998 11.5723 21.9293 11.399 21.799C9.539 20.193 4 14.993 4 10C4 7.87827 4.84285 5.84344 6.34315 4.34315C7.84344 2.84285 9.87827 2 12 2C14.1217 2 16.1566 2.84285 17.6569 4.34315C19.1571 5.84344 20 7.87827 20 10Z" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M15 10C15 11.6569 13.6569 13 12 13C10.3431 13 9 11.6569 9 10C9 8.34315 10.3431 7 12 7C13.6569 7 15 8.34315 15 10Z" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const CardSaveIcon: React.FC<IconProps & { filled?: boolean }> = ({
  className = 'w-3.5 h-3.5',
  filled = false,
}) => (
  <svg viewBox="0 0 28 28" fill={filled ? 'currentColor' : 'none'} aria-hidden="true" className={className}>
    <path
      d="M22.1673 24.5L14.0007 19.8333L5.83398 24.5V5.83333C5.83398 5.21449 6.07982 4.621 6.5174 4.18342C6.95499 3.74583 7.54848 3.5 8.16732 3.5H19.834C20.4528 3.5 21.0463 3.74583 21.4839 4.18342C21.9215 4.621 22.1673 5.21449 22.1673 5.83333V24.5Z"
      stroke="currentColor"
      strokeWidth="2.04167"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const CardArrowRightIcon: React.FC<IconProps> = ({ className = 'w-3.5 h-3.5' }) => (
  <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className={className}>
    <path
      d="M3.33334 8H12.6667M12.6667 8L8.66668 4M12.6667 8L8.66668 12"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const SearchIcon: React.FC<IconProps> = ({ className = 'w-3.5 h-3.5' }) => (
  <svg viewBox="0 0 28 28" fill="none" aria-hidden="true" className={className}>
    <path
      d="M19.8333 11.6667C19.8333 16.177 16.177 19.8333 11.6667 19.8333C7.15635 19.8333 3.5 16.177 3.5 11.6667C3.5 7.15635 7.15635 3.5 11.6667 3.5C16.177 3.5 19.8333 7.15635 19.8333 11.6667Z"
      stroke="currentColor"
      strokeWidth="2"
    />
    <path
      d="M23.8789 25.1187C24.2206 25.4604 24.7746 25.4604 25.1163 25.1187C25.458 24.777 25.458 24.2231 25.1163 23.8813L24.4976 24.5L23.8789 25.1187ZM17.4976 17.5L16.8789 18.1187L23.8789 25.1187L24.4976 24.5L25.1163 23.8813L18.1163 16.8813L17.4976 17.5Z"
      fill="currentColor"
    />
  </svg>
);
