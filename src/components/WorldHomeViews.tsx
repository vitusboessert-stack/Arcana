import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, X } from 'lucide-react';
import { type AtmosphereOverride, type EstatePlaceId, type HeroSave } from '../types/arcana';
import { ATMOSPHERE_PRESETS, useAtmosphere } from '../engine/atmosphere';
import { COTTAGE_UPGRADES, estateProgress } from '../engine/estate';
import { getT } from '../i18n/translations';
import { EstateAmbience } from './EstateAmbience';
import { EstateRoom } from './EstateRoom';
import { HomeRoomIcon } from './PixelSprite';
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
  onRenameHome,
  onUpgradeCottage,
  onChangeAtmosphere,
  onBackToRealm,
}: {
  save: HeroSave;
  onRenameHome: (name: string) => void;
  onUpgradeCottage: (id: string) => void;
  onChangeAtmosphere?: (mode: AtmosphereOverride) => void;
  onBackToRealm: () => void;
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

  const activePlace = ESTATE_PLACES.find((place) => place.id === focusedRoom);
  const destination = ESTATE_PLACES.find((place) => place.id === enteringRoom);
  const selectedPlace = ESTATE_PLACES.find((place) => place.id === selectedRoom);
  const preview = selectedRoom ? estateProgress(save, selectedRoom) : null;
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
        {inRoom && <p>Oakage Estate</p>}
      </div>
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
      {selectedPlace && preview && createPortal(
        <div className="estate-preview-overlay" ref={previewOverlay}>
          <section className="estate-preview" id="estate-place-preview" aria-labelledby="estate-preview-title"
            data-entering={Boolean(enteringRoom)}>
            <div className="estate-preview-info">
              <svg className="estate-preview-art" viewBox={selectedPlace.crop} aria-hidden="true">
                <image href={estateArt} width="390" height="585" />
              </svg>
              <div className="min-w-0">
                <h2 id="estate-preview-title" ref={previewHeading} tabIndex={-1}>{isDe ? selectedPlace.de : selectedPlace.en}</h2>
                <p>{preview.label}: {preview.value}</p>
              </div>
              <button type="button" className="ui-icon-control ui-touch estate-preview-close"
                aria-label={t.close} onClick={closePreview} disabled={Boolean(enteringRoom)}><X size={17} /></button>
            </div>
            <div className="estate-preview-actions">
              <button type="button" className="estate-preview-enter" disabled={Boolean(enteringRoom)}
                onClick={() => setEnteringRoom(selectedPlace.id)}>{isDe ? 'Betreten' : 'Enter'}</button>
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
        <EstateRoom save={save} place={focusedRoom} />
      </div>
      {focusedRoom === 'living' && <section className="estate-room-inventory cottage-upgrade-options">
        <h2>{isDe ? 'Landhaus-Upgrades' : 'Cottage upgrades'}</h2>
        <p>{save.gold} Gold</p>
        <ul>
          {COTTAGE_UPGRADES.map(({ id, en, de, cost }) => {
            const installed = save.home.furniture.includes(id);
            return <li key={id}>
              <span>{isDe ? de : en}</span>
              <button type="button" disabled={installed || save.gold < cost} onClick={() => onUpgradeCottage(id)}>
                {installed ? (isDe ? 'Eingerichtet' : 'Installed') : `${cost} Gold`}
              </button>
            </li>;
          })}
        </ul>
      </section>}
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
