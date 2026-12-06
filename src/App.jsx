import React, { useState, useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
const ORANGE = '#F47C20';
const NAVY = '#16324F';

const BASE_BUSES = [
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

const covoitTrips = [
  {
    id: 1,
    from: 'Hamria',
    to: 'ENSAM Meknès',
    time: '08:30',
    seats: 2,
    price: 10,
    driver: 'Karim',
    rating: 4.8,
    verified: true,
  },
  {
    id: 2,
    from: 'Marjane Meknès',
    to: 'Hamria',
    time: '09:15',
    seats: 3,
    price: 12,
    driver: 'Imane',
    rating: 4.9,
    verified: true,
  },
  {
    id: 3,
    from: 'Gare Meknès-Ville',
    to: 'Place El Hedim',
    time: '14:00',
    seats: 1,
    price: 8,
    driver: 'Youssef',
    rating: 4.6,
    verified: true,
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
  const mapContainer = useRef(null);
  const callbackRef = useRef(onBusClick);

  useEffect(() => {
    callbackRef.current = onBusClick;
  }, [onBusClick]);

  useEffect(() => {
    if (!mapContainer.current) return;

    const map = L.map(mapContainer.current, {
      zoomControl: true,
    }).setView([33.8935, -5.5473], 13);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    // Positions fictives pour la démonstration.
    const demoBuses = [
      { id: 'D1', position: [33.898, -5.545] },
      { id: 'D2', position: [33.908, -5.527] },
      { id: 'D3', position: [33.887, -5.565] },
    ];

    demoBuses.forEach((item) => {
      const bus = BASE_BUSES.find((b) => b.id === item.id);

      const icon = L.divIcon({
        className: '',
        html: `
          <div style="
            background:#F47C20;
            color:white;
            border:3px solid white;
            padding:8px 10px;
            border-radius:14px;
            font-weight:800;
            font-size:13px;
            box-shadow:0 4px 15px #0003;
            white-space:nowrap;
            display:flex;
            gap:5px;
            align-items:center;
          ">
            🚌 ${item.id}
          </div>
        `,
        iconSize: [75, 44],
        iconAnchor: [37, 22],
      });

      L.marker(item.position, { icon })
        .addTo(map)
        .bindTooltip(`${item.id} · ${bus.to} · ${bus.eta} min (simulation)`)
        .on('click', () => callbackRef.current(bus));
    });

    const demoStops = [
      { name: 'Hamria', position: [33.9, -5.548] },
      { name: 'Centre de Meknès', position: [33.894, -5.552] },
      { name: 'Secteur Médina', position: [33.896, -5.566] },
    ];

    demoStops.forEach((stop) => {
      L.circleMarker(stop.position, {
        radius: 6,
        color: '#16324F',
        weight: 2,
        fillColor: '#FFFFFF',
        fillOpacity: 1,
      })
        .addTo(map)
        .bindTooltip(stop.name + ' · repère de démonstration');
    });

    const resizeId = setTimeout(() => {
      map.invalidateSize();
    }, 150);

    return () => {
      clearTimeout(resizeId);
      map.remove();
    };
  }, []);

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '420px',
        borderRadius: '20px',
        overflow: 'hidden',
        border: '1px solid #E5E7EB',
        zIndex: 0,
      }}
    >
      <div ref={mapContainer} style={{ width: '100%', height: '100%' }} />

      <div
        style={{
          position: 'absolute',
          top: 12,
          left: 12,
          zIndex: 500,
          background: 'white',
          color: '#16324F',
          padding: '9px 12px',
          borderRadius: 12,
          fontSize: 12,
          fontWeight: 800,
          boxShadow: '0 3px 12px #0002',
          pointerEvents: 'none',
        }}
      >
        📍 Meknès · Simulation
      </div>
    </div>
  );
}

function App() {
  const [covoitFrom, setCovoitFrom] = useState('');
  const [covoitTo, setCovoitTo] = useState('');
  const [covoitSearched, setCovoitSearched] = useState(false);
  const [covoitRequests, setCovoitRequests] = useState([]);

  const [showCovoitForm, setShowCovoitForm] = useState(false);
  const [showCovoitSearch, setShowCovoitSearch] = useState(false);

  const [newCovoitTrip, setNewCovoitTrip] = useState({
    from: '',
    to: '',
    time: '',
    seats: '1',
    price: '',
  });

  const [publishedCovoitTrips, setPublishedCovoitTrips] = useState([]);

  const [lang, setLang] = useState(
    localStorage.getItem('wijhati_lang') || 'fr'
  );
  const [tab, setTab] = useState('home');
  const [selectedRaw, setSelected] = useState(null);
  const [tick, setTick] = useState(0);
  const [reports, setReports] = useState({});
  const [shareMsg, setShareMsg] = useState('');
  const [installPrompt, setInstallPrompt] = useState(null);
  const [query, setQuery] = useState('');
  const [favorites, setFavorites] = useState(() =>
    JSON.parse(localStorage.getItem('wijhati_favs') || '[]')
  );
  const [start, setStart] = useState('Gare Meknès-Ville');
  const [end, setEnd] = useState('Place El Hedim');
  const [result, setResult] = useState(false);

  const t = translations[lang];

  useEffect(() => {
    const id = setInterval(() => setTick((x) => x + 1), 8000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }
    const onPrompt = (e) => {
      e.preventDefault();
      setInstallPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', onPrompt);
    return () => window.removeEventListener('beforeinstallprompt', onPrompt);
  }, []);

  const buses = BASE_BUSES.map((b) => ({
    ...b,
    eta: b.eta - (tick % b.eta),
    occupancy: reports[b.id] ? reports[b.id].level : b.occupancy,
  }));
  const selected = selectedRaw
    ? buses.find((b) => b.id === selectedRaw.id)
    : null;

  const allStops = [...new Set(buses.flatMap((b) => b.stops))];

  async function shareApp() {
    const url = window.location.origin;
    const text =
      lang === 'fr'
        ? 'Découvre WIJHATI : les bus de Meknès en direct, avec un plan B covoiturage.'
        : 'اكتشف وجهتي: حافلات مكناس مباشرة مع خطة بديلة للتنقل التشاركي.';
    try {
      if (navigator.share) {
        await navigator.share({ title: 'WIJHATI', text, url });
        setShareMsg(
          lang === 'fr' ? 'Merci de partager WIJHATI !' : 'شكراً على المشاركة!'
        );
      } else {
        await navigator.clipboard.writeText(text + ' ' + url);
        setShareMsg(
          lang === 'fr'
            ? 'Lien copié, collez-le dans WhatsApp.'
            : 'تم نسخ الرابط، الصقه في واتساب.'
        );
      }
    } catch (e) {
      // partage annulé par l'utilisateur
    }
  }

  async function installApp() {
    if (!installPrompt) return;
    installPrompt.prompt();
    await installPrompt.userChoice;
    setInstallPrompt(null);
  }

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
              {bus.eta} <span style={{ fontSize: 13 }}>{t.minutes}</span>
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
    ['covoit', '🚗', 'Covoit'],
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

              <MeknesMap onBusClick={openBus} />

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
                  {selected.eta}
                </div>
                <div className="muted">{t.minutes}</div>
                <p>
                  {t.occupancy}:{' '}
                  <span className={'badge ' + selected.occupancy}>
                    {t[selected.occupancy]}
                  </span>
                </p>
              </div>

              {selected.occupancy === 'high' && (
                <div
                  className="card"
                  style={{ background: '#fff4eb', borderColor: '#f9d3b3' }}
                >
                  <strong>
                    🚗{' '}
                    {lang === 'fr'
                      ? 'Ce bus est presque plein'
                      : 'هذه الحافلة شبه ممتلئة'}
                  </strong>
                  <p className="muted">
                    {lang === 'fr'
                      ? 'Plan B : covoiturage dès 8 DH.'
                      : 'خطة بديلة: تنقل تشاركي ابتداءً من 8 دراهم.'}
                  </p>
                  <button
                    className="primary"
                    style={{ width: '100%' }}
                    onClick={() => {
                      setShowCovoitSearch(true);
                      setTab('covoit');
                    }}
                  >
                    {lang === 'fr'
                      ? 'Voir le covoiturage →'
                      : 'عرض التنقل التشاركي →'}
                  </button>
                </div>
              )}

              <div className="card">
                <strong>
                  📣{' '}
                  {lang === 'fr' ? "Signaler l'affluence" : 'أبلغ عن الازدحام'}
                </strong>
                <p className="muted">
                  {lang === 'fr'
                    ? 'Aidez les autres voyageurs : comment est ce bus ?'
                    : 'ساعد المسافرين: كيف حال هذه الحافلة؟'}
                </p>
                <div className="row">
                  {['low', 'medium', 'high'].map((lvl) => (
                    <button
                      key={lvl}
                      className={'badge ' + lvl}
                      style={{
                        flex: 1,
                        border: 0,
                        padding: '12px 8px',
                        fontSize: 13,
                      }}
                      onClick={() =>
                        setReports({ ...reports, [selected.id]: { level: lvl } })
                      }
                    >
                      {t[lvl]}
                    </button>
                  ))}
                </div>
                {reports[selected.id] && (
                  <p className="muted" style={{ marginTop: 10 }}>
                    ✓{' '}
                    {lang === 'fr'
                      ? 'Merci ! Signalement reçu à l’instant.'
                      : 'شكراً! تم استلام البلاغ.'}
                  </p>
                )}
              </div>

              <div className="section">
                <h2>{t.stops}</h2>
                {(() => {
                  const nextIdx = 1 + (tick % (selected.stops.length - 1));
                  return selected.stops.map((stop, i) => {
                    const passed = i < nextIdx;
                    const isNext = i === nextIdx;
                    return (
                      <div
                        key={stop}
                        style={{
                          display: 'flex',
                          gap: 15,
                          alignItems: 'center',
                          padding: '14px 4px',
                          borderBottom: '1px solid #e4e8ed',
                          opacity: passed ? 0.5 : 1,
                        }}
                      >
                        <span
                          style={{
                            width: 26,
                            textAlign: 'center',
                            color: passed ? '#9aa4af' : ORANGE,
                            fontWeight: 900,
                          }}
                        >
                          {isNext ? '🚌' : passed ? '✓' : '●'}
                        </span>
                        <span
                          style={{ fontWeight: isNext ? 800 : 400, flex: 1 }}
                        >
                          {stop}
                        </span>
                        {isNext && (
                          <span
                            className="badge"
                            style={{ background: '#fff1e6', color: '#cb5e0b' }}
                          >
                            {lang === 'fr' ? 'Prochain arrêt' : 'المحطة القادمة'}
                          </span>
                        )}
                      </div>
                    );
                  });
                })()}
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

          {tab === 'covoit' && (
            <>
              <div className="row">
                <div>
                  <div className="muted">📍 Meknès · Mode démonstration</div>
                  <h1>{lang === 'fr' ? 'Covoiturage' : 'التنقل التشاركي'}</h1>
                </div>
                <div className="logo">🚗</div>
              </div>
              <div className="hero" style={{ marginTop: 20 }}>
                <h2>
                  {lang === 'fr'
                    ? 'Partagez vos trajets.'
                    : 'شارك رحلتك مع الآخرين.'}
                </h2>
                <p>
                  {lang === 'fr'
                    ? 'Déplacez-vous ensemble à Meknès.'
                    : 'تنقل مع الآخرين داخل مكناس.'}
                </p>
              </div>
              {showCovoitSearch && (
                <div className="card" id="covoit-search">
                  {' '}
                  <h2 style={{ marginBottom: 15 }}>
                    {lang === 'fr' ? 'Trouver un trajet' : 'البحث عن رحلة'}
                  </h2>
                  <select
                    className="field"
                    value={covoitFrom}
                    onChange={(e) => {
                      setCovoitFrom(e.target.value);
                      setCovoitSearched(false);
                    }}
                  >
                    <option value="">Départ</option>
                    {[
                      'Hamria',
                      'ENSAM Meknès',
                      'Marjane Meknès',
                      'Gare Meknès-Ville',
                      'Place El Hedim',
                    ].map((place) => (
                      <option key={place} value={place}>
                        {place}
                      </option>
                    ))}
                  </select>
                  <select
                    className="field"
                    value={covoitTo}
                    onChange={(e) => {
                      setCovoitTo(e.target.value);
                      setCovoitSearched(false);
                    }}
                  >
                    <option value="">Destination</option>
                    {[
                      'Hamria',
                      'ENSAM Meknès',
                      'Marjane Meknès',
                      'Gare Meknès-Ville',
                      'Place El Hedim',
                    ].map((place) => (
                      <option key={place} value={place}>
                        {place}
                      </option>
                    ))}
                  </select>
                  <button
                    className="primary"
                    style={{ width: '100%' }}
                    disabled={!covoitFrom || !covoitTo}
                    onClick={() => setCovoitSearched(true)}
                  >
                    🔎 {lang === 'fr' ? 'Rechercher' : 'بحث'}
                  </button>
                </div>
              )}
              {covoitSearched && (
                <div className="section">
                  <h2>{lang === 'fr' ? 'Résultats' : 'النتائج'}</h2>

                  {[...covoitTrips, ...publishedCovoitTrips].filter(
                    (trip) => trip.from === covoitFrom && trip.to === covoitTo
                  ).length === 0 ? (
                    <div className="card">
                      <p className="muted">
                        {lang === 'fr'
                          ? 'Aucun trajet trouvé.'
                          : 'لم يتم العثور على رحلة.'}
                      </p>
                    </div>
                  ) : (
                    [...covoitTrips, ...publishedCovoitTrips]
                      .filter(
                        (trip) =>
                          trip.from === covoitFrom && trip.to === covoitTo
                      )
                      .map((trip) => (
                        <div className="card" key={trip.id}>
                          <div className="row">
                            <strong>
                              {trip.from} → {trip.to}
                            </strong>
                            <strong style={{ color: '#F47C20' }}>
                              {trip.price} DH
                            </strong>
                          </div>

                          <p className="muted">
                            🕒 {trip.time} · 💺 {trip.seats} places
                          </p>
                          <div
                            className="row"
                            style={{
                              justifyContent: 'flex-start',
                              flexWrap: 'wrap',
                              margin: '4px 0 8px',
                            }}
                          >
                            <strong>👤 {trip.driver}</strong>
                            {trip.verified ? (
                              <span className="badge low">
                                ✓{' '}
                                {lang === 'fr'
                                  ? 'Conducteur vérifié'
                                  : 'سائق موثق'}
                              </span>
                            ) : (
                              <span className="badge medium">
                                {lang === 'fr' ? 'Non vérifié' : 'غير موثق'}
                              </span>
                            )}
                            {trip.rating && (
                              <span className="muted">
                                ★ {trip.rating.toFixed(1)}
                              </span>
                            )}
                          </div>
                          <p className="muted">
                            🤝{' '}
                            {lang === 'fr'
                              ? 'Partage de frais, sans bénéfice'
                              : 'تقاسم المصاريف دون ربح'}
                          </p>
                          <p className="muted">
                            {lang === 'fr'
                              ? 'Trajet fictif de démonstration'
                              : 'رحلة افتراضية للتجربة'}
                          </p>

                          <button
                            className="primary"
                            style={{ width: '100%', marginTop: 12 }}
                            disabled={covoitRequests.includes(trip.id)}
                            onClick={() => {
                              setCovoitRequests((previous) =>
                                previous.includes(trip.id)
                                  ? previous
                                  : [...previous, trip.id]
                              );
                            }}
                          >
                            {covoitRequests.includes(trip.id)
                              ? lang === 'fr'
                                ? '✓ En attente'
                                : '✓ قيد الانتظار'
                              : lang === 'fr'
                              ? 'Demander une place'
                              : 'طلب مقعد'}
                          </button>
                        </div>
                      ))
                  )}
                </div>
              )}

              <div className="section">
                <h2>
                  {lang === 'fr'
                    ? 'Que souhaitez-vous faire ?'
                    : 'ماذا تريد أن تفعل؟'}
                </h2>

                <div
                  className="card"
                  role="button"
                  tabIndex={0}
                  onClick={() => setShowCovoitSearch(true)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setShowCovoitSearch(true);
                    }
                  }}
                  style={{ cursor: 'pointer' }}
                >
                  <div className="row">
                    <span style={{ fontSize: 28 }}>🔎</span>
                    <div style={{ flex: 1 }}>
                      <strong>
                        {lang === 'fr' ? 'Chercher un trajet' : 'البحث عن رحلة'}
                      </strong>
                      <p className="muted">
                        {lang === 'fr'
                          ? 'Trouvez une place dans une voiture.'
                          : 'ابحث عن مقعد في سيارة.'}
                      </p>
                    </div>
                  </div>
                </div>

                <div
                  className="card"
                  role="button"
                  tabIndex={0}
                  onClick={() => setShowCovoitForm(true)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setShowCovoitForm(true);
                    }
                  }}
                  style={{ cursor: 'pointer' }}
                >
                  <div className="row">
                    <span style={{ fontSize: 28 }}>🚗</span>
                    <div style={{ flex: 1 }}>
                      <strong>
                        {lang === 'fr' ? 'Proposer un trajet' : 'عرض رحلة'}
                      </strong>
                      <p className="muted">
                        {lang === 'fr'
                          ? 'Partagez les places disponibles.'
                          : 'شارك المقاعد المتوفرة في سيارتك.'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
              {showCovoitForm && (
                <div className="card">
                  <h2>{lang === 'fr' ? 'Proposer un trajet' : 'عرض رحلة'}</h2>

                  {['from', 'to'].map((field) => (
                    <select
                      key={field}
                      className="field"
                      value={newCovoitTrip[field]}
                      onChange={(e) =>
                        setNewCovoitTrip({
                          ...newCovoitTrip,
                          [field]: e.target.value,
                        })
                      }
                    >
                      <option value="">
                        {field === 'from'
                          ? lang === 'fr'
                            ? 'Départ'
                            : 'الانطلاق'
                          : lang === 'fr'
                          ? 'Destination'
                          : 'الوجهة'}
                      </option>
                      {[
                        'Hamria',
                        'ENSAM Meknès',
                        'Marjane Meknès',
                        'Gare Meknès-Ville',
                        'Place El Hedim',
                      ].map((place) => (
                        <option key={place} value={place}>
                          {place}
                        </option>
                      ))}
                    </select>
                  ))}

                  <label className="muted">
                    {lang === 'fr' ? 'Heure' : 'الساعة'}
                  </label>
                  <input
                    className="field"
                    type="time"
                    value={newCovoitTrip.time}
                    onChange={(e) =>
                      setNewCovoitTrip({
                        ...newCovoitTrip,
                        time: e.target.value,
                      })
                    }
                  />

                  <label className="muted">
                    {lang === 'fr' ? 'Places disponibles' : 'المقاعد المتاحة'}
                  </label>
                  <select
                    className="field"
                    value={newCovoitTrip.seats}
                    onChange={(e) =>
                      setNewCovoitTrip({
                        ...newCovoitTrip,
                        seats: e.target.value,
                      })
                    }
                  >
                    {[1, 2, 3, 4].map((n) => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))}
                  </select>

                  <label className="muted">
                    {lang === 'fr' ? 'Prix (DH)' : 'الثمن بالدرهم'}
                  </label>
                  <input
                    className="field"
                    type="number"
                    min="0"
                    value={newCovoitTrip.price}
                    onChange={(e) =>
                      setNewCovoitTrip({
                        ...newCovoitTrip,
                        price: e.target.value,
                      })
                    }
                  />

                  <button
                    className="primary"
                    style={{ width: '100%', marginTop: 12 }}
                    disabled={
                      !newCovoitTrip.from ||
                      !newCovoitTrip.to ||
                      newCovoitTrip.from === newCovoitTrip.to ||
                      !newCovoitTrip.time ||
                      newCovoitTrip.price === '' ||
                      !Number.isFinite(Number(newCovoitTrip.price)) ||
                      Number(newCovoitTrip.price) < 0
                    }
                    onClick={() => {
                      setPublishedCovoitTrips((previous) => [
                        ...previous,
                        {
                          ...newCovoitTrip,
                          id: Date.now(),
                          seats: Number(newCovoitTrip.seats),
                          price: Number(newCovoitTrip.price),
                          driver: lang === 'fr' ? 'Vous' : 'أنت',
                          rating: null,
                          verified: false,
                        },
                      ]);
                      setShowCovoitForm(false);
                      setNewCovoitTrip({
                        from: '',
                        to: '',
                        time: '',
                        seats: '1',
                        price: '',
                      });
                      alert(
                        lang === 'fr'
                          ? 'Trajet publié en mode démo !'
                          : 'تم نشر الرحلة في الوضع التجريبي!'
                      );
                    }}
                  >
                    {lang === 'fr' ? 'Publier le trajet' : 'نشر الرحلة'}
                  </button>

                  <button
                    className="link"
                    style={{ marginTop: 10 }}
                    onClick={() => setShowCovoitForm(false)}
                  >
                    {lang === 'fr' ? 'Annuler' : 'إلغاء'}
                  </button>
                </div>
              )}
              <p className="demo">
                {lang === 'fr'
                  ? 'Prototype scolaire · Données fictives'
                  : 'نموذج مدرسي · بيانات افتراضية'}
              </p>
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
                <strong>
                  🎁 {lang === 'fr' ? 'Inviter un ami' : 'ادع صديقاً'}
                </strong>
                <p className="muted">
                  {lang === 'fr'
                    ? 'Partagez WIJHATI avec vos amis et votre classe.'
                    : 'شارك وجهتي مع أصدقائك وزملائك.'}
                </p>
                <button
                  className="primary"
                  style={{ width: '100%' }}
                  onClick={shareApp}
                >
                  {lang === 'fr' ? 'Partager le lien' : 'شارك الرابط'}
                </button>
                {shareMsg && (
                  <p className="muted" style={{ marginTop: 10 }}>
                    ✓ {shareMsg}
                  </p>
                )}
              </div>
              <div className="card">
                <strong>
                  📲{' '}
                  {lang === 'fr' ? "Installer l'application" : 'ثبّت التطبيق'}
                </strong>
                <p className="muted">
                  {installPrompt
                    ? lang === 'fr'
                      ? "Ajoutez WIJHATI à votre écran d'accueil."
                      : 'أضف وجهتي إلى شاشتك الرئيسية.'
                    : lang === 'fr'
                    ? "iPhone : Partager, puis « Sur l'écran d'accueil ». Android : menu ⋮, puis « Installer l'application »."
                    : 'آيفون: مشاركة ثم «إضافة إلى الشاشة الرئيسية». أندرويد: القائمة ⋮ ثم «تثبيت التطبيق».'}
                </p>
                {installPrompt && (
                  <button
                    className="primary"
                    style={{ width: '100%' }}
                    onClick={installApp}
                  >
                    {lang === 'fr' ? 'Installer' : 'تثبيت'}
                  </button>
                )}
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
