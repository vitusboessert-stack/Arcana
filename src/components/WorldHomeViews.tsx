import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, X } from 'lucide-react';
import { HOME_MASTERWORKS, type AtmosphereOverride, type EstatePlaceId, type HeroSave, type HomeRoomId } from '../types/arcana';
import { ATMOSPHERE_PRESETS, useAtmosphere } from '../engine/atmosphere';
import { ESTATE_IDS, ESTATE_MAX_LEVEL, estateCozy, estateEffect, estateLevel, estateMastery, estateUpgrade, type EstateEdit } from '../engine/estate';
import { getDiscountedCost, getHomeMasterworkProgress, getNextAscensionCost } from '../engine/game';
import { getT } from '../i18n/translations';
import { EstateAmbience } from './EstateAmbience';
import { EstateRoom } from './EstateRoom';
import { HomeRoomIcon } from './PixelSprite';
import { RewardValue } from './RewardIcons';
import estateArt from '../assets/scenes/home-estate.webp';

const ESTATE_PLACES = [
  { id: 'living', en: 'Cottage', de: 'Landhaus', x: 70, y: 26, crop: '207 30 142 110',
    outline: 'M213 100V85H225V67H242V54H262V48H300V34H323V53H332V72H344V101H335V125H320V135H218V123H213Z' },
  { id: 'library', en: 'Library', de: 'Bibliothek', x: 26, y: 48, crop: '15 149 168 120',
    outline: 'M19 258V199H30V187H48V173H61V177H80V163H91V153H111V163H124V176H139V165H151V176H158V187H170V199H177V259H149V265H41V259Z' },
  { id: 'garden', en: 'Greenhouse', de: 'Gewächshaus', x: 75, y: 52, crop: '228 178 140 113',
    outline: 'M232 282V256H239V228H247V215H257V207H269V197H282V186H289V179H297V187H306V195H321V205H338V217H349V228H355V255H363V281H346V287H237Z' },
  { id: 'training', en: 'Training Yard', de: 'Trainingsplatz', x: 28, y: 72, crop: '16 299 179 110',
    outline: 'M22 382V353H32V335H44V326H46V303H71V318H78V332H118V322H142V302H167V329H178V345H187V379H175V395H157V403H44V396H31V387Z' },
  { id: 'basement', en: 'Astral Sanctuary', de: 'Astralheiligtum', x: 73, y: 81, crop: '202 324 162 133',
    outline: 'M207 440V413H220V391H226V357H242V344H254V332H266V325H294V332H308V344H321V359H332V379H345V389H358V431H350V445H328V453H225V446H207Z' },
] as const;

export function HomeSection({
  save,
  onUpgradeRoom,
  onBuyFurniture,
  onBuyMasterwork,
  onAscendHome,
  onRenameHome,
  onChangeAtmosphere,
  onBackToRealm,
  onEditEstate,
}: {
  save: HeroSave;
  onUpgradeRoom: (roomId: HomeRoomId) => void;
  onBuyFurniture: (id: string) => void;
  onBuyMasterwork?: (id: string) => void;
  onAscendHome?: () => void;
  onRenameHome: (name: string) => void;
  onChangeAtmosphere?: (mode: AtmosphereOverride) => void;
  onBackToRealm: () => void;
  onEditEstate: (edit: EstateEdit) => boolean;
}) {
  const t = getT(save.language);
  const isDe = save.language === 'de';
  const atmos = useAtmosphere(save.atmosphereMode || 'auto');
  const [inRoom, setInRoom] = useState(false);
  const [focusedRoom, setFocusedRoom] = useState<EstatePlaceId>('living');
  const [enteringRoom, setEnteringRoom] = useState<EstatePlaceId | null>(null);
  const [selectedRoom, setSelectedRoom] = useState<EstatePlaceId | null>(null);
  const previewHeading = useRef<HTMLHeadingElement>(null);
  const previewOverlay = useRef<HTMLDivElement>(null);
  const placeTrigger = useRef<HTMLButtonElement>(null);
  const estateHeading = useRef<HTMLHeadingElement>(null);
  const returnFocus = useRef(false);

  useEffect(() => {
    if (!enteringRoom) return;
    const finish = () => {
      setFocusedRoom(enteringRoom);
      setEnteringRoom(null);
      setSelectedRoom(null);
      returnFocus.current = true;
      setInRoom(true);
    };
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      finish();
      return;
    }
    const timer = window.setTimeout(finish, 340);
    return () => window.clearTimeout(timer);
  }, [enteringRoom]);

  useEffect(() => {
    if (!returnFocus.current) return;
    returnFocus.current = false;
    const scroller = estateHeading.current?.closest('.game-scroll');
    if (scroller) scroller.scrollTop = 0;
    window.scrollTo({ top: 0, behavior: 'instant' });
    estateHeading.current?.focus({ preventScroll: true });
  }, [inRoom]);
  useLayoutEffect(() => {
    const overlay = previewOverlay.current;
    if (!selectedRoom || !overlay) return;

    const dock = document.querySelector<HTMLElement>('.pixel-dock');
    const viewport = window.visualViewport;
    const positionSheet = () => {
      const viewportBottom = (viewport?.offsetTop ?? 0) + (viewport?.height ?? window.innerHeight);
      const dockTop = dock?.getBoundingClientRect().top || viewportBottom;
      overlay.style.height = `${Math.min(viewportBottom, dockTop)}px`;
    };

    positionSheet();
    previewHeading.current?.focus({ preventScroll: true });
    const observer = new ResizeObserver(positionSheet);
    if (dock) observer.observe(dock);
    viewport?.addEventListener('resize', positionSheet);
    viewport?.addEventListener('scroll', positionSheet);
    window.addEventListener('resize', positionSheet);
    return () => {
      observer.disconnect();
      viewport?.removeEventListener('resize', positionSheet);
      viewport?.removeEventListener('scroll', positionSheet);
      window.removeEventListener('resize', positionSheet);
    };
  }, [selectedRoom]);

  const totalLevels = ESTATE_IDS.reduce((sum, id) => sum + estateLevel(save, id), 0);
  const activePlace = ESTATE_PLACES.find((place) => place.id === focusedRoom);
  const destination = ESTATE_PLACES.find((place) => place.id === enteringRoom);
  const selectedPlace = ESTATE_PLACES.find((place) => place.id === selectedRoom);
  const previewUpgrade = selectedRoom ? estateUpgrade(save, selectedRoom) : null;
  const roomUpgrade = estateUpgrade(save, focusedRoom);
  const mastery = estateMastery(save, focusedRoom);
  const prest = getHomeMasterworkProgress(save);
  const prestigeCost = getNextAscensionCost(prest.ascensionLevel);
  const closePreview = () => {
    setSelectedRoom(null);
    placeTrigger.current?.focus({ preventScroll: true });
  };
  const cottageName = save.home.houseName;
  const customCottage = cottageName !== 'Oakage Estate' && cottageName !== 'Oakhearth Cottage';
  const placeName = focusedRoom === 'living' && customCottage ? cottageName
    : activePlace ? (isDe ? activePlace.de : activePlace.en) : 'Oakage Estate';
  const backLabel = inRoom ? (isDe ? 'Zur Gutskarte' : 'Back to estate map')
    : selectedRoom ? t.close : t.backToRealm;
  const header = (
    <header className="page-top-bar estate-header">
      <button type="button" className="ui-icon-control ui-touch" aria-label={backLabel} disabled={Boolean(enteringRoom)} onClick={() => {
        if (!inRoom) {
          if (selectedRoom) closePreview();
          else onBackToRealm();
          return;
        }
        returnFocus.current = true;
        setInRoom(false);
      }}>
        <ChevronLeft size={20} />
      </button>
      {inRoom && <HomeRoomIcon id={focusedRoom} className="estate-room-icon" />}
      <div className="min-w-0 flex-1">
        <h1 ref={estateHeading} tabIndex={-1}>{inRoom ? placeName : 'Oakage Estate'}</h1>
        <p>{inRoom ? 'Oakage Estate' : (isDe ? `Gesamtstufe ${totalLevels} / ${ESTATE_IDS.length * ESTATE_MAX_LEVEL}` : `Total level ${totalLevels} / ${ESTATE_IDS.length * ESTATE_MAX_LEVEL}`)}</p>
      </div>
      {inRoom && <span className="estate-level">Lv. {roomUpgrade.level}</span>}
    </header>
  );

  if (!inRoom) return (
    <section className="estate-overview" onKeyDown={(event) => {
      if (event.key === 'Escape' && selectedPlace && !enteringRoom) {
        event.preventDefault();
        closePreview();
      }
    }}>
      {header}
      <div className="estate-map" data-entering={Boolean(destination)} style={{
        transformOrigin: destination ? `${destination.x}% ${destination.y}%` : undefined,
      }}>
        <EstateAmbience art={estateArt} atmosphere={atmos} />
        {selectedPlace && (
          <svg className="estate-selection" viewBox="0 0 390 585" preserveAspectRatio="none" aria-hidden="true">
            <path d={selectedPlace.outline} />
          </svg>
        )}
        {ESTATE_PLACES.map((place) => (
          <button key={place.id} type="button" className="estate-place"
            style={{ left: `${place.x}%`, top: `${place.y}%` }}
            aria-expanded={selectedRoom === place.id}
            aria-controls={selectedRoom === place.id ? 'estate-place-preview' : undefined}
            disabled={Boolean(enteringRoom)} onClick={(event) => {
              if (selectedRoom === place.id) closePreview();
              else {
                placeTrigger.current = event.currentTarget;
                setSelectedRoom(place.id);
              }
            }}>
            <span>
              <HomeRoomIcon id={place.id} className="estate-place-icon" />
              {isDe ? place.de : place.en}
            </span>
          </button>
        ))}
      </div>
      {selectedPlace && previewUpgrade && createPortal(
        <div className="estate-preview-overlay" ref={previewOverlay}>
          <section className="estate-preview" id="estate-place-preview" aria-labelledby="estate-preview-title"
            data-entering={Boolean(enteringRoom)}>
            <div className="estate-preview-info">
              <svg className="estate-preview-art" viewBox={selectedPlace.crop} aria-hidden="true">
                <image href={estateArt} width="390" height="585" />
              </svg>
              <div className="min-w-0">
                <h2 id="estate-preview-title" ref={previewHeading} tabIndex={-1}>{isDe ? selectedPlace.de : selectedPlace.en}</h2>
                <span className="estate-preview-level">Lv. {previewUpgrade.level} / {ESTATE_MAX_LEVEL} · Cozy {estateCozy(save, selectedPlace.id)} · Mastery {estateMastery(save, selectedPlace.id)}</span>
                <p>{estateEffect(selectedPlace.id, previewUpgrade.level, isDe)}</p>
              </div>
              <button type="button" className="ui-icon-control ui-touch estate-preview-close"
                aria-label={t.close} onClick={closePreview} disabled={Boolean(enteringRoom)}><X size={17} /></button>
            </div>
            <div className="estate-preview-actions">
              <button type="button" className="estate-preview-enter" disabled={Boolean(enteringRoom)}
                onClick={() => setEnteringRoom(selectedPlace.id)}>{isDe ? 'Betreten' : 'Enter'}</button>
              <button type="button" disabled={Boolean(enteringRoom) || previewUpgrade.level >= ESTATE_MAX_LEVEL || save.gold < previewUpgrade.cost || estateMastery(save, selectedPlace.id) < previewUpgrade.mastery}
                onClick={() => onUpgradeRoom(selectedPlace.id)}>
                {previewUpgrade.level >= ESTATE_MAX_LEVEL ? (isDe ? 'Max. Stufe' : 'Max level') : <>
                  {estateMastery(save, selectedPlace.id) < previewUpgrade.mastery ? <span>Mastery {previewUpgrade.mastery}</span> : <>
                    <span>{isDe ? 'Aufwerten' : 'Upgrade'}</span>
                    <RewardValue kind="gold" value={previewUpgrade.cost} iconClassName="h-3.5 w-3.5" />
                  </>}
                </>}
              </button>
            </div>
          </section>
        </div>,
        document.body,
      )}
    </section>
  );

  return (
    <div className="estate-interior space-y-4">
      {header}
      <div className="estate-room-panel">
        <EstateRoom save={save} place={focusedRoom} onEdit={onEditEstate} onBuy={onBuyFurniture} />
        {roomUpgrade.level < ESTATE_MAX_LEVEL && (
          <button type="button" className="estate-place-upgrade"
            disabled={save.gold < roomUpgrade.cost || mastery < roomUpgrade.mastery}
            onClick={() => onUpgradeRoom(focusedRoom)}>
            {mastery < roomUpgrade.mastery ? `Mastery ${roomUpgrade.mastery}` : <>
              <span>{isDe ? 'Aufwerten' : 'Upgrade'} · Lv. {roomUpgrade.level + 1}</span>
              <RewardValue kind="gold" value={roomUpgrade.cost} />
            </>}
          </button>
        )}
      </div>
      {focusedRoom === 'basement' && <details className="estate-room-inventory">
        <summary>{isDe ? 'Meisterwerke und Aufstieg' : 'Masterworks & Ascension'} · {prest.ascensionLevel}</summary>
        {!prest.baseComplete && <p>{isDe ? 'Bringe alle fünf Orte auf Stufe 5 und erwirb die acht klassischen Möbelstücke.' : 'Reach level 5 in all five places and acquire the eight original furnishings.'}</p>}
        {HOME_MASTERWORKS.map((item) => {
          const owned = save.home.masterworks?.includes(item.id);
          const cost = getDiscountedCost(save, item.cost);
          return <div key={item.id} className="estate-masterwork">
            <div><strong>{isDe ? item.nameDe : item.name}</strong><p>{isDe ? item.descDe : item.desc}</p></div>
            <button type="button" disabled={owned || !prest.baseComplete || save.gold < cost} onClick={() => onBuyMasterwork?.(item.id)}>
              {owned ? (isDe ? 'Besitzt du' : 'Owned') : <RewardValue kind="gold" value={cost} />}
            </button>
          </div>;
        })}
        {onAscendHome && <button className="estate-place-upgrade" type="button" disabled={!prest.baseComplete || !prest.allMasterworksDone || save.gold < prestigeCost} onClick={onAscendHome}>
          {isDe ? 'Aufsteigen' : 'Ascend'} · <RewardValue kind="gold" value={prestigeCost} />
        </button>}
      </details>}
      <details className="estate-room-inventory">
        <summary>{isDe ? 'Ortsoptionen' : 'Place settings'}</summary>
        {focusedRoom === 'living' && <form className="estate-room-book-form" onSubmit={(event) => {
          event.preventDefault();
          const name = new FormData(event.currentTarget).get('cottage');
          if (typeof name === 'string' && name.trim()) onRenameHome(name);
        }}>
          <input name="cottage" aria-label={isDe ? 'Name des Landhauses' : 'Cottage name'}
            defaultValue={save.home.houseName === 'Oakage Estate' || save.home.houseName === 'Oakhearth Cottage' ? '' : save.home.houseName}
            maxLength={35} placeholder={isDe ? 'Name des Landhauses' : 'Cottage name'} />
          <button type="submit">{isDe ? 'Speichern' : 'Save'}</button>
        </form>}
        {onChangeAtmosphere && <div className="estate-room-tools">
          {ATMOSPHERE_PRESETS.map((preset) => <button key={preset.id} type="button"
            aria-pressed={preset.id === (save.atmosphereMode ?? 'auto')} onClick={() => onChangeAtmosphere(preset.id)}>
            {isDe ? preset.labelDe : preset.labelEn}
          </button>)}
        </div>}
      </details>
    </div>
  );
}
