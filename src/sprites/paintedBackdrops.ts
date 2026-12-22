import moonmist from '../assets/images/arcana_character_meadow_1797179056363.webp';
import sunMeadow from '../assets/images/avatar-sunMeadow.webp';
import arcaneHall from '../assets/images/avatar-arcaneHall.webp';
import twilightRuins from '../assets/images/avatar-twilightRuins.webp';
import frostGarden from '../assets/images/avatar-frostGarden.webp';
import moonlitRuins from '../assets/images/avatar-moonlitRuins.webp';
import glasswater from '../assets/images/avatar-glasswater.webp';
import emberglass from '../assets/images/avatar-emberglass.webp';
import silverCitadel from '../assets/images/avatar-silverCitadel.webp';
import dreamersRefuge from '../assets/images/avatar-dreamersRefuge.webp';

const landscapes = [moonmist, sunMeadow, arcaneHall, twilightRuins, frostGarden, moonlitRuins, glasswater, emberglass, silverCitadel, dreamersRefuge];

export function avatarLandscape(index = 0) {
  return landscapes[index] ?? moonmist;
}

export function paintRegionalBackdrop(index: number) {
  return `<image href="${avatarLandscape(index)}" width="48" height="64" preserveAspectRatio="xMidYMid slice"/>`;
}
