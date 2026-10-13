import React, { useState, useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
const ORANGE = '#F47C20';
const NAVY = '#16324F';

const buses = [
  {
    id: 'D1',
    from: 'Gare Meknès-Ville',
    to: 'Place El Hedim',
    eta: 5,
    occupancy: 'medium',
    stops: [
      'Gare Meknès-Ville',
      'Hamria',
      'Place Administrative',
      'Place El Hedim',
    ],
  },
  {
    id: 'D2',
    from: 'Marjane Meknès',
    to: 'Hamria',
    eta: 8,
    occupancy: 'low',
    stops: ['Marjane Meknès', 'Place Administrative', 'Hamria'],
  },
  {
    id: 'D3',
    from: 'ENSAM Meknès',
    to: 'Bab Mansour',
    eta: 12,
    occupancy: 'high',
    stops: ['ENSAM Meknès', 'Hamria', 'Place El Hedim', 'Bab Mansour'],
  },
];

const translations = {
  fr: {
    hello: 'Bonjour ! 👋',
    heading: 'Où allez-vous aujourd’hui ?',
    sub: 'Vos déplacements à Meknès, en toute simplicité.',
    search: 'Rechercher une ligne ou un arrêt...',
    hero: 'Votre bus, en un regard.',
    heroSub: 'Suivez vos déplacements et gagnez du temps.',
    viewMap: 'Explorer la carte',
    nearby: 'Bus à proximité',
    favorites: 'Mes favoris',
    seeAll: 'Voir tout',
    arrives: 'Arrive dans',
    minutes: 'min',
    occupancy: 'Occupation',
    low: 'Faible',
    medium: 'Modérée',
    high: 'Élevée',
    home: 'Accueil',
    map: 'Carte',
    routes: 'Trajets',
    fav: 'Favoris',
    profile: 'Profil',
    demo: 'Mode démo · Données simulées',
    from: 'Départ',
    to: 'Destination',
    plan: 'Planifier mon trajet',
    find: 'Rechercher',
    result: 'Itinéraire recommandé',
    stops: 'Arrêts',
    empty: 'Aucun favori pour le moment.',
    addFav: 'Ajouter aux favoris',
    removeFav: 'Retirer des favoris',
    selectBus: 'Sélectionnez une ligne',
    mapComing: 'Carte interactive de Meknès',
    mapInfo: 'La carte géographique sera ajoutée dans la prochaine étape.',
    profileTitle: 'Bienvenue sur WIJHATI',
    about: 'Votre compagnon de mobilité urbaine à Meknès.',
    language: 'Langue',
    unsupported: 'Choisissez deux arrêts différents.',
    noResults: 'Aucun résultat.',
  },
  ar: {
    hello: 'مرحباً! 👋',
    heading: 'إلى أين تريد الذهاب اليوم؟',
    sub: 'تنقلاتك في مكناس بكل سهولة.',
    search: 'ابحث عن خط أو محطة...',
    hero: 'حافلتك أمام عينيك.',
    heroSub: 'تابع رحلتك ووفر وقتك.',
    viewMap: 'استكشف الخريطة',
    nearby: 'الحافلات القريبة',
    favorites: 'المفضلة',
    seeAll: 'عرض الكل',
    arrives: 'تصل خلال',
    minutes: 'دقائق',
    occupancy: 'الازدحام',
    low: 'منخفض',
    medium: 'متوسط',
    high: 'مرتفع',
    home: 'الرئيسية',
    map: 'الخريطة',
    routes: 'الرحلات',
    fav: 'المفضلة',
    profile: 'الملف',
    demo: 'وضع تجريبي · بيانات افتراضية',
    from: 'الانطلاق',
    to: 'الوجهة',
    plan: 'خطط لرحلتك',
    find: 'بحث',
    result: 'المسار المقترح',
    stops: 'المحطات',
    empty: 'لا توجد مفضلات حالياً.',
    addFav: 'أضف للمفضلة',
    removeFav: 'إزالة من المفضلة',
    selectBus: 'اختر خطاً',
    mapComing: 'خريطة مكناس التفاعلية',
    mapInfo: 'سنضيف الخريطة الجغرافية في المرحلة القادمة.',
    profileTitle: 'مرحباً بك في وجهتي',
    about: 'رفيقك للتنقل الحضري في مكناس.',
    language: 'اللغة',
    unsupported: 'اختر محطتين مختلفتين.',
    noResults: 'لا توجد نتائج.',
  },
};

const css = `
* { box-sizing: border-box; }
body { margin: 0; background: #e9edf1; font-family: Inter, 'Segoe UI', Tahoma, Arial, sans-serif; color: #16324F; }
button, input, select { font: inherit; }
button { cursor: pointer; }
.phone { width: 100%; max-width: 440px; min-height: 100dvh; margin: auto; background: #F5F7FA; position: relative; padding-bottom: 92px; box-shadow: 0 0 35px #16324f12; }
.header { background: white; padding: 25px 22px 18px; border-bottom: 1px solid #edf0f3; }
.brand { display: flex; align-items: center; gap: 10px; }
.logo { background: #F47C20; width: 43px; height: 43px; border-radius: 14px; display: grid; place-items: center; color: white; font-size: 24px; }
.brandname { font-size: 21px; font-weight: 900; letter-spacing: -1px; }
.tagline { font-size: 10px; color: #87909b; }
.lang { background: #fff4eb; color: #b95008; border: 0; border-radius: 12px; padding: 10px 12px; font-weight: 800; }
.content { padding: 22px 20px; }
.muted { color: #7e8995; font-size: 13px; }
h1 { font-size: 27px; margin: 8px 0; letter-spacing: -.7px; }
h2 { font-size: 18px; margin: 0; }
.row { display: flex; justify-content: space-between; align-items: center; gap: 10px; }
.search { width: 100%; border: 1px solid #e4e8ee; outline: none; border-radius: 16px; background: white; padding: 17px; margin: 22px 0; color: #16324F; }
.hero { background: #16324F; color: white; border-radius: 23px; padding: 24px 22px; position: relative; overflow: hidden; }
.hero h2 { font-size: 23px; max-width: 230px; line-height: 1.25; }
.hero p { color: #c7d5e0; font-size: 12px; max-width: 230px; line-height: 1.6; }
.hero:after { content: '🚌'; position: absolute; right: 17px; top: 40px; font-size: 65px; transform: rotate(-12deg); opacity: .55; }
.primary { background: #F47C20; color: white; border: 0; border-radius: 12px; padding: 13px 18px; font-weight: 800; position: relative; z-index: 1; }
.section { margin-top: 29px; }
.link { background: none; border: 0; color: #F47C20; font-size: 13px; font-weight: 700; }
.card { background: white; border: 1px solid #ecedf0; border-radius: 18px; padding: 16px; margin-top: 12px; }
.line-icon { background: #fff1e6; color: #cb5e0b; padding: 11px; border-radius: 12px; font-weight: 900; min-width: 52px; text-align: center; }
.badge { padding: 5px 9px; border-radius: 20px; font-size: 11px; font-weight: 700; }
.low { background: #ddf8e8; color: #168448; }
.medium { background: #fff4d4; color: #986909; }
.high { background: #ffe4e4; color: #be3636; }
.bottom { position: fixed; bottom: 0; left: 50%; transform: translateX(-50%); width: 100%; max-width: 440px; display: flex; justify-content: space-around; background: white; border-top: 1px solid #e7ebef; padding: 11px 4px max(15px, env(safe-area-inset-bottom)); z-index: 10; }
.navbtn { border: 0; background: transparent; color: #929ba6; display: flex; flex-direction: column; align-items: center; gap: 5px; font-size: 10px; min-width: 55px; }
.navbtn.active { color: #F47C20; font-weight: 800; }
.navicon { font-size: 22px; }
.smallbtn { border: 1px solid #e8edf0; background: white; border-radius: 10px; padding: 9px 12px; color: #16324F; }
.field { width: 100%; border: 1px solid #e4e8ee; padding: 15px; border-radius: 13px; background: white; margin: 8px 0 16px; color: #16324F; }
.demo { text-align: center; color: #8f98a2; font-size: 11px; padding: 18px 0 6px; }
.mapmock { background: linear-gradient(35deg,#dcebdc 0%,#e9f0e6 45%,#d9e8df 100%); min-height: 320px; border-radius: 20px; padding: 20px; position: relative; overflow: hidden; }
.road { position: absolute; width: 170%; height: 19px; background: white; transform: rotate(-32deg); left: -20%; top: 45%; border: 2px solid #d2d8d2; }
.road2 { transform: rotate(47deg); top: 55%; }
.pin { position: absolute; background: #F47C20; color: white; padding: 10px; border-radius: 12px; font-size: 12px; border: 2px solid white; box-shadow: 0 3px 12px #0002; }
@media(max-width:440px) { body { background: #F5F7FA; } .phone { box-shadow: none; } }
`;

function MeknesMap({ onBusClick }) {
  const playing = true;
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const markersRef = useRef({});
  const progressRef = useRef({});
  const callbackRef = useRef(onBusClick);

  useEffect(() => {
    callbackRef.current = onBusClick;
  }, [onBusClick]);

  // Trajets fictifs pour le prototype scolaire.
  const routesRef = useRef([
    {
      id: 'D1',
      color: '#F47C20',
      points: [
        [33.901, -5.539],
        [33.899, -5.545],
        [33.896, -5.552],
        [33.894, -5.559],
        [33.893, -5.568],
      ],
    },
    {
      id: 'D2',
      color: '#16324F',
      points: [
        [33.92, -5.52],
        [33.914, -5.526],
        [33.908, -5.532],
        [33.902, -5.541],
        [33.898, -5.55],
      ],
    },
    {
      id: 'D3',
      color: '#16A34A',
      points: [
        [33.874, -5.557],
        [33.882, -5.553],
        [33.889, -5.55],
        [33.895, -5.558],
        [33.893, -5.57],
      ],
    },
  ]);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const routes = routesRef.current;

    const map = L.map(containerRef.current).setView([33.897, -5.547], 13);

    mapRef.current = map;

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(map);

    routes.forEach((route, index) => {
      // Dessiner le parcours de démonstration.
      L.polyline(route.points, {
        color: route.color,
        weight: 5,
        opacity: 0.8,
        dashArray: '8, 6',
      }).addTo(map);

      const icon = L.divIcon({
        className: '',
        html: `
          <div style="
            background:#F47C20;
            color:white;
            border:3px solid white;
            border-radius:14px;
            padding:9px 11px;
            font-size:13px;
            font-weight:900;
            box-shadow:0 4px 15px #0004;
            white-space:nowrap;
            text-align:center;
          ">
            🚌 ${route.id}
          </div>
        `,
        iconSize: [76, 43],
        iconAnchor: [38, 21],
      });

      const marker = L.marker(route.points[0], {
        icon,
        zIndexOffset: 100,
      }).addTo(map);

      const bus = buses.find((b) => b.id === route.id);

      marker.bindTooltip(`${route.id} · ${bus.to} · Simulation`);

      marker.on('click', () => {
        callbackRef.current(bus);
      });

      markersRef.current[route.id] = marker;

      // Chaque bus commence à une position différente.
      progressRef.current[route.id] = index * 0.16;

      L.circleMarker(route.points[0], {
        radius: 6,
        color: route.color,
        fillColor: '#FFFFFF',
        fillOpacity: 1,
        weight: 3,
      }).addTo(map);

      L.circleMarker(route.points[route.points.length - 1], {
        radius: 7,
        color: route.color,
        fillColor: route.color,
        fillOpacity: 1,
      }).addTo(map);
    });

    const resizeTimer = setTimeout(() => {
      map.invalidateSize();
    }, 200);

    return () => {
      clearTimeout(resizeTimer);
      map.remove();
      mapRef.current = null;
      markersRef.current = {};
    };
  }, []);

  // Animation automatique des bus.
  useEffect(() => {
    if (!playing) return;

    const timer = setInterval(() => {
      routesRef.current.forEach((route) => {
        let progress = progressRef.current[route.id] ?? 0;

        progress = (progress + 0.003) % 1;
        progressRef.current[route.id] = progress;

        const segments = route.points.length - 1;
        const position = progress * segments;

        const index = Math.min(Math.floor(position), segments - 1);

        const fraction = position - index;

        const start = route.points[index];
        const end = route.points[index + 1];

        const lat = start[0] + (end[0] - start[0]) * fraction;

        const lng = start[1] + (end[1] - start[1]) * fraction;

        const marker = markersRef.current[route.id];

        if (marker) {
          marker.setLatLng([lat, lng]);
        }
      });
    }, 120);

    return () => clearInterval(timer);
  }, [playing]);

  function restartSimulation() {
    routesRef.current.forEach((route, index) => {
      const initialProgress = index * 0.16;
      progressRef.current[route.id] = initialProgress;

      const segments = route.points.length - 1;
      const position = initialProgress * segments;
      const segmentIndex = Math.min(Math.floor(position), segments - 1);
      const fraction = position - segmentIndex;
      const start = route.points[segmentIndex];
      const end = route.points[segmentIndex + 1];

      const lat = start[0] + (end[0] - start[0]) * fraction;
      const lng = start[1] + (end[1] - start[1]) * fraction;

      markersRef.current[route.id]?.setLatLng([lat, lng]);
    });

    onRestart();
    setPlaying(true);
  }

  return (
    <div style={{ width: '100%' }}>
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: 430,
          borderRadius: 20,
          overflow: 'hidden',
          border: '1px solid #E5E7EB',
        }}
      >
        <div
          ref={containerRef}
          style={{
            height: '100%',
            width: '100%',
          }}
        />

        <div
          style={{
            position: 'absolute',
            top: 12,
            left: 12,
            zIndex: 500,
            padding: '9px 12px',
            borderRadius: 12,
            background: '#FFFFFF',
            color: '#16324F',
            fontSize: 12,
            fontWeight: 800,
            boxShadow: '0 3px 12px #0002',
            pointerEvents: 'none',
          }}
        >
          📍 Meknès · Simulation
        </div>
      </div>

      <div className="card" style={{ fontSize: 12, lineHeight: 1.8 }}>
        <strong>Trajets de démonstration</strong>

        <div style={{ color: '#F47C20' }}>● D1 — Gare → Médina</div>

        <div style={{ color: '#16324F' }}>● D2 — Nord → Hamria</div>

        <div style={{ color: '#16A34A' }}>● D3 — Sud → Centre</div>

        <div className="muted" style={{ marginTop: 8 }}>
          Positions et itinéraires fictifs. Les lignes ne représentent pas le
          réseau officiel.
        </div>
      </div>
    </div>
  );
}

function App() {
  const [demoPlaying, setDemoPlaying] = useState(true);
  const [demoTick, setDemoTick] = useState(0);

  useEffect(() => {
    if (!demoPlaying) return;

    const timer = setInterval(() => {
      setDemoTick((previous) => previous + 1);
    }, 8000);

    return () => clearInterval(timer);
  }, [demoPlaying]);

  function getDemoEta(bus) {
    return bus.eta - (demoTick % bus.eta);
  }

  const [lang, setLang] = useState(
    localStorage.getItem('wijhati_lang') || 'fr'
  );
  const [tab, setTab] = useState('home');
  const [selected, setSelected] = useState(null);
  const [query, setQuery] = useState('');
  const [favorites, setFavorites] = useState(() =>
    JSON.parse(localStorage.getItem('wijhati_favs') || '[]')
  );
  const [start, setStart] = useState('Gare Meknès-Ville');
  const [end, setEnd] = useState('Place El Hedim');
  const [result, setResult] = useState(false);

  const t = translations[lang];
  const allStops = [...new Set(buses.flatMap((b) => b.stops))];

  function changeLanguage() {
    const next = lang === 'fr' ? 'ar' : 'fr';
    setLang(next);
    localStorage.setItem('wijhati_lang', next);
  }

  function toggleFavorite(id) {
    const next = favorites.includes(id)
      ? favorites.filter((x) => x !== id)
      : [...favorites, id];
    setFavorites(next);
    localStorage.setItem('wijhati_favs', JSON.stringify(next));
  }

  function openBus(bus) {
    setSelected(bus);
    setTab('details');
  }

  function busCard(bus) {
    return (
      <div className="card" key={bus.id}>
        <div className="row">
          <div
            style={{
              display: 'flex',
              gap: 12,
              alignItems: 'center',
              minWidth: 0,
            }}
          >
            <div className="line-icon">{bus.id}</div>
            <div>
              <div style={{ fontWeight: 800, fontSize: 14 }}>{bus.to}</div>
              <div className="muted" style={{ marginTop: 5 }}>
                {bus.from}
              </div>
            </div>
          </div>
          <button className="smallbtn" onClick={() => toggleFavorite(bus.id)}>
            {favorites.includes(bus.id) ? '♥' : '♡'}
          </button>
        </div>
        <div className="row" style={{ marginTop: 17 }}>
          <div>
            <div className="muted">{t.arrives}</div>
            <div style={{ fontSize: 21, fontWeight: 900, color: ORANGE }}>
              {getDemoEta(bus)}{' '}
              <span style={{ fontSize: 13 }}>{t.minutes}</span>
            </div>
          </div>
          <span className={'badge ' + bus.occupancy}>{t[bus.occupancy]}</span>
          <button className="link" onClick={() => openBus(bus)}>
            ➜
          </button>
        </div>
      </div>
    );
  }

  const filtered = buses.filter((b) =>
    (b.id + ' ' + b.from + ' ' + b.to + ' ' + b.stops.join(' '))
      .toLowerCase()
      .includes(query.toLowerCase())
  );

  const tabs = [
    ['home', '⌂', t.home],
    ['map', '◈', t.map],
    ['routes', '⇄', t.routes],
    ['favorites', '♡', t.fav],
    ['profile', '☻', t.profile],
  ];

  return (
    <>
      <style>{css}</style>
      <div className="phone" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
        <header className="header">
          <div className="row">
            <div className="brand">
              <div className="logo">🚌</div>
              <div>
                <div className="brandname">WIJHATI</div>
                <div className="tagline">Ma ville. Mon bus. Mon temps.</div>
              </div>
            </div>
            <button className="lang" onClick={changeLanguage}>
              {lang === 'fr' ? 'العربية' : 'FR'}
            </button>
          </div>
          <div className="muted" style={{ marginTop: 17 }}>
            📍 Meknès, Maroc
          </div>
        </header>

        <main className="content">
          {tab === 'home' && (
            <>
              <div className="muted">{t.hello}</div>
              <h1>{t.heading}</h1>
              <div className="muted">{t.sub}</div>
              <input
                className="search"
                placeholder={'⌕  ' + t.search}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              {!query && (
                <div className="hero">
                  <h2>{t.hero}</h2>
                  <p>{t.heroSub}</p>
                  <button className="primary" onClick={() => setTab('map')}>
                    {t.viewMap} →
                  </button>
                </div>
              )}
              <div className="section">
                <div className="row">
                  <h2>{t.nearby}</h2>
                  <button className="link" onClick={() => setTab('lines')}>
                    {t.seeAll} →
                  </button>
                </div>
                {filtered.length ? (
                  filtered.map(busCard)
                ) : (
                  <p className="muted">{t.noResults}</p>
                )}
              </div>
              <div className="section">
                <div className="row">
                  <h2>{t.favorites}</h2>
                  <button className="link" onClick={() => setTab('favorites')}>
                    {t.seeAll} →
                  </button>
                </div>
                {favorites.length ? (
                  buses.filter((b) => favorites.includes(b.id)).map(busCard)
                ) : (
                  <p className="muted">{t.empty}</p>
                )}
              </div>
            </>
          )}
          {tab === 'lines' && (
            <>
              <button className="link" onClick={() => setTab('home')}>
                ← {t.home}
              </button>
              <h1>{t.nearby}</h1>
              <input
                className="search"
                placeholder={t.search}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              {filtered.map(busCard)}
            </>
          )}
          {tab === 'map' && (
            <>
              <h1>🗺️ {t.map}</h1>

              <p className="muted">
                {lang === 'fr'
                  ? 'Suivez les bus de démonstration à Meknès.'
                  : 'تابع الحافلات التجريبية في مكناس.'}
              </p>

              <MeknesMap
                onBusClick={openBus}
                playing={demoPlaying}
                setPlaying={setDemoPlaying}
                onRestart={() => setDemoTick(0)}
              />

              <div className="card">
                <div style={{ fontWeight: 800, marginBottom: 8 }}>
                  🚌{' '}
                  {lang === 'fr' ? 'Bus sur la carte' : 'الحافلات على الخريطة'}
                </div>

                <p className="muted">
                  {lang === 'fr'
                    ? 'Touchez un bus orange pour consulter ses détails.'
                    : 'اضغط على حافلة برتقالية لعرض التفاصيل.'}
                </p>

                <div className="row" style={{ flexWrap: 'wrap' }}>
                  {buses.map((bus) => (
                    <button
                      key={bus.id}
                      className="smallbtn"
                      onClick={() => openBus(bus)}
                    >
                      🚌 {bus.id}
                    </button>
                  ))}
                </div>
              </div>

              <p className="demo">{t.demo} · Positions fictives</p>
            </>
          )}

          {tab === 'details' && selected && (
            <>
              <button className="link" onClick={() => setTab('home')}>
                ← {t.home}
              </button>
              <h1>🚌 {selected.id}</h1>

              <div className="muted">
                {selected.from} → {selected.to}
              </div>
              <div
                className="card"
                style={{ textAlign: 'center', padding: 25 }}
              >
                <div className="muted">{t.arrives}</div>
                <div style={{ fontSize: 54, fontWeight: 900, color: ORANGE }}>
                  {getDemoEta(selected)}
                </div>
                <div className="muted">{t.minutes}</div>
                <p>
                  {t.occupancy}:{' '}
                  <span className={'badge ' + selected.occupancy}>
                    {t[selected.occupancy]}
                  </span>
                </p>
              </div>
              <div className="section">
                <h2>{t.stops}</h2>
                {selected.stops.map((stop, i) => (
                  <div
                    key={stop}
                    style={{
                      display: 'flex',
                      gap: 15,
                      alignItems: 'center',
                      padding: '16px 4px',
                      borderBottom: '1px solid #e4e8ed',
                    }}
                  >
                    <span style={{ color: ORANGE, fontWeight: 900 }}>●</span>
                    <span>{stop}</span>
                  </div>
                ))}
              </div>
              <button
                className="primary"
                style={{ width: '100%', marginTop: 20 }}
                onClick={() => toggleFavorite(selected.id)}
              >
                {favorites.includes(selected.id) ? t.removeFav : t.addFav}
              </button>
              <button
                className="smallbtn"
                style={{ width: '100%', marginTop: 10 }}
                onClick={() => setTab('map')}
              >
                {t.viewMap}
              </button>
            </>
          )}
          {tab === 'routes' && (
            <>
              <h1>{t.plan} 🧭</h1>
              <p className="muted">{t.sub}</p>
              <div className="card" style={{ marginTop: 25 }}>
                <label>{t.from}</label>
                <select
                  className="field"
                  value={start}
                  onChange={(e) => {
                    setStart(e.target.value);
                    setResult(false);
                  }}
                >
                  {allStops.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
                <label>{t.to}</label>
                <select
                  className="field"
                  value={end}
                  onChange={(e) => {
                    setEnd(e.target.value);
                    setResult(false);
                  }}
                >
                  {allStops.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
                <button
                  className="primary"
                  style={{ width: '100%' }}
                  onClick={() => setResult(true)}
                >
                  {t.find} →
                </button>
              </div>
              {result &&
                (start === end ? (
                  <p className="muted">{t.unsupported}</p>
                ) : (
                  (() => {
                    const match = buses.find((b) => {
                      const a = b.stops.indexOf(start),
                        z = b.stops.indexOf(end);
                      return a !== -1 && z > a;
                    });
                    return match ? (
                      <div className="section">
                        <h2>{t.result}</h2>
                        {busCard(match)}
                        <div className="card">
                          📍 {start}
                          <hr
                            style={{ border: '0', borderTop: '1px solid #eee' }}
                          />
                          🏁 {end}
                        </div>
                      </div>
                    ) : (
                      <p className="muted">{t.noResults}</p>
                    );
                  })()
                ))}
            </>
          )}
          {tab === 'favorites' && (
            <>
              <h1>♡ {t.favorites}</h1>
              {favorites.length ? (
                buses.filter((b) => favorites.includes(b.id)).map(busCard)
              ) : (
                <div
                  className="card"
                  style={{ textAlign: 'center', padding: 35 }}
                >
                  <div style={{ fontSize: 48 }}>♡</div>
                  <p className="muted">{t.empty}</p>
                  <button className="primary" onClick={() => setTab('home')}>
                    {t.home}
                  </button>
                </div>
              )}
            </>
          )}
          {tab === 'profile' && (
            <>
              <h1>⚙️ {t.profile}</h1>
              <div className="card" style={{ padding: 25 }}>
                <div className="logo" style={{ marginBottom: 15 }}>
                  🚌
                </div>
                <h2>{t.profileTitle}</h2>
                <p className="muted">{t.about}</p>
              </div>
              <div className="card">
                <div className="row">
                  <strong>🌍 {t.language}</strong>
                  <button className="lang" onClick={changeLanguage}>
                    {lang === 'fr' ? 'العربية' : 'Français'}
                  </button>
                </div>
              </div>
              <div className="card">
                <strong>WIJHATI — Version Beta</strong>
                <p className="muted">{t.demo}</p>
                <p className="muted">Projet académique · Meknès, Maroc</p>
              </div>
            </>
          )}
          <div className="demo">ⓘ {t.demo}</div>
        </main>

        <nav className="bottom">
          {tabs.map(([id, icon, label]) => (
            <button
              key={id}
              className={'navbtn ' + (tab === id ? 'active' : '')}
              onClick={() => {
                setTab(id);
                setQuery('');
              }}
            >
              <span className="navicon">{icon}</span>
              <span>{label}</span>
            </button>
          ))}
        </nav>
      </div>
    </>
  );
}

export default App;
