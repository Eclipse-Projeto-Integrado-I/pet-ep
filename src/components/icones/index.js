// Ícones do PET-EP Gamifica.
function Icone({ tamanho = 24, className = "", children }) {
  return (
    <svg
      width={tamanho}
      height={tamanho}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={`shrink-0 ${className}`}
    >
      {children}
    </svg>
  )
}

// ícone/home
export function IconeHome(props) {
  return (
    <Icone {...props}>
      <path d="M3 11L12 3L21 11" />
      <path d="M5 10V20H19V10" />
      <path d="M9 20V14H15V20" />
    </Icone>
  )
}

// ícone/chart
export function IconeChart(props) {
  return (
    <Icone {...props}>
      <path d="M4 20V10" />
      <path d="M10 20V4" />
      <path d="M16 20V13" />
      <path d="M22 20H2" />
    </Icone>
  )
}

// ícone/users
export function IconeUsers(props) {
  return (
    <Icone {...props}>
      <path d="M16 21V19C16 17.9391 15.5786 16.9217 14.8284 16.1716C14.0783 15.4214 13.0609 15 12 15H6C4.93913 15 3.92172 15.4214 3.17157 16.1716C2.42143 16.9217 2 17.9391 2 19V21" />
      <path d="M13 7C13 9.20914 11.2091 11 9 11C6.79086 11 5 9.20914 5 7C5 4.79086 6.79086 3 9 3C11.2091 3 13 4.79086 13 7Z" />
      <path d="M22 20.9999V18.9999C21.9993 18.1136 21.7044 17.2527 21.1614 16.5522C20.6184 15.8517 19.8581 15.3515 19 15.1299" />
      <path d="M16 3.12988C16.8604 3.35018 17.623 3.85058 18.1676 4.55219C18.7122 5.2538 19.0078 6.11671 19.0078 7.00488C19.0078 7.89305 18.7122 8.75596 18.1676 9.45757C17.623 10.1592 16.8604 10.6596 16 10.8799" />
    </Icone>
  )
}

// ícone/activity
export function IconeActivity(props) {
  return (
    <Icone {...props}>
      <path d="M3 3V21H21" />
      <path d="M7 16L11 11L15 14L20 7" />
    </Icone>
  )
}

// ícone/plus
export function IconePlus(props) {
  return (
    <Icone {...props}>
      <path d="M12 5V19" />
      <path d="M5 12H19" />
    </Icone>
  )
}

// ícone/award
export function IconeAward(props) {
  return (
    <Icone {...props}>
      <path d="M18 8C18 11.3137 15.3137 14 12 14C8.68629 14 6 11.3137 6 8C6 4.68629 8.68629 2 12 2C15.3137 2 18 4.68629 18 8Z" />
      <path d="M15.5 13L17 22L12 19L7 22L8.5 13" />
    </Icone>
  )
}

// ícone/inbox
export function IconeInbox(props) {
  return (
    <Icone {...props}>
      <path d="M4 4H20V20H4V4Z" />
      <path d="M4 13H8L10 16H14L16 13H20" />
    </Icone>
  )
}

// ícone/search
export function IconeSearch(props) {
  return (
    <Icone {...props}>
      <path d="M18 11C18 14.866 14.866 18 11 18C7.13401 18 4 14.866 4 11C4 7.13401 7.13401 4 11 4C14.866 4 18 7.13401 18 11Z" />
      <path d="M20 20L16 16" />
    </Icone>
  )
}

// ícone/bell
export function IconeBell(props) {
  return (
    <Icone {...props}>
      <path d="M18 8C18 6.4087 17.3679 4.88258 16.2426 3.75736C15.1174 2.63214 13.5913 2 12 2C10.4087 2 8.88258 2.63214 7.75736 3.75736C6.63214 4.88258 6 6.4087 6 8C6 15 3 15 3 17H21C21 15 18 15 18 8Z" />
      <path d="M10 21H14" />
    </Icone>
  )
}

// ícone/chevron (aponta para a direita; use rotate-180 para "Voltar")
export function IconeChevron(props) {
  return (
    <Icone {...props}>
      <path d="M9 18L15 12L9 6" />
    </Icone>
  )
}

// ícone/chevronDown
export function IconeChevronDown(props) {
  return (
    <Icone {...props}>
      <path d="M6 9L12 15L18 9" />
    </Icone>
  )
}

// ícone/arrow
export function IconeArrow(props) {
  return (
    <Icone {...props}>
      <path d="M5 12H19" />
      <path d="M13 6L19 12L13 18" />
    </Icone>
  )
}

// ícone/logout
export function IconeLogout(props) {
  return (
    <Icone {...props}>
      <path d="M10 17L15 12L10 7" />
      <path d="M15 12H3" />
      <path d="M21 19V5C21 4.46957 20.7893 3.96086 20.4142 3.58579C20.0391 3.21071 19.5304 3 19 3H13" />
    </Icone>
  )
}

// ícone/calendar
export function IconeCalendar(props) {
  return (
    <Icone {...props}>
      <path d="M5 5H19C20.1046 5 21 5.89543 21 7V19C21 20.1046 20.1046 21 19 21H5C3.89543 21 3 20.1046 3 19V7C3 5.89543 3.89543 5 5 5Z" />
      <path d="M16 3V7M8 3V7M3 10H21" />
    </Icone>
  )
}

// ícone/trophy
export function IconeTrophy(props) {
  return (
    <Icone {...props}>
      <path d="M8 21H16M12 17V21" />
      <path d="M7 4H17V8C17 9.32608 16.4732 10.5979 15.5355 11.5355C14.5979 12.4732 13.3261 13 12 13C10.6739 13 9.40215 12.4732 8.46447 11.5355C7.52678 10.5979 7 9.32608 7 8V4Z" />
      <path d="M7 6H4V7C4 8.06087 4.42143 9.07828 5.17157 9.82843C5.92172 10.5786 6.93913 11 8 11M17 6H20V7C20 8.06087 19.5786 9.07828 18.8284 9.82843C18.0783 10.5786 17.0609 11 16 11" />
    </Icone>
  )
}

// ícone/sparkles
export function IconeSparkles(props) {
  return (
    <Icone {...props}>
      <path d="M12 3L10.6 6.6L7 8L10.6 9.4L12 13L13.4 9.4L17 8L13.4 6.6L12 3Z" />
      <path d="M5 14L4.2 16.2L2 17L4.2 17.8L5 20L5.8 17.8L8 17L5.8 16.2L5 14Z" />
    </Icone>
  )
}

// ícone/clock
export function IconeClock(props) {
  return (
    <Icone {...props}>
      <path d="M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" />
      <path d="M12 7V12L15 14" />
    </Icone>
  )
}

// ícone/edit
export function IconeEdit(props) {
  return (
    <Icone {...props}>
      <path d="M4 16L3 21L8 20L19 9L15 5L4 16Z" />
      <path d="M13 7L17 11" />
    </Icone>
  )
}

// ícone/trash
export function IconeTrash(props) {
  return (
    <Icone {...props}>
      <path d="M4 7H20M9 7V4H15V7M6 7L7 21H17L18 7M10 11V17M14 11V17" />
    </Icone>
  )
}

// ícone/check
export function IconeCheck(props) {
  return (
    <Icone {...props}>
      <path d="M5 12L9 16L19 6" />
    </Icone>
  )
}

// ícone/close
export function IconeClose(props) {
  return (
    <Icone {...props}>
      <path d="M6 6L18 18M18 6L6 18" />
    </Icone>
  )
}

// ícone/upload
export function IconeUpload(props) {
  return (
    <Icone {...props}>
      <path d="M12 16V4M17 9L12 4L7 9" />
      <path d="M4 16V20H20V16" />
    </Icone>
  )
}

// ícone/file
export function IconeFile(props) {
  return (
    <Icone {...props}>
      <path d="M6 2H14L18 6V22H6V2Z" />
      <path d="M14 2V7H19" />
    </Icone>
  )
}

// ícone/settings
export function IconeSettings(props) {
  return (
    <Icone {...props}>
      <path d="M15 12C15 13.6569 13.6569 15 12 15C10.3431 15 9 13.6569 9 12C9 10.3431 10.3431 9 12 9C13.6569 9 15 10.3431 15 12Z" />
      <path d="M12 2V5M12 19V22M2 12H5M19 12H22M4.9 4.9L7 7M17 17L19.1 19.1M4.9 19.1L7 17M17 7L19.1 4.9" />
    </Icone>
  )
}

// ícone/alert
export function IconeAlert(props) {
  return (
    <Icone {...props}>
      <path d="M12 3L2 21H22L12 3Z" />
      <path d="M12 10V15M12 18V18.5" />
    </Icone>
  )
}

// ícone/filter
export function IconeFilter(props) {
  return (
    <Icone {...props}>
      <path d="M3 5H21L14 13V19L10 21V13L3 5Z" />
    </Icone>
  )
}

// ícone/mail
export function IconeMail(props) {
  return (
    <Icone {...props}>
      <path d="M5 5H19C20.1046 5 21 5.89543 21 7V17C21 18.1046 20.1046 19 19 19H5C3.89543 19 3 18.1046 3 17V7C3 5.89543 3.89543 5 5 5Z" />
      <path d="M3 7L12 13L21 7" />
    </Icone>
  )
}

// ícone/eye
export function IconeEye(props) {
  return (
    <Icone {...props}>
      <path d="M2 12C2 12 5.5 6 12 6C18.5 6 22 12 22 12C22 12 18.5 18 12 18C5.5 18 2 12 2 12Z" />
      <path d="M14.5 12C14.5 13.3807 13.3807 14.5 12 14.5C10.6193 14.5 9.5 13.3807 9.5 12C9.5 10.6193 10.6193 9.5 12 9.5C13.3807 9.5 14.5 10.6193 14.5 12Z" />
    </Icone>
  )
}

// ícone/lock
export function IconeLock(props) {
  return (
    <Icone {...props}>
      <path d="M6 10H18C19.1046 10 20 10.8954 20 12V19C20 20.1046 19.1046 21 18 21H6C4.89543 21 4 20.1046 4 19V12C4 10.8954 4.89543 10 6 10Z" />
      <path d="M8 10V7C8 5.93913 8.42143 4.92172 9.17157 4.17157C9.92172 3.42143 10.9391 3 12 3C13.0609 3 14.0783 3.42143 14.8284 4.17157C15.5786 4.92172 16 5.93913 16 7V10" />
    </Icone>
  )
}

// ícone/help
export function IconeHelp(props) {
  return (
    <Icone {...props}>
      <path d="M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" />
      <path d="M9.5 8.99996C9.6685 8.42224 10.0397 7.92469 10.5456 7.59866C11.0514 7.27262 11.6578 7.13998 12.2536 7.22508C12.8493 7.31019 13.3943 7.60733 13.7886 8.06195C14.1829 8.51658 14.4 9.09817 14.4 9.69996C14.4 11.4 12 12 12 13.5" />
      <path d="M12 17H12.01" />
    </Icone>
  )
}