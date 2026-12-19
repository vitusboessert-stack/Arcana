import type { ClassName } from '../types/arcana';

const seals = {
  Knight: <g>
    <path fill="#91b7eb" d="M20 2Q28 7 36 7C36 23 33 31 20 38C7 31 4 23 4 7Q12 7 20 2"/>
    <path fill="#46669c" d="M20 6Q26 10 32 10Q32 27 20 34Q8 27 8 10Q14 10 20 6"/>
    <path fill="#e2ecff" d="M12 12H16V15H18V12H22V15H24V12H28V18L26 19V27H22V23A2 2 0 0 0 18 23V27H14V19L12 18Z"/>
  </g>,
  Mage: <g>
    <path fill="#a579d8" d="M20 2L31 17 27 29 20 38 10 26 9 15Z"/>
    <path fill="#ebd6ff" d="M20 2L16 19 10 26 9 15Z"/>
    <path fill="#caabf6" d="M20 2L25 17 16 19Z"/>
    <path fill="#7248a7" d="M25 17L31 17 27 29 20 38Z"/>
    <path fill="#f2dfff" d="M31 3Q32 8 36 8Q32 9 31 13Q30 9 26 8Q30 7 31 3"/>
  </g>,
  Healer: <g>
    <path fill="#4eae97" d="M20 37Q19 31 13 30Q4 28 3 15Q17 15 20 26Q23 15 37 15Q36 28 27 30Q21 31 20 37"/>
    <path fill="#a1e6bf" d="M3 15Q17 15 20 29Q23 15 37 15L20 32Z"/>
    <path fill="#ebac55" d="M20 2Q6 16 20 22Q34 16 20 2"/>
    <path fill="#ffe4a5" d="M20 2V22Q6 16 20 2"/>
  </g>,
  Rogue: <g>
    <path fill="#9972b9" d="M2 11Q12 11 20 16Q28 11 38 11Q36 29 24 29L20 35 16 29Q4 29 2 11"/>
    <path fill="#dbb8ef" d="M2 11Q11 10 20 15Q26 7 34 4L29 12 38 11Q24 16 20 25Q16 16 2 11"/>
    <path fill="#33243e" d="M7 18Q13 19 17 24Q9 24 7 18M33 18Q27 19 23 24Q31 24 33 18"/>
  </g>,
  Bowman: <g>
    <path fill="#649a6a" d="M5 35C1 16 12 6 34 6Q34 37 5 35"/>
    <path fill="none" stroke="#d1e59d" strokeWidth="2" d="M5 10Q27 13 30 35L5 10"/>
    <path fill="#f7d08d" d="M5 33L27 11 22 9 37 3 31 18 29 13 7 35Z"/>
  </g>,
} satisfies Record<ClassName, React.ReactNode>;

export function ClassSeal({ className }: { className: ClassName }) {
  return <svg viewBox="0 0 40 40" aria-hidden="true" className="class-seal h-8 w-8 shrink-0">{seals[className]}</svg>;
}
