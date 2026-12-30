export function StreakFlame({size = 16}: {size?: number}) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 18" aria-hidden>
      <path fill="#ff6535" d="M7 0C12 3 13 7 12 9Q14 8 14 5C19 12 14 18 8 18S-3 12 3 5Q3 8 5 9C4 5 9 4 7 0Z"/>
      <path fill="#ffa13d" d="M8 6Q8 9 5 12C3 15 6 18 8 18S14 15 11 11Q11 13 10 13Q11 10 8 6Z"/>
    </svg>
  );
}
