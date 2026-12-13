const path = (d: string, fill: string) => `<path d="${d}" fill="${fill}"/>`;

// Ordered by the existing appearance indices so owned backdrops keep their identity.
const regions = [
  { sky: '#7c819e', mist: '#a5a7b3', far: '#5d716c', near: '#506556', ground: '#6f775d',
    silhouette: 'M0 37 4 25 6 29 10 18 15 33 19 24 24 37 29 27 33 36 39 19 44 31 48 23V52H0Z',
    feature: 'M0 0H19L15 5 10 5 13 9 8 12 6 16 4 13 3 35 0 42ZM48 5 42 13 40 18 42 22 45 14 48 13Z' },
  { sky: '#abb4c1', mist: '#e7c6a5', far: '#a3a47e', near: '#8a935f', ground: '#aaa172',
    silhouette: 'M0 34Q8 30 16 37Q27 40 37 28Q42 24 48 26V50H0Z',
    feature: 'M0 53 7 47 17 45 20 47 15 49 9 51 9 54 3 57ZM32 40 33 34 35 32 37 33 39 35 38 40Z' },
  { sky: '#5e5878', mist: '#9282a2', far: '#594e68', near: '#504859', ground: '#776773',
    silhouette: 'M0 0H48V44H40V28Q24 6 8 28V44H0Z',
    feature: 'M4 35V26Q24 0 44 26V35L41 34V27Q24 6 7 27V34ZM3 12 7 9 10 12 7 17ZM39 13 42 9 45 13 42 17Z' },
  { sky: '#8c7d9d', mist: '#c4a0a9', far: '#75667f', near: '#777264', ground: '#96856e',
    silhouette: 'M0 37 12 30 20 35 28 28 36 34 42 27 48 28V53H0Z',
    feature: 'M4 42V25L11 23 14 25 18 26 21 32V42H18V33L15 29 10 29 8 33V42ZM35 40V24L39 22 42 25V41Z' },
  { sky: '#93a4ba', mist: '#e0dae0', far: '#778aa8', near: '#8f9fa9', ground: '#b8b9bb',
    silhouette: 'M0 35 9 21 14 28 23 15 31 28 36 23 48 36V52H0Z',
    feature: 'M8 22 9 21 14 28 23 15 29 25 25 24 23 20 19 25 16 28 14 28ZM0 42 5 28 10 42 7 41 6 44H4V41ZM39 44 43 29 48 43 45 42 44 46 42 46 42 42Z' },
  { sky: '#424363', mist: '#8280a6', far: '#575a76', near: '#56576f', ground: '#706981',
    silhouette: 'M0 43 8 34 17 39 28 32 39 34 48 29V53H0Z',
    feature: 'M1 43V26L5 22 11 22 16 25 18 30V42H15V31L12 27H8L5 31V43ZM37 39V22L40 19 44 21V39Z' },
  { sky: '#8faeb8', mist: '#d3c7b2', far: '#6b8b87', near: '#648587', ground: '#848f79',
    silhouette: 'M0 42 3 35 9 36 9 29 14 23 20 29 20 36 31 38 38 36 48 39V52H0Z',
    feature: 'M8 33 14 24 20 31 18 31 18 35H16V32H13V35H10V32ZM30 42 35 36 40 36 47 43 45 45 38 40H36L33 44Z' },
  { sky: '#806b7e', mist: '#d09c85', far: '#745765', near: '#6f534c', ground: '#84685d',
    silhouette: 'M0 32 7 25 11 33 19 22 23 32 32 27 40 34 48 21V52H0Z',
    feature: 'M0 44 4 34 7 32 7 26 11 22 15 23 15 31 19 34 22 44 18 46 15 39H10L7 46ZM38 45 39 38 44 34 48 38V45Z' },
  { sky: '#8292b4', mist: '#dac1c1', far: '#6f809e', near: '#78818e', ground: '#9a9392',
    silhouette: 'M0 40 9 37 14 30 22 31 32 26 37 21 45 22 48 18V51H0Z',
    feature: 'M29 36 32 32V23L34 17 36 23V31L39 30V18L42 11 45 18V27L48 25V38ZM4 42V30L7 24 10 30V41Z' },
  { sky: '#77739e', mist: '#c6a2bb', far: '#716689', near: '#69727e', ground: '#8b8295',
    silhouette: 'M0 35 10 38 17 33 24 35 29 30 38 33 48 26V53H0Z',
    feature: 'M4 27 7 19 11 13 13 22 19 24 13 29 8 30ZM35 38 38 30 44 25 47 29 45 35 40 39Z' },
] as const;

export function paintRegionalBackdrop(index: number) {
  const { sky, mist, far, near, ground, silhouette, feature } = regions[index] ?? regions[0];
  const stone = ['#43544e', '#68724c', '#a098b1', '#a6948a', '#dddbe2', '#8d849e', '#bd9a7e', '#bb7e60', '#b6aab0', '#a98bb8'][index] ?? '#43544e';
  const phaseDetail = index === 5 || index === 9
    ? '<circle cx="36" cy="12" r="4.3" fill="#dacece"/><circle cx="38" cy="10.9" r="3.6" fill="' + sky + '"/>'
    : path('M17 16Q25 12 30 13L42 9 36 13 29 16ZM4 23 10 20 16 21 22 25Z', mist);
  const trail = index === 6 ? '#a7b8b6' : index === 7 ? '#b98065' : '#b5a091';
  return `<g data-avatar-backdrop="${index}">` +
    path('M0 0H48V64H0Z', sky) +
    path('M0 27Q10 19 20 26Q33 28 48 20V46H0Z', mist) + phaseDetail +
    path(silhouette, far) +
    path('M0 36.55Q8 32.7 16 35Q21 36 26 34.9Q21 38 14 37.25Q6 35.8 0 39ZM28.5 33.25Q37.65 31.8 48 26.6V28.25Q39 33.25 34.1 33.65Z', near) +
    path('M0 43Q14 39 24 43Q36 39 48 36V64H0Z', near) +
    path('M0 53 11 46 22 48 32 44 48 46V64H0Z', ground) +
    path('M48 44 38 47 27 49 33 52 24 55 18 59 12 59 16 55 26 52 22 49 34 47 43 43Z', trail) +
    path('M0 47.4 5.6 45.1 11.35 44.9 13.85 46.15 7.3 46.5 2.75 48.45ZM36 47.1 40.8 45.7 45.25 44.95 48 45.45V46.5L43.3 46.25 39.35 47.75Z', near) +
    path(feature, stone) +
    path('M0 55.25 3.2 53.9 5.65 54.35 8.25 56.2 4.8 56.65 2.7 55.95 0 57.6ZM39.3 55.05 42.1 52.95 46.8 52.55 48 53.25 46.6 54.5 43.1 54.3 41.4 55.8Z', far) +
    path('M0 59 7 55 13 57 16 64H0ZM34 64 41 56 48 54V64Z', near) +
    path('M11 59 21 56 30 58 34 61 29 64H14Z', stone) +
    path('M11 59 21 56 30 58 34 61 26 62 16 61Z', trail) +
    path('M0 62.65 2.1 58.4 2.35 60.9 3.8 58.85 4.15 61.25 7.5 60.6 6.4 64H0ZM39.25 64 41.55 61.15 41.8 62.2 43.4 58.85 43.95 61.55 48 58.6V64Z', far) +
    path('M2.1 57.9 3 57.15 3.2 57.85 4.35 57.7 3.75 58.7 3.05 58.65ZM43.25 58.55 44.1 57.7 44.65 58.38 45.8 57.95 45.55 59.03 44.5 59.45Z', mist) +
    '</g>';
}
