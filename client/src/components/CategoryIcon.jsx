/**
 * Custom illustrative multicolor SVGs tailored to each of the 19 shoot categories.
 */
export default function CategoryIcon({ id }) {
  switch (id) {
    case 'wedding':
      return (
        <svg viewBox="0 0 48 48" className="cat-svg" aria-hidden="true">
          <circle cx="17" cy="20" r="5" fill="#F6C8A8" />
          <path d="M10 38c0-6 3-10 7-10s7 4 7 10H10z" fill="#FFFFFF" stroke="#E5DDD3" strokeWidth="1.2" />
          <path d="M13 18c0-4 8-4 8 0l2 6H11l2-6z" fill="#F2D7A0" opacity="0.7" />
          <circle cx="31" cy="19" r="5" fill="#F2BEA0" />
          <path d="M24 38c0-6 3-10 7-10s7 4 7 10H24z" fill="#2A2D36" />
          <path d="M24 10c-2-2.5-5.5 0-3.5 3l3.5 3.5L27.5 13c2-3-1.5-5.5-3.5-3z" fill="#E85A6B" />
        </svg>
      );

    case 'baby-kids':
      return (
        <svg viewBox="0 0 48 48" className="cat-svg" aria-hidden="true">
          <circle cx="24" cy="18" r="8" fill="#F8CFB2" />
          <path d="M21 10c1.5-2.5 5-2 5.5.5" fill="none" stroke="#8C5D3C" strokeWidth="2" strokeLinecap="round" />
          <circle cx="21" cy="18" r="1.2" fill="#2E2A27" />
          <circle cx="27" cy="18" r="1.2" fill="#2E2A27" />
          <path d="M21.5 21.5c1.5 1.5 3.5 1.5 5 0" fill="none" stroke="#C86D5B" strokeWidth="1.5" strokeLinecap="round" />
          <rect x="15" y="26" width="18" height="13" rx="6" fill="#6FB3F2" />
          <circle cx="36" cy="13" r="2.2" fill="#F7C948" />
          <circle cx="11" cy="15" r="1.8" fill="#F59BB0" />
        </svg>
      );

    case 'pre-wedding':
      return (
        <svg viewBox="0 0 48 48" className="cat-svg" aria-hidden="true">
          <rect x="9" y="16" width="30" height="22" rx="4" fill="#F7D774" />
          <path d="M9 18l15 11 15-11" fill="none" stroke="#E0B446" strokeWidth="2" />
          <rect x="14" y="10" width="20" height="16" rx="2" fill="#FFFDF8" stroke="#E6DCCB" />
          <path d="M24 14.5c-1.8-2-4.8 0-3 2.5L24 20l3-3c1.8-2.5-1.2-4.5-3-2.5z" fill="#E85A6B" />
        </svg>
      );

    case 'events':
      return (
        <svg viewBox="0 0 48 48" className="cat-svg" aria-hidden="true">
          <path d="M8 14q16 6 32 0" fill="none" stroke="#9C84E8" strokeWidth="1.6" />
          <polygon points="12,15 17,16 14,22" fill="#F46B7A" />
          <polygon points="21,16 26,16 23.5,23" fill="#5BC0BE" />
          <polygon points="30,16 35,15 33,22" fill="#F7C948" />
          <polygon points="15,38 22,26 27,31" fill="#F29E4C" />
          <circle cx="30" cy="26" r="2" fill="#E85A6B" />
          <circle cx="35" cy="31" r="1.8" fill="#5B8DEF" />
          <circle cx="13" cy="28" r="1.7" fill="#52B788" />
        </svg>
      );

    case 'corporate':
      return (
        <svg viewBox="0 0 48 48" className="cat-svg" aria-hidden="true">
          <rect x="10" y="12" width="16" height="27" rx="2" fill="#4E6E9A" />
          <rect x="24" y="19" width="14" height="20" rx="2" fill="#354F73" />
          <rect x="13" y="16" width="3" height="3" fill="#B9D6F2" />
          <rect x="19" y="16" width="3" height="3" fill="#B9D6F2" />
          <rect x="13" y="22" width="3" height="3" fill="#B9D6F2" />
          <rect x="19" y="22" width="3" height="3" fill="#B9D6F2" />
          <rect x="27" y="23" width="3" height="3" fill="#F7C948" />
          <rect x="32" y="23" width="3" height="3" fill="#F7C948" />
          <rect x="16" y="30" width="16" height="9" rx="2" fill="#B57B48" />
          <path d="M21 30v-2h6v2" fill="none" stroke="#875830" strokeWidth="2" />
        </svg>
      );

    case 'cinematography':
      return (
        <svg viewBox="0 0 48 48" className="cat-svg" aria-hidden="true">
          <circle cx="17" cy="17" r="6" fill="#3A3D47" stroke="#C89B56" strokeWidth="1.8" />
          <circle cx="29" cy="17" r="5" fill="#3A3D47" stroke="#C89B56" strokeWidth="1.8" />
          <rect x="11" y="22" width="22" height="14" rx="3" fill="#23252C" />
          <polygon points="33,26 40,22 40,36 33,32" fill="#535766" />
          <circle cx="22" cy="29" r="4" fill="#6BB6FF" />
          <circle cx="17" cy="17" r="2" fill="#E8E8EC" />
          <circle cx="29" cy="17" r="1.7" fill="#E8E8EC" />
        </svg>
      );

    case 'interior':
      return (
        <svg viewBox="0 0 48 48" className="cat-svg" aria-hidden="true">
          <polygon points="32,12 39,12 41,20 30,20" fill="#F7C948" />
          <line x1="35.5" y1="20" x2="35.5" y2="36" stroke="#7E6B58" strokeWidth="2" />
          <line x1="31" y1="36" x2="40" y2="36" stroke="#7E6B58" strokeWidth="2" strokeLinecap="round" />
          <rect x="10" y="23" width="20" height="11" rx="4" fill="#5C8D76" />
          <rect x="8" y="27" width="4" height="8" rx="2" fill="#466F5C" />
          <rect x="27" y="27" width="4" height="8" rx="2" fill="#466F5C" />
          <line x1="12" y1="34" x2="12" y2="38" stroke="#6E5038" strokeWidth="2" strokeLinecap="round" />
          <line x1="28" y1="34" x2="28" y2="38" stroke="#6E5038" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case 'personal':
      return (
        <svg viewBox="0 0 48 48" className="cat-svg" aria-hidden="true">
          <rect x="10" y="9" width="28" height="30" rx="3" fill="#FFFDF8" stroke="#C89B56" strokeWidth="2" />
          <rect x="14" y="13" width="20" height="20" rx="2" fill="#DCE9F7" />
          <circle cx="24" cy="20" r="4.5" fill="#F4C2A0" />
          <path d="M16 33c1.5-5 14.5-5 16 0" fill="#4D7EA8" />
          <circle cx="35" cy="12" r="2.2" fill="#F7C948" />
        </svg>
      );

    case 'automotive':
      return (
        <svg viewBox="0 0 48 48" className="cat-svg" aria-hidden="true">
          <path d="M10 26l4-8c1-2 3-3 6-3h10c3 0 5 1 6 3l3 8H10z" fill="#D94E4E" />
          <rect x="8" y="24" width="32" height="9" rx="3" fill="#C43B3B" />
          <path d="M15 24l2.5-5.5h13L33 24H15z" fill="#BCE0FA" />
          <circle cx="15" cy="34" r="4.5" fill="#2A2D34" />
          <circle cx="15" cy="34" r="2" fill="#D8DCE3" />
          <circle cx="33" cy="34" r="4.5" fill="#2A2D34" />
          <circle cx="33" cy="34" r="2" fill="#D8DCE3" />
          <rect x="36" y="26" width="3" height="2.5" rx="1" fill="#FFE07D" />
        </svg>
      );

    case 'festival':
      return (
        <svg viewBox="0 0 48 48" className="cat-svg" aria-hidden="true">
          <path d="M24 11c3 4 3 8 0 10c-3-2-3-6 0-10z" fill="#FF9F1C" />
          <path d="M24 14c1.6 2.5 1.6 5 0 6.5c-1.6-1.5-1.6-4 0-6.5z" fill="#FFE066" />
          <path d="M11 26c0 7 6 12 13 12s13-5 13-12H11z" fill="#B55B34" />
          <ellipse cx="24" cy="26" rx="13" ry="3.5" fill="#E07A48" />
          <circle cx="13" cy="14" r="2" fill="#F7C948" />
          <circle cx="35" cy="15" r="2" fill="#E85A6B" />
          <circle cx="38" cy="21" r="1.5" fill="#5BC0BE" />
        </svg>
      );

    case 'real-estate':
      return (
        <svg viewBox="0 0 48 48" className="cat-svg" aria-hidden="true">
          <polygon points="8,24 24,10 40,24" fill="#C97349" />
          <rect x="12" y="23" width="24" height="16" rx="1.5" fill="#F5EBDD" stroke="#D7C8B5" />
          <rect x="21" y="28" width="6" height="11" rx="1" fill="#7C583B" />
          <rect x="14.5" y="27" width="4.5" height="4.5" fill="#7BB4E3" />
          <rect x="29" y="27" width="4.5" height="4.5" fill="#7BB4E3" />
          <circle cx="36" cy="13" r="3" fill="#F7C948" />
        </svg>
      );

    case 'drone':
      return (
        <svg viewBox="0 0 48 48" className="cat-svg" aria-hidden="true">
          <line x1="12" y1="16" x2="36" y2="32" stroke="#4D525E" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="36" y1="16" x2="12" y2="32" stroke="#4D525E" strokeWidth="2.4" strokeLinecap="round" />
          <ellipse cx="12" cy="16" rx="6" ry="2" fill="#8D95A5" />
          <ellipse cx="36" cy="16" rx="6" ry="2" fill="#8D95A5" />
          <ellipse cx="12" cy="32" rx="6" ry="2" fill="#8D95A5" />
          <ellipse cx="36" cy="32" rx="6" ry="2" fill="#8D95A5" />
          <rect x="18" y="20" width="12" height="8" rx="4" fill="#2A2D36" />
          <circle cx="24" cy="28" r="4" fill="#5998E6" stroke="#D4DCE8" strokeWidth="1.5" />
        </svg>
      );

    case 'pets':
      return (
        <svg viewBox="0 0 48 48" className="cat-svg" aria-hidden="true">
          <ellipse cx="14" cy="22" rx="4.5" ry="7" fill="#A66B3E" />
          <ellipse cx="34" cy="22" rx="4.5" ry="7" fill="#A66B3E" />
          <circle cx="24" cy="24" r="10" fill="#E0A976" />
          <circle cx="20" cy="23" r="1.5" fill="#231F1D" />
          <circle cx="28" cy="23" r="1.5" fill="#231F1D" />
          <ellipse cx="24" cy="27" rx="3" ry="2" fill="#3B2D26" />
          <path d="M22.5 30c1 2 2 2 3 0" fill="#E86E7A" />
          <circle cx="37" cy="13" r="1.8" fill="#F08A9B" />
        </svg>
      );

    case 'engagement':
      return (
        <svg viewBox="0 0 48 48" className="cat-svg" aria-hidden="true">
          <circle cx="20" cy="27" r="9" fill="none" stroke="#E5B74C" strokeWidth="3.2" />
          <circle cx="28" cy="27" r="9" fill="none" stroke="#F4CF6E" strokeWidth="3.2" />
          <polygon points="28,11 32,15 28,19 24,15" fill="#8CD7FA" stroke="#53A8D8" strokeWidth="1" />
          <path d="M16 14l1.5 3 3 1.5-3 1.5-1.5 3-1.5-3-3-1.5 3-1.5z" fill="#F46B7A" />
        </svg>
      );

    case 'maternity':
      return (
        <svg viewBox="0 0 48 48" className="cat-svg" aria-hidden="true">
          <circle cx="22" cy="14" r="4.5" fill="#F6C8A8" />
          <path d="M18 20c0 0-3 8 0 18h10c3-6 4-11 0-15-2-2-6-3-10-3z" fill="#F08CA5" />
          <circle cx="30" cy="16" r="4" fill="#EBB899" />
          <path d="M27 21v17h7V23c0-2-3-2-7-2z" fill="#6895C9" />
          <path d="M25.5 24.5c-1.2-1.4-3.2 0-2 1.8l2 2.2 2-2.2c1.2-1.8-.8-3.2-2-1.8z" fill="#E85A6B" />
        </svg>
      );

    case 'couple':
      return (
        <svg viewBox="0 0 48 48" className="cat-svg" aria-hidden="true">
          <circle cx="17" cy="21" r="5" fill="#F2BEA0" />
          <path d="M10 38c0-5 3-9 7-9s7 4 7 9H10z" fill="#4B86E8" />
          <circle cx="31" cy="21" r="5" fill="#F8CFB2" />
          <path d="M24 38c0-5 3-9 7-9s7 4 7 9H24z" fill="#F2849E" />
          <path d="M24 10c-2-2.2-5 0-3.2 2.7L24 16l3.2-3.3c1.8-2.7-1.2-4.9-3.2-2.7z" fill="#E85A6B" />
        </svg>
      );

    case 'food':
      return (
        <svg viewBox="0 0 48 48" className="cat-svg" aria-hidden="true">
          <rect x="26" y="13" width="10" height="16" rx="2" fill="#E9ECEF" stroke="#CED4DA" />
          <rect x="25" y="11" width="12" height="3" rx="1" fill="#5D6470" />
          <path d="M10 24c0-5 5-8 12-8s12 3 12 8H10z" fill="#E9A84C" />
          <rect x="9" y="25" width="26" height="3" rx="1.5" fill="#52B788" />
          <rect x="9" y="28" width="26" height="4" rx="2" fill="#8D4925" />
          <rect x="10" y="32" width="24" height="5" rx="2.5" fill="#E29A3E" />
        </svg>
      );

    case 'fashion':
      return (
        <svg viewBox="0 0 48 48" className="cat-svg" aria-hidden="true">
          <path d="M22 10h8l-2 9 7 16H17l7-16-2-9z" fill="#7FB8EE" stroke="#5390C9" strokeWidth="1.2" />
          <rect x="11" y="26" width="14" height="12" rx="3" fill="#E85D75" />
          <path d="M15 26v-3a3 3 0 0 1 6 0v3" fill="none" stroke="#C03E55" strokeWidth="1.8" />
          <circle cx="18" cy="31" r="1.8" fill="#F7C948" />
        </svg>
      );

    case 'social-media':
      return (
        <svg viewBox="0 0 48 48" className="cat-svg" aria-hidden="true">
          <rect x="8" y="12" width="32" height="21" rx="3" fill="#E6EEFA" stroke="#7A8CE0" strokeWidth="1.8" />
          <rect x="20" y="33" width="8" height="4" fill="#9AA4C0" />
          <line x1="15" y1="37" x2="33" y2="37" stroke="#7D86A3" strokeWidth="2" strokeLinecap="round" />
          <rect x="18" y="17" width="12" height="10" rx="2.5" fill="#E85A6B" />
          <polygon points="22.5,19.5 22.5,24.5 27,22" fill="#FFFFFF" />
          <circle cx="14" cy="18" r="2.5" fill="#5998E6" />
          <circle cx="34" cy="25" r="2.5" fill="#F7C948" />
        </svg>
      );

    default:
      return (
        <svg viewBox="0 0 48 48" className="cat-svg" aria-hidden="true">
          <rect x="8" y="14" width="32" height="22" rx="4" fill="#2A2D34" />
          <circle cx="24" cy="25" r="7" fill="#5998E6" />
        </svg>
      );
  }
}
