import { useId } from 'react';
import { ITEMS, PALETTES, normalizeAvatarHair, type HeroSave } from '../types/arcana';
import { mixHex, shadeHex } from '../sprites/PixelGrid';
import { paintWornHead } from '../sprites/paintedArt';

const capes = { Mage: '#443652', Knight: '#62444d', Healer: '#75806b', Rogue: '#494452', Bowman: '#606749' };

export function CampSeatedAvatar({ save }: { save: HeroSave }) {
  const { avatar, className } = save;
  const skin = PALETTES.skin[avatar.skin] ?? PALETTES.skin[0];
  const litSkin = mixHex(skin, '#ffd2a1', .25);
  const hair = PALETTES.hair[avatar.hairColor] ?? PALETTES.hair[0];
  const haircut = normalizeAvatarHair(avatar.hair);
  const longHair = [5, 7, 16, 17, 18].includes(haircut);
  const loadout = save.costumeMode ? save.costume : save.equipped;
  const headgear = ITEMS.find(item => item.id === loadout?.Head)?.sprite;
  const weave = useId();
  const cape = capes[className];
  const capeShadow = shadeHex(cape, .69);
  const trim = mixHex(cape, '#b8a6c4', .39);

  return (
    <svg className="block h-full w-full" viewBox="245 710 333 405" aria-hidden="true">
      {/* Weight and lower body stay planted on the log during the idle motion. */}
      <path d="M365 1009Q426 995 474 1009L549 1034Q492 1035 447 1026L371 1031Z" fill="#221b25" opacity=".27" />
      <path d="M402 931Q438 903 492 887Q515 886 529 913L530 953 503 977 478 951Q453 1001 411 1015L380 1001Z" fill="#22202a" />
      <path d="M407 984Q438 943 482 907Q507 893 519 917Q528 936 522 957L494 973 489 947Q463 999 434 1017L403 1021Z" fill="#302b37" />
      <path d="M477 920Q493 905 509 914Q518 923 519 936L511 952 491 958 490 943 469 964Z" fill="#3c3542" />
      <path d="M489 961L520 952 529 978 504 989 495 979Z" fill="#827181" />
      <path d="M495 983L530 971 537 993 531 1004 540 1013 558 1017Q569 1020 570 1030L563 1037 534 1031 511 1017 502 1001Z" fill="#28252e" />
      <path d="M497 986L530 976 534 993 509 1005Z" fill="#37313d" />
      <path d="M531 1014L549 1019 562 1021 566 1027 549 1027Z" fill="#38303b" />
      <path d="M405 971L440 969 446 938 451 939 447 988 399 993Z" fill={trim} />

      {/* The cloak and shoulder move together, with the forearm supported by the knee. */}
      <g className="camp-seated-sway">
        <path d="M352 856Q385 841 431 847Q451 863 440 898L423 974 398 1042 395 1110 359 1077 331 1061 302 1085 281 1065 251 1068 283 1027 316 946Z" fill={capeShadow} />
        <defs>
          <linearGradient id={weave} x2="1" y2=".35">
            <stop stopColor={capeShadow} />
            <stop offset=".55" stopColor={cape} />
            <stop offset="1" stopColor={mixHex(cape, '#efa968', .24)} />
          </linearGradient>
        </defs>
        <path d="M353 860Q392 851 430 850L414 919 401 979 379 1043 339 1051 310 1037 281 1051 301 1017 327 947Z" fill={`url(#${weave})`} />
        <path d="M405 876L429 853 440 876 420 973 405 1026 398 1065 395 1110 359 1077 331 1061 302 1085 281 1065 251 1068 272 1038 291 1045 314 1026 342 1048 371 1032 391 971Z" fill={trim} />
        <path d="M329 981L362 889 386 875 369 940 350 981 335 1027 314 1026Z" fill={mixHex(cape, '#78648b', .27)} />
        <path d="M353 863Q370 907 396 878L364 937 323 1007Z" fill={capeShadow} opacity=".55" />
        <path d="M405 885Q392 970 367 1030L388 975Z" fill={trim} opacity=".65" />
        <path d="M270 1053L289 1056 313 1037 340 1058 367 1044 390 1087M396 1014Q419 935 424 873" fill="none" stroke="#d5ad85" strokeWidth="2.2" opacity=".76" />
        <path d="M381 911L378 929 390 936 376 944 368 963 367 944 356 938 371 931Z" fill="#c19d86" />
        <path d="M381 911L378 929 390 936 373 937 368 963Z" fill="#ffe1ac" />
        <path d="M290 1054L303 1043 319 1055 306 1066Z" fill={capeShadow} />
        <path d="M419 795L453 784 451 817 446 829 454 848 416 853 384 837 406 821Z" fill={litSkin} />
        {haircut !== 14 && <>
          <path d={longHair
            ? 'M372 779L385 767 396 756 420 750 443 752 465 769 455 790 445 802 443 824 433 843 420 836 402 845 385 828 385 806 376 794Z'
            : 'M372 779L384 768 392 758 412 750 435 751 449 758 460 757 455 766 465 774 455 779 459 787 448 789 438 802 428 816 410 823 395 821 388 808 378 798 381 792 372 786Z'} fill={hair} />
          <path d="M375 778L386 769 394 758 414 751 434 752 449 759 459 769 443 767 431 760 413 766 400 776 384 781Z" fill={mixHex(hair, '#777083', .22)} />
          <path d="M378 791L392 795 410 787 431 777 448 779 447 790 434 802 427 815 410 823 396 820 389 808Z" fill={shadeHex(hair, .78)} />
          <path d="M380 786Q400 784 415 768Q425 761 439 767Q427 767 420 778L395 795 402 783Z" fill={mixHex(hair, '#aa8c9c', .19)} />
          <path d="M393 758Q425 741 451 762L461 773 442 762Q421 751 393 758Z" fill={mixHex(hair, '#ffbd84', .44)} />
        </>}
        {(!headgear || headgear === 'halo') ? <g fill="#eac493" stroke="#eac493">
          <ellipse cx="429" cy="739" rx="36" ry="7" fill="none" strokeWidth="3" />
          <path d="M431 715Q432 730 439 735Q432 740 431 753Q429 741 421 736Q429 730 431 715Z" stroke="none" />
        </g> : <g transform="translate(357 717) scale(3)" dangerouslySetInnerHTML={{ __html: paintWornHead(headgear) }} />}
        <path d="M359 848L371 829 398 821 422 824 449 837 459 854 440 871 410 880 378 873Z" fill={capeShadow} />
        <path d="M346 845L361 835 368 847 382 857 411 848 437 840 453 844 458 854 431 858 400 876 370 892 357 873Z" fill={trim} />
        <path d="M346 846L361 859 370 868 396 860 437 844 453 844 430 854 400 868 369 882Z" fill={mixHex(trim, '#c6b6d2', .2)} />
        <path d="M350 851L369 883Q421 853 452 849" fill="none" stroke="#e9bb91" strokeWidth="2.4" />
        <path d="M443 853Q459 852 470 860L491 874 487 890Q483 901 474 907L460 902Q450 915 431 929L435 890 428 876Z" fill="#332d3e" />
        <path d="M478 867L491 874 487 890Q483 901 474 907L467 904Q478 889 478 867Z" fill="#272430" />
        <path d="M488 876L502 882Q513 888 513 897Q509 908 495 910L476 908 484 896Z" fill={litSkin} />
        <path d="M488 877L502 882Q511 887 512 894L503 892 486 884Z" fill={mixHex(litSkin, '#ffe0b9', .36)} />
        <path d="M506 901L515 891 524 900 531 918 527 930 518 919 515 909Z" fill="#24222c" />
      </g>
    </svg>
  );
}
