import { mixHex, shadeHex } from './PixelGrid';
import { cutLayers } from './haircuts';

// Drawing space of the standing figure. Keep animated groups outside the
// projection so their pivots stay in the game's 48 × 64 coordinate system.
const plane = (fill: string, d: string) => `<path fill="${fill}" d="${d}"/>`;
const project = (art: string) => `<g transform="translate(10.1 3) scale(.047)">${art}</g>`;
const leather = '#603d36',
  gold = '#c9905d',
  ink = '#261d28';
export function lowerBody(trousers: string, boot = '#432d2e') {
  const shade = mixHex(trousers, ink, 0.48);
  const cuff = mixHex(boot, '#c38661', 0.32);
  const deep = shadeHex(boot, 0.64);
  return project(
    plane(
      shade,
      'M240 704L345 688Q358 771 345 879 351 934 319 1000 270 964 259 890 269 814 237 774Z',
    ) +
      plane(trousers, 'M282 832L329 765 339 815 307 873 271 907Z') +
      plane(shadeHex(shade, 0.72), 'M265 886L305 876 284 899 346 854 340 942 272 944Z') +
      '<g transform="translate(0 -43) scale(1 1.05)">' +
      plane(
        boot,
        'M272 921L347 937 332 1048 336 1100 355 1121Q367 1132 401 1140L416 1153 418 1174 379 1180 313 1169 304 1176 265 1171 268 1134 276 1096 271 1047Z',
      ) +
      plane(
        deep,
        'M270 964L313 968 284 1038 301 1097 289 1118 318 1148 363 1161 415 1156 419 1176 381 1182 311 1169 310 1180 266 1176 270 1135 279 1103Z',
      ) +
      plane(cuff, 'M266 916L305 921 354 921 349 967 310 960 265 957Z') +
      plane(shadeHex(cuff, 0.8), 'M267 918L289 921 281 958 265 957Z') +
      '</g>' +
      plane(trousers, 'M175 711L290 692 267 803Q240 856 250 885L243 964 169 970 158 888 165 816Z') +
      plane(
        shadeHex(trousers, 0.7),
        'M169 793L258 744 205 815 177 883 211 866 176 911 209 895 236 942 165 942 160 866Z',
      ) +
      plane(mixHex(trousers, '#896262', 0.16), 'M192 853L246 805 215 878Z') +
      plane(
        boot,
        'M165 930L246 938 235 1017 227 1085 239 1156 234 1207 206 1227 159 1224 151 1201 165 1161 176 1113 170 1038Z',
      ) +
      plane(
        deep,
        'M166 971L228 978 193 1022 183 1084 186 1129 172 1177 207 1156 228 1172 214 1131 230 1113 240 1172 244 1205 228 1208 213 1230 166 1229 151 1222 154 1197 173 1156 176 1103Z',
      ) +
      plane(
        mixHex(boot, '#ae7456', 0.18),
        'M163 1189L185 1171 210 1169 222 1198 212 1207 198 1201 159 1211Z',
      ) +
      plane(cuff, 'M159 927Q196 914 250 934L252 997 205 974 153 992Z') +
      plane(shadeHex(cuff, 0.83), 'M158 927L183 923 177 984 153 992Z'),
  );
}

interface Look {
  skin: string;
  hair: string;
  style: number;
  iris: string;
  eyes: number;
  beard: number;
  hood: boolean;
  headgear: string;
  eyewear: string;
  halo: boolean;
  coat: string;
  trousers: string;
  cloak: string;
  cape?: string;
  boot?: string;
  glove?: string;
  weapon: string;
  raised: boolean;
  offhand: string;
  details: string;
  badge: string;
  ring?: string;
  accessory: number;
}
function beardArt(style:number,hair:string,skin:string) {
  if (!style) return '';
  if (style === 3) return plane(hair,'M271 222L284 226 297 222 304 218 300 238 288 246 272 238Z');
  const chin = style===4 ? 'L309 224 301 246 287 254 264 245 241 226' :
    style===2 ? 'L308 220 297 240 282 243 261 234 241 222' :
    'L307 217 296 236 282 237 247 221 238 214';
  const base = style===1 ? mixHex(skin,hair,.29) : hair;
  return plane(base, 'M231 181L239 177 243 199Q254 211 269 211L280 207 295 208 303 212 308 193 311 188 '+chin+' 234 207Z') +
    plane(skin,'M271 215Q283 209 299 214L296 220 281 222 273 219Z') +
    plane(mixHex(skin,ink,.55),'M277 216Q287 214 295 214.6L294 216 286 215.9 278 217Z') +
    (style===1?'':plane(mixHex(hair,'#b68976',.18),'M244 205L266 219 272 233 254 220Z M280 227L297 224 288 233Z'));
}

function portrait(o: Look) {
  const { skin, hair, eyes, iris, style } = o;
  const dusk = mixHex(skin, '#542328', 0.44),
    dark = mixHex(hair, '#1e151f', 0.66);
  const light = mixHex(hair, '#946361', 0.19);
  const swept = !o.hood && style === 2;
  const cut = cutLayers(o.hood ? 14 : style, hair);
  const halfTone = mixHex(skin, dusk, 0.47);
  const brow = mixHex(dark, skin, 0.23);
  const socket = (far: boolean) => {
    // Compress the distant eye without reflecting the direction of the gaze.
    const h = [3.65, 3.1, 4.5, 3.4, 2.3, 0, 4][eyes] ?? 3.65;
    const align = far ? 'translate(291 181) scale(.82 .94)' : 'translate(249 184)';
    return (
      `<g data-avatar-eye="${far ? 'far' : 'near'}" transform="${align}">` +
      plane(brow, far ? 'M-1-8Q11-12 19-11L23-9 14-9 0-5.6Z' : 'M-3-8L3-11Q13-11 22-9.7L21-7 5-8.5Z') +
      (h
        ? plane(mixHex(skin, '#ffe4bd', 0.15), `M1 1L20 0Q13 ${h + 1} 5 ${h * .7}Z`) +
          plane(mixHex(iris, dark, .38), `M8-.3L15-.5 14 ${h * .75} 10 ${h} 8 ${h * .59}Z`) +
          plane(dark, 'M-1 1Q7-2.7 16-2L21-.4 11 .2 3 1.4Z')
        : plane(dark, 'M0 0Q9 3 20-1L16 1Q7 4 0 0Z')) +
      '</g>'
    );
  };
  const head =
    cut.back +
    plane(skin, 'M242 194L290 201 291 261 307 279 288 315 223 282 241 244Z') +
    plane(dusk, 'M241 208L293 223 290 261 275 252 248 233Z') +
    (swept
      ? plane(
          hair,
          'M231 196L267 202 245 252 232 262Q237 301 196 307L202 294 181 280Q200 278 208 256L186 259Q202 241 223 246L238 237Z',
        ) + plane('#7a3840', 'M220 238L239 246 234 253 216 245Z')
      : '') +
    plane(
      skin,
      'M220 157Q223 123 261 119Q301 119 309 151L312 168 310 193 307 201 307 216 296 236 281 237 247 221 238 214 225 215 214 205 214 192 225 190Z',
    ) +
    plane(halfTone, 'M237 194L256 201 247 205 253 221 240 213Z M247 218L282 234 297 233 296 236 281 237 247 221Z') +
    plane(dusk, 'M218 196L224 192 234 209 224 206Z M299 202L302 196 301 195 305 191 304 197Z') +
    plane(halfTone, 'M283 179L293 198 289 202 284 201Z') +
    plane(dusk, 'M284 201L293 198 289 203Z') +
    socket(false) +
    socket(true) +
    plane(mixHex(skin, ink, 0.55), 'M277 216Q287 214 295 214.6L294 216 286 215.9 278 217Z') +
    beardArt(o.beard,hair,skin);
  const fringe =
    (swept
      ? plane(
          hair,
          'M245 217Q224 214 213 205L214 216 192 207 195 191 178 193Q191 185 196 167L181 183Q181 156 207 143L187 144 206 132 231 119Q227 113 222 100Q248 110 271 103Q303 99 305 123L326 132Q321 165 350 174Q336 194 313 182L318 203 309 195 307 173 293 148 286 178 273 200 274 171 264 155 237 183 243 198 255 205 235 201Z',
        ) +
        plane(
          light,
          'M192 161Q224 153 260 118L277 116 246 148 219 164Z M222 181L271 130 281 125 277 148 270 141 250 161 251 155Z M288 121L308 136 320 170 304 156Z',
        ) +
        plane(
          dark,
          'M190 193L224 169 215 186 237 177 227 193 244 215 213 205 210 211Z M273 199L284 152 286 176Z',
        ) +
        (style === 2 ? plane(hair, 'M269 112Q267 92 248 88Q275 83 281 107L292 91 288 113Z') : '')
      : '');
  return (
    '<g class="rpg-head">' +
    project(head + `<g class="rpg-fringe">${fringe}${cut.front}</g>`) +
    o.eyewear +
    o.headgear +
    (o.halo
      ? project(
          plane(
            '#dfac73',
            'M217 123C119 106 223 58 337 81Q403 98 321 123C382 96 319 80 268 84C199 88 143 104 217 123Z',
          ) + plane('#cfa6d6', 'M273 31Q275 55 285 61Q275 67 274 92Q269 68 261 61Q270 56 273 31Z'),
        )
      : '') +
    '</g>'
  );
}

export function standing(o: Look) {
  const { coat, cloak, skin } = o;
  const trim = o.cape === 'frostcloak' ? '#d0dbe3' : gold;
  const fold = shadeHex(cloak, 0.65),
    edge = mixHex(cloak, '#cd8b99', 0.15);
  const seam = shadeHex(coat, 0.62),
    hand = o.glove ?? skin,
    knuckle = mixHex(hand, '#441e28', 0.4);
  const cape =
    plane(
      fold,
      'M147 365L385 333Q434 499 447 678L517 1056Q479 1106 392 1123L398 1086Q149 1114 77 1052L82 1010 18 965Q100 717 147 365Z',
    ) +
    plane(shadeHex(fold, 0.71), 'M166 389L317 396 410 1071 351 862 293 1089 143 1086 132 765 81 1025Z') +
    plane(
      cloak,
      'M130 381L210 369 156 749 124 651 105 908 18 965Q82 730 96 606ZM359 358Q412 356 429 578L490 920 518 1058 433 1045 385 633 405 789Z',
    ) +
    plane(edge, 'M46 873L117 543 93 777ZM405 500L478 897 424 737Z') +
    plane(trim, 'M18 965L28 933 98 882 96 897 31 946ZM427 1020L510 1035 518 1058 433 1043Z');
  const tunic =
    plane(
      coat,
      'M147 363L179 285 242 267 302 275 369 306 393 407 340 472 344 540 380 742 266 799 265 758 150 816 180 617 203 532 189 457Z',
    ) +
    plane(
      seam,
      'M173 395L237 396 203 514 252 489 217 533 196 545ZM323 374L345 477 339 516 309 488 293 514ZM205 551L264 546 267 753 204 772 241 618 185 755Z',
    ) +
    plane(mixHex(coat, '#c08872', 0.17), 'M204 518L307 371 335 358 263 488Z M282 583L320 668 282 624Z') +
    plane(gold, 'M150 816L153 798 267 741 266 758ZM266 799L262 559 272 561 279 775 377 728 380 742Z');
  const belt =
    plane('#442c2d', 'M201 523Q268 511 345 526L347 568 265 559 194 571Z') +
    plane(leather, 'M197 531L287 526 279 551 195 565Z') +
    plane('#b67e54', 'M289 517L328 519 333 526 329 569 286 566 284 557Z') +
    plane('#352329', 'M295 526L323 528 321 559 295 556 295 547 304 546 304 542 295 541Z') +
    plane('#36222a', 'M190 568L263 567 240 657 162 674 156 654Z') +
    plane(leather, 'M184 568L253 566 220 645 158 655Z') +
    plane('#754b3b', 'M193 563L254 562 236 594 178 597Z') +
    plane('#392629', 'M203 583L212 584 203 618 190 619Z') +
    plane(gold, 'M201 593L210 594 205 608 196 609Z');
  const collar =
    plane(seam, 'M217 310L232 251 275 262 292 295 301 263 328 253 319 339Z') +
    plane(gold, 'M231 252L276 262 292 302 271 268 230 259ZM327 255L309 268 301 308 315 273 327 262Z');
  const mantle =
    plane(
      cloak,
      'M111 474L124 392 166 357 178 307 197 280 247 281 332 308 357 289 395 319 403 376 418 390 429 502 355 447 337 350Q233 403 111 474Z',
    ) +
    plane(
      fold,
      'M112 467L171 390 328 330 213 347 169 353 183 315 219 309 327 329 270 352 181 409ZM347 335L396 326 403 376 373 352 425 471 358 439Z',
    ) +
    plane(edge, 'M178 307L201 284 253 290 327 320 223 303ZM126 397L176 367 313 337 192 378 132 422Z') +
    plane(trim, 'M110 471L337 338 345 347 113 487ZM347 342L356 337 365 441 429 492 430 507 352 451Z') +
    plane(ink, 'M322 323Q318 299 343 296Q367 296 374 326Q377 353 351 361Q328 358 322 323Z') +
    plane(trim, 'M320 315Q321 293 340 293Q363 292 371 322Q375 346 355 351Q329 353 320 315Z') +
    plane(fold, 'M327 314Q328 298 343 300Q359 303 364 323Q367 343 352 344Q334 343 327 314Z') +
    plane(trim, 'M341 304Q349 317 361 321Q351 325 352 339Q344 327 332 322Q342 317 341 304Z');
  const relaxed =
    plane(coat, 'M343 312Q392 319 398 372L407 497 397 548 405 686 372 704 340 559 346 521 327 423Z') +
    plane(
      seam,
      'M339 394L396 452 392 495 372 475 394 522 358 550 345 493Z M351 581L382 551 368 592 388 679 372 692Z',
    ) +
    plane(gold, 'M348 574Q370 551 397 550L398 573Q373 574 353 597ZM371 674L401 653 404 669 373 688Z') +
    plane(hand, 'M377 685L397 672 411 716 405 748 385 769 376 766 379 758 373 754 379 736 372 710Z') +
    plane(
      knuckle,
      'M392 705L400 727 394 746 378 758 387 739 385 719ZM393 757L403 741 406 723 405 746Z',
    ) +
    plane(shadeHex(hand, 0.72), 'M386 741L380 753 376 753Z M384 763L396 751 390 760Z');
  const raised =
    plane(coat, 'M183 303Q147 312 135 399L117 496 94 506 105 567 157 582 186 566 217 456Z') +
    plane(
      seam,
      'M140 416L193 397 162 490 187 521 153 506 112 500Z M118 547L179 564 204 511 181 578 125 583Z',
    ) +
    plane(gold, 'M126 502Q161 537 119 574L136 575Q174 541 138 503Z') +
    plane(knuckle, 'M106 507L116 543 94 568 72 536 84 481 112 489Z');
  const grip =
    plane(
      hand,
      'M66 506L83 484 108 493 112 508 103 511 111 523 108 532 110 539 85 554 76 544 73 532 68 523Z',
    ) +
    plane(
      knuckle,
      'M69 517L87 499 107 507 87 507Z M74 534L94 516 110 520 94 523Z M79 546L97 532 108 531 90 540Z',
    ) +
    plane(mixHex(hand, '#ffdc9b', 0.24), 'M101 489L113 485 116 509 109 502Z');
  const accents: Record<number, string> = {
    2: plane(gold, 'M217 310L274 437 330 329 275 449Z M274 431L288 450 273 475 259 448Z'),
    3:
      plane('#865146', 'M214 263L280 292 324 267 329 310 283 349 226 325 195 426 200 305Z') +
      plane('#603539', 'M217 300L286 325 324 290 285 344Z'),
    4: plane('#a34d53', 'M350 587L396 560 399 586 356 610Z'),
    5:
      plane(leather, 'M337 334L356 343 216 579 193 574Z') +
      plane(gold, 'M257 463L278 474 268 490 248 479Z'),
    7:
      plane('#6b7852', 'M229 368L209 324 220 348 241 330Z') +
      plane('#bd565a', 'M205 320L216 309 229 318 231 332 218 340 207 333Z'),
    8: plane('#d3ade8', 'M210 296L215 313 228 320 214 325 210 342 204 325 193 320 205 314Z'),
  };
  const crest =
    o.cape && o.badge
      ? `<g transform="translate(26.38 18.15) scale(.66)">${plane(fold, 'M-1.32 0Q-1.5-2 0-1.56Q1.52-1.35 1.25.55L.3 1.49Q-.77 1.46-1.32 0Z')}${o.badge}</g>`
      : '';
  const main = o.raised
    ? '<g class="rpg-grip" data-avatar-grip="" style="transform-origin:17px 24px"><g data-grip-part="palm">' +
      project(raised) +
      '</g><g data-grip-part="shaft">' +
      o.weapon +
      '</g><g data-grip-part="fingers">' +
      project(grip) +
      '</g></g>'
    : `<g transform="translate(45.81 .65) rotate(2) scale(-1 1)">${project(relaxed)}</g>`;
  return (
    '<g data-rpg-character="" transform="translate(-1.65 0) scale(1.07 1)" shape-rendering="geometricPrecision">' +
    (o.cape ? `<g class="rpg-cloak" data-cape="${o.cape}">${project(cape)}</g>` : '') +
    '<g data-rpg-grounded="">' +
    lowerBody(o.trousers, o.boot) +
    '</g><g class="rpg-breath">' +
    project(tunic) +
    o.details +
    project(belt) +
    (o.offhand ||
      project(relaxed + (o.ring ? plane(o.ring, 'M396 749L402 753 399 757 393 753Z') : ''))) +
    main +
    portrait(o) +
    project(collar + (o.cape ? mantle : '') + (accents[o.accessory] ?? '')) +
    crest +
    '</g></g>'
  );
}
