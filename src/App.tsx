import React, { useState, useMemo, useEffect } from "react";
import {
  MapPin,
  Star,
  Plus,
  Award,
  Navigation,
  Heart,
  Info,
  UserCircle,
  X,
  Camera,
  Image as ImageIcon,
  ChefHat,
  Loader2,
  Bell,
} from "lucide-react";

// === FIREBASE IMPORTS ===
import { initializeApp } from "firebase/app";
import {
  getAuth,
  signInWithCustomToken,
  signInAnonymously,
  onAuthStateChanged,
} from "firebase/auth";
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  onSnapshot,
  addDoc,
  updateDoc,
  increment,
} from "firebase/firestore";

// === CONFIGURAZIONE FIREBASE ===
const firebaseConfig = {
  apiKey: "AIzaSyCX1dzgDDQJ6gotGE5D9JnD7EBqb4Bs9ls",
  authDomain: "cibodizona-web.firebaseapp.com",
  databaseURL:
    "https://cibodizona-web-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "cibodizona-web",
  storageBucket: "cibodizona-web.firebasestorage.app",
  messagingSenderId: "1030287619436",
  appId: "1:1030287619436:web:98117be6580a612d982f49",
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const appId = typeof __app_id !== "undefined" ? __app_id : "cibodizona-app";

// === LOGO VETTORIALE INCORPORATO (SVG) ===
const LogoIcon = () => (
  <svg
    viewBox="0 0 100 100"
    className="h-10 sm:h-12 w-auto drop-shadow-sm transition-transform hover:scale-105"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M50 4C30.67 4 15 19.67 15 39c0 26.25 35 57 35 57s35-30.75 35-57C85 19.67 69.33 4 50 4z"
      fill="#F97316"
    />
    <circle cx="50" cy="38" r="25" fill="#FFF7ED" />
    <path
      d="M38 24v12c0 2.21 1.79 4 4 4v12h4V40c2.21 0 4-1.79 4-4V24h-3v9h-2v-9h-2v9h-2v-9h-3z"
      fill="#C2410C"
    />
    <path
      d="M62 24c-3.86 0-7 3.14-7 7v7h5v14h4V38h5v-7c0-3.86-3.14-7-7-7z"
      fill="#C2410C"
    />
  </svg>
);

const defaultFoodImage =
  "https://images.unsplash.com/photo-1514933651103-005eec06c04b?w=500&q=80";

// === DIZIONARIO TRADUZIONI ===
const translations = {
  it: {
    appName: "CiboDiZona",
    becomeLocal: "Diventa Local",
    editProfile: "Modifica Profilo",
    suggestPlace: "Consiglia un Posto",
    suggest: "Consiglia",
    heroTitle1: "Mangia come",
    heroTitle2: "un vero Local",
    heroSubtitle:
      "Dimentica le trappole per turisti. Scopri i veri tesori culinari consigliati e votati solo dai residenti.",
    wherePlaceholder: "Dove",
    searchBtn: "Cerca",
    whereAreYou: "Dove ti trovi?",
    recommendedPlaces: "locali consigliati",
    backToMap: "← Torna alla mappa",
    top5Of: "La Top 5 di",
    rankingInfo: "Classifica stilata esclusivamente dai residenti locali.",
    allPlaces: "Tutti i posti",
    noPlacesFound: "Nessun locale trovato.",
    beFirstLocal:
      "Sii il primo local a svelare un segreto di questa categoria!",
    localVotes: "Voti Local",
    cancel: "← Annulla",
    suggestTitle: "Consiglia un Locale",
    suggestSubtitle: "Svela un tesoro nascosto di",
    photoLabel: "Foto del piatto o del locale",
    photoPlaceholder: "Clicca o trascina una foto qui",
    placeNamePlaceholder: "Nome del Locale",
    addressPlaceholder: "Indirizzo (opzionale)",
    whyGoPlaceholder: "Perché un turista dovrebbe andarci?",
    publishBtn: "Pubblica nella Top 5",
    modalTitleAuth: "Diventa un Local",
    modalTitleEdit: "Modifica Profilo",
    modalSubtitle:
      "Difendiamo l'autenticità. Potrai consigliare e votare (max 5 voti in totale) esclusivamente i locali situati nella tua provincia.",
    namePlaceholder: "Il tuo Nome o Nickname",
    provincePlaceholder: "La tua Provincia (es. Roma)",
    saveProfile: "Salva Profilo",
    alertCityNotCovered:
      "Città non ancora coperta dai nostri Local! Prova con le città nell'elenco.",
    alertNeedAuthSuggest:
      "Devi registrarti come Local per consigliare un posto!",
    alertWrongCitySuggest:
      "Puoi aggiungere solo locali situati nella tua stessa città o provincia di residenza.",
    alertThanks: "Grazie per aver condiviso il tuo segreto locale!",
    alertNeedAuthVote: "Devi registrarti come Local per votare!",
    alertWrongCityVote:
      "Puoi votare solo i locali della tua zona! La tua residenza impostata è a",
    alertVoteLimit: "Hai raggiunto il limite massimo di 5 voti!",
    alertAlreadyVoted: "Hai già votato per questo locale!",
    restaurant: "Ristorante",
    streetFood: "Street Food",
  },
  en: {
    appName: "CiboDiZona",
    becomeLocal: "Become a Local",
    editProfile: "Edit Profile",
    suggestPlace: "Suggest a Place",
    suggest: "Suggest",
    heroTitle1: "Eat like",
    heroTitle2: "a true Local",
    heroSubtitle:
      "Forget tourist traps. Discover the real culinary treasures recommended and voted only by locals.",
    wherePlaceholder: "Where",
    searchBtn: "Search",
    whereAreYou: "Where are you?",
    recommendedPlaces: "recommended places",
    backToMap: "← Back to map",
    top5Of: "The Top 5 of",
    rankingInfo: "Ranking compiled exclusively by local residents.",
    allPlaces: "All places",
    noPlacesFound: "No places found.",
    beFirstLocal: "Be the first local to reveal a secret in this category!",
    localVotes: "Local Votes",
    cancel: "← Cancel",
    suggestTitle: "Suggest a Place",
    suggestSubtitle: "Reveal a hidden treasure of",
    photoLabel: "Photo of the dish or place",
    photoPlaceholder: "Click or drag a photo here",
    placeNamePlaceholder: "Place Name",
    addressPlaceholder: "Address (optional)",
    whyGoPlaceholder: "Why should a tourist go there?",
    publishBtn: "Publish to Top 5",
    modalTitleAuth: "Become a Local",
    modalTitleEdit: "Edit Profile",
    modalSubtitle:
      "Let's defend authenticity. You can only suggest and vote (max 5 votes in total) for places located in your province.",
    namePlaceholder: "Your Name or Nickname",
    provincePlaceholder: "Your Province (e.g. Rome)",
    saveProfile: "Save Profile",
    alertCityNotCovered:
      "City not yet covered by our Locals! Try the cities in the list.",
    alertNeedAuthSuggest: "You must register as a Local to suggest a place!",
    alertWrongCitySuggest:
      "You can only add places located in your own city or province of residence.",
    alertThanks: "Thank you for sharing your local secret!",
    alertNeedAuthVote: "You must register as a Local to vote!",
    alertWrongCityVote:
      "You can only vote for places in your area! Your residence is set to",
    alertVoteLimit: "You have reached the maximum limit of 5 votes!",
    alertAlreadyVoted: "You have already voted for this place!",
    restaurant: "Restaurant",
    streetFood: "Street Food",
  },
};

const initialPlaces = [
  {
    id: 1,
    city: "Napoli",
    name: "L'Antica Pizzeria da Michele",
    type: "Ristorante",
    description:
      "Un'istituzione. Solo Margherita e Marinara, ma sono la fine del mondo.",
    votes: 542,
    localScore: 9.8,
    address: "Via Cesare Sersale, 1",
    imageUrl:
      "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=500&q=80",
  },
  {
    id: 2,
    city: "Napoli",
    name: "Friggitoria Fiorenzano",
    type: "Street Food",
    description:
      "Il vero cuoppo napoletano. Frittura leggera e croccante, perfetto per passeggiare.",
    votes: 489,
    localScore: 9.6,
    address: "Via Pignasecca, 48",
    imageUrl:
      "https://images.unsplash.com/photo-1626200419188-f56cedcc2bce?w=500&q=80",
  },
  {
    id: 3,
    city: "Napoli",
    name: "Trattoria da Nennella",
    type: "Ristorante",
    description:
      "Pasta e patate con la provola indimenticabile. Atmosfera verace e chiassosa, vera Napoli.",
    votes: 450,
    localScore: 9.5,
    address: "Vico Lungo Teatro Nuovo, 103",
    imageUrl:
      "https://images.unsplash.com/photo-1621510456681-2330135e5871?w=500&q=80",
  },
  {
    id: 7,
    city: "Roma",
    name: "Felice a Testaccio",
    type: "Ristorante",
    description:
      "La migliore Cacio e Pepe di Roma, mantecata direttamente al tavolo.",
    votes: 610,
    localScore: 9.7,
    address: "Via Mastro Giorgio, 29",
    imageUrl:
      "https://images.unsplash.com/photo-1612874742237-6526221588e3?w=500&q=80",
  },
  {
    id: 8,
    city: "Roma",
    name: "Trapizzino",
    type: "Street Food",
    description:
      "Tasche di pizza bianca ripiene dei grandi classici romani (pollo alla cacciatora, polpette al sugo).",
    votes: 520,
    localScore: 9.5,
    address: "Piazza Trilussa, 46",
    imageUrl:
      "https://images.unsplash.com/photo-1541592106381-b31e9677c0e5?w=500&q=80",
  },
  {
    id: 12,
    city: "Bologna",
    name: "Osteria dell'Orsa",
    type: "Ristorante",
    description:
      "Tagliatelle al ragù spettacolari a prezzi onesti. Sempre pieno di local e studenti.",
    votes: 490,
    localScore: 9.6,
    address: "Via Mentana, 1",
    imageUrl:
      "https://images.unsplash.com/photo-1626844131082-256783844137?w=500&q=80",
  },
  {
    id: 13,
    city: "Bologna",
    name: "Cremeria Santo Stefano",
    type: "Street Food",
    description:
      "Non è un pasto, ma il gelato qui è considerato sacro dai bolognesi.",
    votes: 450,
    localScore: 9.8,
    address: "Via Santo Stefano, 70c",
    imageUrl:
      "https://images.unsplash.com/photo-1563805042-7684c8a9e9ce?w=500&q=80",
  },
  {
    id: 14,
    city: "Modena",
    name: "Trattoria Aldina",
    type: "Ristorante",
    description:
      "Tortellini in brodo da sogno e un bollito che ti rimette al mondo.",
    votes: 580,
    localScore: 9.9,
    address: "Via Luigi Albinelli, 40",
    imageUrl:
      "https://images.unsplash.com/photo-1551183053-bf91a1d81141?w=500&q=80",
  },
];

export default function App() {
  const [language, setLanguage] = useState("it");
  const t = translations[language];

  const [currentView, setCurrentView] = useState("home");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCity, setSelectedCity] = useState(null);
  const [places, setPlaces] = useState([]);
  const [filterType, setFilterType] = useState("All");

  // Stati per Firebase & Auth
  const [user, setUser] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [isDbReady, setIsDbReady] = useState(false);

  // Form e UI States
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authForm, setAuthForm] = useState({ name: "", residenceCity: "" });
  const [newPlace, setNewPlace] = useState({
    name: "",
    city: "",
    type: "Ristorante",
    description: "",
    address: "",
  });
  const [imagePreview, setImagePreview] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = (message) => {
    setToast(message);
    setTimeout(() => setToast(null), 3500);
  };

  // 1. Inizializzazione Autenticazione (Gestisce gli errori senza bloccarsi)
  useEffect(() => {
    const initAuth = async () => {
      try {
        if (
          typeof __initial_auth_token !== "undefined" &&
          __initial_auth_token
        ) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          await signInAnonymously(auth);
        }
      } catch (e) {
        console.error("Firebase non configurato. Uso memoria locale.", e);
        setIsDbReady(true); // Sblocca l'interfaccia!
      }
    };
    initAuth();

    const unsubscribe = onAuthStateChanged(auth, setUser);
    return () => unsubscribe();
  }, []);

  // 2. Ascolto dati (Fail-Safe: se Firebase blocca, usa i dati di prova)
  useEffect(() => {
    let unsubProfile = () => {};

    if (user) {
      const profileRef = doc(
        db,
        "artifacts",
        appId,
        "users",
        user.uid,
        "profile",
        "data"
      );
      unsubProfile = onSnapshot(
        profileRef,
        (snap) => {
          if (snap.exists()) setCurrentUser(snap.data());
        },
        (err) => console.error("Errore lettura profilo", err)
      );
    }

    const placesRef = collection(
      db,
      "artifacts",
      appId,
      "public",
      "data",
      "places"
    );
    const unsubPlaces = onSnapshot(
      placesRef,
      (snap) => {
        if (snap.empty && !window.__seeded) {
          window.__seeded = true;
          if (user) {
            initialPlaces.forEach((p) =>
              addDoc(placesRef, p).catch((e) => console.error(e))
            );
          }
          setPlaces(initialPlaces);
          setIsDbReady(true);
        } else if (!snap.empty) {
          const pList = [];
          snap.forEach((d) => pList.push({ id: d.id, ...d.data() }));
          setPlaces(pList);
          setIsDbReady(true);
        }
      },
      (err) => {
        // SISTEMA SALVAVITA: Se Firebase rifiuta la connessione, carica la memoria locale!
        console.warn("Accesso Cloud Negato. Caricamento dati locali.");
        setPlaces(initialPlaces);
        setIsDbReady(true);
      }
    );

    return () => {
      unsubProfile();
      unsubPlaces();
    };
  }, [user]);

  const availableCities = useMemo(() => {
    const cities = places.map((p) => p.city);
    return [...new Set(cities)].sort();
  }, [places]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    const cityMatch = availableCities.find(
      (c) => c.toLowerCase() === searchQuery.toLowerCase().trim()
    );

    if (cityMatch) {
      setSelectedCity(cityMatch);
      setCurrentView("city");
      setSearchQuery("");
    } else {
      showToast(t.alertCityNotCovered);
    }
  };

  // Funzione Salva Profilo Infallibile
  const saveProfile = async (e) => {
    e.preventDefault();
    if (authForm.name && authForm.residenceCity) {
      const profileData = {
        name: authForm.name,
        residenceCity: authForm.residenceCity.trim(),
        votedPlaces: currentUser ? currentUser.votedPlaces || [] : [],
      };

      // Prova a salvare in Cloud, se fallisce salva comunque localmente
      if (user) {
        try {
          const pRef = doc(
            db,
            "artifacts",
            appId,
            "users",
            user.uid,
            "profile",
            "data"
          );
          await setDoc(pRef, profileData);
        } catch (error) {
          console.error("Cloud Error:", error);
        }
      }

      setCurrentUser(profileData);
      setShowAuthModal(false);
      showToast(t.saveProfile + " ✅");
    }
  };

  const handleAddPlaceClick = () => {
    if (!currentUser) {
      showToast(t.alertNeedAuthSuggest);
      setShowAuthModal(true);
      return;
    }
    setNewPlace({ ...newPlace, city: currentUser.residenceCity });
    setImagePreview(null);
    setCurrentView("add");
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => setImagePreview(ev.target.result);
      reader.readAsDataURL(file);
    }
  };

  const handleAddPlace = async (e) => {
    e.preventDefault();
    if (!newPlace.name || !newPlace.city || !newPlace.description) return;

    if (
      newPlace.city.toLowerCase() !== currentUser.residenceCity.toLowerCase()
    ) {
      showToast(t.alertWrongCitySuggest);
      return;
    }

    const newEntry = {
      ...newPlace,
      id: Date.now().toString(),
      votes: 1,
      localScore: 10.0,
      imageUrl: imagePreview || defaultFoodImage,
    };

    if (user) {
      try {
        const placesRef = collection(
          db,
          "artifacts",
          appId,
          "public",
          "data",
          "places"
        );
        const docRef = await addDoc(placesRef, newEntry);
        newEntry.id = docRef.id;
      } catch (error) {
        console.error("Cloud Error:", error);
      }
    }

    setPlaces([...places, newEntry]);
    showToast(t.alertThanks);
    setCurrentView("home");
    setNewPlace({
      name: "",
      city: "",
      type: "Ristorante",
      description: "",
      address: "",
    });
    setImagePreview(null);
  };

  const handleVote = async (id) => {
    const place = places.find((p) => p.id === id);
    if (!currentUser) {
      showToast(t.alertNeedAuthVote);
      setShowAuthModal(true);
      return;
    }
    if (place.city.toLowerCase() !== currentUser.residenceCity.toLowerCase()) {
      showToast(`${t.alertWrongCityVote} ${currentUser.residenceCity}.`);
      return;
    }

    const userVotes = currentUser.votedPlaces || [];
    if (userVotes.includes(id)) {
      showToast(t.alertAlreadyVoted);
      return;
    }
    if (userVotes.length >= 5) {
      showToast(t.alertVoteLimit);
      return;
    }

    const newVotesArray = [...userVotes, id];

    if (user) {
      try {
        const placeRef = doc(
          db,
          "artifacts",
          appId,
          "public",
          "data",
          "places",
          id
        );
        await updateDoc(placeRef, { votes: increment(1) });
        const profileRef = doc(
          db,
          "artifacts",
          appId,
          "users",
          user.uid,
          "profile",
          "data"
        );
        await updateDoc(profileRef, { votedPlaces: newVotesArray });
      } catch (error) {
        console.error("Cloud Error:", error);
      }
    }

    // Aggiornamento garantito dell'interfaccia locale
    setPlaces(
      places.map((p) => (p.id === id ? { ...p, votes: p.votes + 1 } : p))
    );
    setCurrentUser({ ...currentUser, votedPlaces: newVotesArray });
    showToast("Voto registrato con successo! 💖");
  };

  const cityTop5 = useMemo(() => {
    if (!selectedCity) return [];
    let filtered = places.filter((p) => p.city === selectedCity);
    if (filterType !== "All")
      filtered = filtered.filter((p) => p.type === filterType);
    return filtered.sort((a, b) => b.votes - a.votes).slice(0, 5);
  }, [places, selectedCity, filterType]);

  // Schermata di caricamento iniziale
  if (!isDbReady) {
    return (
      <div className="min-h-screen bg-orange-50 flex flex-col items-center justify-center gap-4">
        <Loader2 className="animate-spin text-orange-500" size={48} />
        <p className="text-stone-500 font-bold animate-pulse">
          Connessione al Cloud in corso...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-orange-50 font-sans text-stone-800 relative">
      {/* Toast Notification (Sostituisce l'Alert) */}
      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 animate-in slide-in-from-bottom-5 fade-in duration-300 w-max max-w-[90vw]">
          <div className="bg-stone-900 text-white px-6 py-4 rounded-full shadow-2xl font-bold flex items-center justify-center gap-3 text-sm sm:text-base border border-stone-700">
            <Bell size={20} className="text-orange-400 shrink-0" />
            <span className="truncate">{toast}</span>
          </div>
        </div>
      )}

      {/* Navbar con Logo Integrato (SVG) */}
      <nav className="bg-white shadow-sm sticky top-0 z-30">
        <div className="max-w-5xl mx-auto px-4 py-3 flex justify-between items-center">
          <div
            className="flex items-center gap-2 cursor-pointer"
            onClick={() => setCurrentView("home")}
          >
            <LogoIcon />
            <span className="text-xl sm:text-2xl font-black tracking-tight hidden sm:inline ml-1">
              <span className="text-orange-500">Cibo</span>
              <span className="text-green-800">DiZona</span>
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <div className="flex items-center gap-1 bg-stone-100 p-1 rounded-full mr-1 sm:mr-2 border border-stone-200">
              <button
                onClick={() => setLanguage("it")}
                className={`w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center rounded-full transition-all ${
                  language === "it"
                    ? "bg-white shadow-sm scale-110"
                    : "opacity-50 hover:opacity-100 grayscale"
                }`}
              >
                🇮🇹
              </button>
              <button
                onClick={() => setLanguage("en")}
                className={`w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center rounded-full transition-all ${
                  language === "en"
                    ? "bg-white shadow-sm scale-110"
                    : "opacity-50 hover:opacity-100 grayscale"
                }`}
              >
                🇬🇧
              </button>
            </div>

            {currentUser ? (
              <div
                onClick={() => setShowAuthModal(true)}
                className="flex items-center gap-2 mr-1 sm:mr-2 bg-orange-100 px-3 py-1.5 rounded-full cursor-pointer hover:bg-orange-200 transition-colors"
              >
                <UserCircle size={18} className="text-orange-600" />
                <span className="text-sm font-bold text-orange-800 hidden sm:inline">
                  {currentUser.name} (
                  {5 - (currentUser.votedPlaces?.length || 0)})
                </span>
              </div>
            ) : (
              <button
                onClick={() => setShowAuthModal(true)}
                className="flex items-center gap-1 text-sm font-bold text-stone-600 hover:text-orange-600 transition-colors mr-1 sm:mr-2"
              >
                <UserCircle size={20} />
                <span className="hidden sm:inline">{t.becomeLocal}</span>
              </button>
            )}
            <button
              onClick={handleAddPlaceClick}
              className="flex items-center gap-1 text-sm font-semibold text-orange-600 border-2 border-orange-200 bg-orange-50 px-3 sm:px-4 py-2 rounded-full hover:bg-orange-100 transition-colors shadow-sm shrink-0"
            >
              <Plus size={16} />
              <span className="hidden sm:inline">{t.suggestPlace}</span>
              <span className="sm:hidden">{t.suggest}</span>
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-5xl mx-auto px-4 py-6 sm:py-8">
        {currentView === "home" && (
          <div className="animate-in fade-in duration-500">
            <div className="bg-orange-500 rounded-[2rem] p-8 sm:p-14 text-center text-white shadow-2xl mb-12 relative overflow-hidden">
              <div className="relative z-10">
                <div className="mb-6 inline-block bg-[#FFF7ED] px-6 py-2 rounded-full shadow-sm">
                  <span className="text-xl sm:text-2xl font-black tracking-tight">
                    <span className="text-orange-500">Cibo</span>
                    <span className="text-green-800">DiZona</span>
                  </span>
                </div>

                <h1 className="text-4xl sm:text-6xl font-black mb-6 leading-tight">
                  {t.heroTitle1} <br className="sm:hidden" /> {t.heroTitle2}
                </h1>
                <p className="text-orange-50 text-base sm:text-xl mb-10 max-w-2xl mx-auto font-medium leading-relaxed">
                  {t.heroSubtitle}
                </p>

                <form
                  onSubmit={handleSearch}
                  className="max-w-2xl mx-auto relative flex items-center"
                >
                  <MapPin
                    className="absolute left-5 text-orange-500 z-10"
                    size={24}
                  />
                  <input
                    type="text"
                    placeholder={t.wherePlaceholder}
                    className="w-full pl-14 pr-28 sm:pr-36 py-4 sm:py-5 rounded-full text-stone-800 text-lg sm:text-xl font-medium shadow-xl focus:outline-none focus:ring-4 focus:ring-orange-300 transition-all placeholder:text-stone-400"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                  <button
                    type="submit"
                    className="absolute right-2 sm:right-3 bg-stone-900 text-white px-5 sm:px-8 py-2.5 sm:py-3.5 rounded-full font-bold text-base sm:text-lg hover:bg-stone-800 transition-colors shadow-lg active:scale-95"
                  >
                    {t.searchBtn}
                  </button>
                </form>
              </div>
            </div>

            <div>
              <div className="flex items-center gap-3 mb-6 sm:mb-8">
                <Star
                  className="text-orange-500 drop-shadow-sm shrink-0"
                  fill="currentColor"
                  size={26}
                />
                <h2 className="text-2xl sm:text-3xl font-black text-stone-800">
                  {t.whereAreYou}
                </h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                {availableCities.map((city) => {
                  const cityPlaces = places.filter((p) => p.city === city);
                  const coverImage = cityPlaces.sort(
                    (a, b) => b.votes - a.votes
                  )[0]?.imageUrl;

                  return (
                    <div
                      key={city}
                      onClick={() => {
                        setSelectedCity(city);
                        setCurrentView("city");
                        setFilterType("All");
                      }}
                      className="bg-white rounded-[1.5rem] p-3 shadow-md hover:shadow-xl cursor-pointer transition-all group overflow-hidden border border-stone-100"
                    >
                      <div className="h-44 sm:h-40 rounded-2xl overflow-hidden mb-4 relative">
                        <img
                          src={coverImage || defaultFoodImage}
                          alt={city}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-stone-900/70 to-transparent"></div>
                        <h3 className="absolute bottom-4 left-4 text-3xl font-black text-white">
                          {city}
                        </h3>
                      </div>
                      <div className="px-3 pb-2 flex justify-between items-center">
                        <p className="text-stone-500 font-medium text-sm sm:text-base">
                          <span className="font-bold text-orange-600">
                            {cityPlaces.length}
                          </span>{" "}
                          {t.recommendedPlaces}
                        </p>
                        <div className="bg-orange-50 text-orange-600 p-2 rounded-full group-hover:bg-orange-100 transition-colors">
                          <Navigation size={18} />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {currentView === "city" && (
          <div className="animate-in slide-in-from-bottom-4 duration-300">
            <button
              onClick={() => setCurrentView("home")}
              className="text-stone-500 hover:text-stone-800 font-bold mb-6 flex items-center gap-2 bg-white px-4 py-2 rounded-full shadow-sm w-fit transition-colors text-sm sm:text-base"
            >
              {t.backToMap}
            </button>

            <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 sm:mb-10 gap-6">
              <div>
                <h1 className="text-4xl sm:text-5xl font-black text-stone-900 mb-4 tracking-tight leading-normal sm:leading-tight">
                  {t.top5Of} <br className="sm:hidden" />
                  <span className="text-orange-600 bg-orange-100 px-3 py-1.5 rounded-xl inline-block mt-2 sm:mt-0">
                    {selectedCity}
                  </span>
                </h1>
                <p className="text-stone-500 text-base sm:text-lg flex items-start gap-2.5 font-medium leading-relaxed">
                  <Info size={20} className="text-orange-400 mt-0.5 shrink-0" />{" "}
                  {t.rankingInfo}
                </p>
              </div>

              <div className="flex flex-wrap gap-2 w-full sm:w-auto mt-4 sm:mt-0">
                {["All", "Ristorante", "Street Food"].map((type) => (
                  <button
                    key={type}
                    onClick={() => setFilterType(type)}
                    className={`px-4 py-2.5 sm:px-6 rounded-full text-sm font-bold transition-all flex-grow sm:flex-grow-0 text-center border ${
                      filterType === type
                        ? "bg-stone-900 text-white border-stone-900 shadow-md scale-105"
                        : "bg-white text-stone-600 border-stone-200 hover:border-stone-300 hover:bg-stone-50 shadow-sm"
                    }`}
                  >
                    {type === "All"
                      ? t.allPlaces
                      : type === "Ristorante"
                      ? t.restaurant
                      : t.streetFood}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-6">
              {cityTop5.length > 0 ? (
                cityTop5.map((place, index) => (
                  <div
                    key={place.id}
                    className="bg-white rounded-[2rem] p-4 shadow-md border border-stone-100 flex flex-col sm:flex-row gap-5 sm:gap-6 relative group hover:shadow-lg transition-shadow"
                  >
                    <div className="absolute top-6 left-6 z-10 sm:hidden">
                      <div className="bg-white/95 backdrop-blur-md px-3 py-1.5 rounded-lg shadow-md font-black text-lg text-orange-600 border border-white/50">
                        #{index + 1}
                      </div>
                    </div>

                    <div className="hidden sm:flex flex-col items-center justify-center w-16 shrink-0">
                      <span
                        className={`text-6xl font-black drop-shadow-sm ${
                          index === 0
                            ? "text-yellow-400"
                            : index === 1
                            ? "text-stone-300"
                            : index === 2
                            ? "text-amber-600"
                            : "text-stone-200"
                        }`}
                      >
                        {index + 1}
                      </span>
                    </div>

                    <div className="w-full sm:w-64 h-56 sm:h-auto shrink-0 overflow-hidden rounded-[1.5rem] relative bg-stone-100">
                      <img
                        src={place.imageUrl || defaultFoodImage}
                        alt={place.name}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="flex-1 py-1 flex flex-col justify-center">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <div className="flex flex-wrap items-center gap-2 mb-2">
                            <span
                              className={`text-[11px] sm:text-xs font-black px-2.5 py-1.5 rounded-lg uppercase tracking-wide ${
                                place.type === "Ristorante"
                                  ? "bg-blue-100 text-blue-800"
                                  : "bg-green-100 text-green-800"
                              }`}
                            >
                              {place.type === "Ristorante"
                                ? t.restaurant
                                : t.streetFood}
                            </span>
                            <span className="flex items-center gap-1.5 text-[11px] sm:text-xs font-black text-orange-700 bg-orange-100 px-2.5 py-1.5 rounded-lg">
                              <Award size={14} /> Score: {place.localScore}
                            </span>
                          </div>
                          <h2 className="text-2xl sm:text-3xl font-black text-stone-900 leading-tight mb-2.5 mt-1">
                            {place.name}
                          </h2>
                          <p className="text-stone-500 text-sm font-medium flex items-start gap-1.5 leading-relaxed">
                            <MapPin size={16} className="shrink-0 mt-0.5" />{" "}
                            {place.address}
                          </p>
                        </div>
                      </div>
                      <p className="text-stone-700 text-base sm:text-lg mt-3 bg-orange-50/50 p-4 rounded-2xl border border-orange-100/50 font-medium leading-relaxed">
                        "{place.description}"
                      </p>
                    </div>

                    <div className="flex sm:flex-col items-center justify-center sm:justify-center gap-3 sm:w-28 shrink-0 bg-stone-50 rounded-[1.5rem] p-4 sm:p-2 mt-2 sm:mt-0">
                      <button
                        onClick={() => handleVote(place.id)}
                        className={`text-white p-4 sm:p-3 rounded-2xl shadow-lg transition-all active:scale-90 hover:-translate-y-1 ${
                          (currentUser?.votedPlaces || []).includes(place.id)
                            ? "bg-red-500 hover:bg-red-600 shadow-red-200"
                            : "bg-orange-500 hover:bg-orange-600 shadow-orange-200"
                        }`}
                      >
                        <Heart className="fill-white" size={24} />
                      </button>
                      <div className="text-center">
                        <span className="block font-black text-2xl text-stone-800 leading-none">
                          {place.votes}
                        </span>
                        <span className="text-[10px] sm:text-xs text-stone-500 font-bold uppercase tracking-wider">
                          {t.localVotes}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-16 bg-white rounded-[2rem] border-2 border-stone-200 border-dashed">
                  <h3 className="text-2xl font-bold text-stone-800 mb-2">
                    {t.noPlacesFound}
                  </h3>
                  <p className="text-stone-500 text-lg">{t.beFirstLocal}</p>
                </div>
              )}
            </div>
          </div>
        )}

        {currentView === "add" && (
          <div className="max-w-3xl mx-auto animate-in zoom-in-95 duration-300">
            <button
              onClick={() => setCurrentView("home")}
              className="text-stone-500 hover:text-stone-800 font-bold mb-6 flex items-center gap-2 bg-white px-4 py-2 rounded-full shadow-sm w-fit transition-colors text-sm sm:text-base"
            >
              {t.cancel}
            </button>

            <div className="bg-white rounded-[2rem] p-6 sm:p-10 shadow-2xl border border-stone-100">
              <div className="flex items-center gap-4 mb-8">
                <div className="bg-green-100 text-green-600 p-3 sm:p-4 rounded-2xl shadow-inner shrink-0">
                  <Camera
                    fill="currentColor"
                    className="text-green-200"
                    size={28}
                  />
                </div>
                <div>
                  <h2 className="text-2xl sm:text-3xl font-black text-stone-900 leading-tight">
                    {t.suggestTitle}
                  </h2>
                  <p className="text-stone-500 font-medium text-sm sm:text-lg mt-1 leading-relaxed">
                    {t.suggestSubtitle} {currentUser?.residenceCity}.
                  </p>
                </div>
              </div>

              <form onSubmit={handleAddPlace} className="space-y-6">
                <div className="mb-6">
                  <label className="block text-sm font-bold text-stone-700 mb-2">
                    {t.photoLabel}
                  </label>
                  <div className="relative group border-2 border-dashed border-stone-300 rounded-[1.5rem] overflow-hidden hover:border-orange-500 transition-colors bg-stone-50 h-48 sm:h-56 flex flex-col items-center justify-center text-center px-4">
                    {imagePreview ? (
                      <img
                        src={imagePreview}
                        alt="Anteprima"
                        className="absolute inset-0 w-full h-full object-cover z-0"
                      />
                    ) : (
                      <div className="z-10 flex flex-col items-center">
                        <ImageIcon size={40} className="text-stone-300 mb-3" />
                        <p className="text-stone-600 font-semibold text-sm sm:text-base">
                          {t.photoPlaceholder}
                        </p>
                      </div>
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20"
                    />
                  </div>
                </div>

                <input
                  required
                  type="text"
                  placeholder={t.placeNamePlaceholder}
                  className="w-full border-2 border-stone-200 rounded-2xl px-5 py-4 focus:border-orange-500 transition-all text-base sm:text-lg font-medium outline-none"
                  value={newPlace.name}
                  onChange={(e) =>
                    setNewPlace({ ...newPlace, name: e.target.value })
                  }
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                  <input
                    required
                    disabled
                    type="text"
                    className="w-full border-2 border-stone-200 rounded-2xl px-5 py-4 bg-stone-100 text-stone-500 text-base sm:text-lg font-medium"
                    value={newPlace.city}
                  />
                  <select
                    className="w-full border-2 border-stone-200 rounded-2xl px-5 py-4 focus:border-orange-500 bg-white transition-all text-base sm:text-lg font-medium outline-none"
                    value={newPlace.type}
                    onChange={(e) =>
                      setNewPlace({ ...newPlace, type: e.target.value })
                    }
                  >
                    <option value="Ristorante">{t.restaurant}</option>
                    <option value="Street Food">{t.streetFood}</option>
                  </select>
                </div>

                <input
                  type="text"
                  placeholder={t.addressPlaceholder}
                  className="w-full border-2 border-stone-200 rounded-2xl px-5 py-4 focus:border-orange-500 transition-all text-base sm:text-lg font-medium outline-none"
                  value={newPlace.address}
                  onChange={(e) =>
                    setNewPlace({ ...newPlace, address: e.target.value })
                  }
                />

                <textarea
                  required
                  rows="4"
                  placeholder={t.whyGoPlaceholder}
                  className="w-full border-2 border-stone-200 rounded-2xl px-5 py-4 focus:border-orange-500 transition-all resize-none text-base sm:text-lg font-medium outline-none"
                  value={newPlace.description}
                  onChange={(e) =>
                    setNewPlace({ ...newPlace, description: e.target.value })
                  }
                ></textarea>

                <button
                  type="submit"
                  className="w-full bg-stone-900 hover:bg-black text-white font-black text-lg py-4 sm:py-5 rounded-2xl shadow-xl transition-all"
                >
                  {t.publishBtn}
                </button>
              </form>
            </div>
          </div>
        )}
      </main>

      {/* Modal Autenticazione */}
      {showAuthModal && (
        <div className="fixed inset-0 bg-stone-900/60 backdrop-blur-md flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-[2rem] p-8 sm:p-10 w-full max-w-md shadow-2xl relative">
            <button
              onClick={() => setShowAuthModal(false)}
              className="absolute top-5 right-5 text-stone-400 hover:text-stone-900 bg-stone-100 p-2 rounded-full"
            >
              <X size={20} />
            </button>
            <div className="text-center mb-8 mt-2">
              <div className="bg-gradient-to-br from-orange-400 to-red-500 text-white w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6 shadow-md">
                <UserCircle size={40} />
              </div>
              <h2 className="text-2xl sm:text-3xl font-black leading-tight">
                {currentUser ? t.modalTitleEdit : t.modalTitleAuth}
              </h2>
              <p className="text-stone-500 font-medium mt-3 text-sm sm:text-base leading-relaxed">
                {t.modalSubtitle}
              </p>
            </div>
            <form onSubmit={saveProfile} className="space-y-4">
              <input
                required
                type="text"
                placeholder={t.namePlaceholder}
                className="w-full border-2 border-stone-200 rounded-xl px-5 py-4 font-medium text-base sm:text-lg focus:border-orange-500 outline-none"
                value={authForm.name || (currentUser ? currentUser.name : "")}
                onChange={(e) =>
                  setAuthForm({ ...authForm, name: e.target.value })
                }
              />
              <input
                required
                type="text"
                placeholder={t.provincePlaceholder}
                className="w-full border-2 border-stone-200 rounded-xl px-5 py-4 font-medium text-base sm:text-lg focus:border-orange-500 outline-none"
                value={
                  authForm.residenceCity ||
                  (currentUser ? currentUser.residenceCity : "")
                }
                onChange={(e) =>
                  setAuthForm({ ...authForm, residenceCity: e.target.value })
                }
              />
              <button
                type="submit"
                className="w-full bg-orange-600 hover:bg-orange-700 text-white font-black text-lg py-4 rounded-xl shadow-lg mt-2"
              >
                {t.saveProfile}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
