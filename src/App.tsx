import { useState, useMemo, useEffect } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceDot, ReferenceLine } from 'recharts';
import { Calculator, Plus, Trash2, Wine, Beer, Beaker, Car, Clock, Utensils, UtensilsCrossed, RefreshCw, Info, MapPin, Phone, AlertTriangle, ExternalLink, Menu, X } from 'lucide-react';
import { motion, AnimatePresence, useMotionValue, useSpring, useTransform } from 'motion/react';
import { cn } from './lib/utils';

function deg2rad(deg: number) {
  return deg * (Math.PI / 180);
}

function getDistanceKM(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371; // Raggio della terra in km
  const dLat = deg2rad(lat2 - lat1);
  const dLon = deg2rad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

const TAXI_CITIES = [
  { name: 'Bari', lat: 41.1171, lon: 16.8719, taxiName: 'Apulia Taxi Bari', number: '0805543333' },
  { name: 'Bergamo', lat: 45.6983, lon: 9.6773, taxiName: 'Radio Taxi Bergamo', number: '0354519090' },
  { name: 'Bologna', lat: 44.4949, lon: 11.3426, taxiName: 'Cotabo', number: '051372727' },
  { name: 'Bolzano', lat: 46.4908, lon: 11.3398, taxiName: 'Radio Taxi Bolzano', number: '0471981111' },
  { name: 'Brescia', lat: 45.5416, lon: 10.2118, taxiName: 'Radio Taxi Brescia', number: '03035111' },
  { name: 'Cagliari', lat: 39.2238, lon: 9.1216, taxiName: 'Rossoblù Taxi Cagliari', number: '0706655' },
  { name: 'Catania', lat: 37.5079, lon: 15.0830, taxiName: 'Social Taxi Catania', number: '0958833' },
  { name: 'Firenze', lat: 43.7696, lon: 11.2558, taxiName: 'SoCoTa Firenze', number: '0554242' },
  { name: 'Genova', lat: 44.4056, lon: 8.9463, taxiName: 'Radio Taxi Genova', number: '0105966' },
  { name: 'Livorno', lat: 43.5485, lon: 10.3106, taxiName: 'Consorzio Taxi Livorno', number: '0586883377' },
  { name: 'Messina', lat: 38.1938, lon: 15.5540, taxiName: 'Radio Taxi Messina', number: '0906505' },
  { name: 'Milano', lat: 45.4642, lon: 9.1900, taxiName: 'Taxiblu', number: '028585' },
  { name: 'Modena', lat: 44.6471, lon: 10.9252, taxiName: 'Cotamo Modena', number: '059374242' },
  { name: 'Monza', lat: 45.5845, lon: 9.2735, taxiName: 'Radio Taxi Monza', number: '03936379' },
  { name: 'Napoli', lat: 40.8518, lon: 14.2681, taxiName: 'Consortaxi', number: '0818888' },
  { name: 'Padova', lat: 45.4064, lon: 11.8768, taxiName: 'Radio Taxi Padova', number: '049651333' },
  { name: 'Palermo', lat: 38.1157, lon: 13.3615, taxiName: 'Radio Taxi Palermo', number: '0916878' },
  { name: 'Parma', lat: 44.8015, lon: 10.3279, taxiName: 'Radio Taxi Parma', number: '0521252525' },
  { name: 'Perugia', lat: 43.1107, lon: 12.3908, taxiName: 'Radio Taxi Perugia', number: '0755004888' },
  { name: 'Reggio Emilia', lat: 44.6982, lon: 10.6312, taxiName: 'Consorzio Taxi Reggio', number: '052240000' },
  { name: 'Rimini', lat: 44.0575, lon: 12.5653, taxiName: 'Radio Taxi Rimini', number: '054150020' },
  { name: 'Roma', lat: 41.9028, lon: 12.4964, taxiName: 'Radio Taxi Roma', number: '063570' },
  { name: 'Salerno', lat: 40.6780, lon: 14.7564, taxiName: 'Radio Taxi Salerno', number: '089757575' },
  { name: 'Taranto', lat: 40.4644, lon: 17.2470, taxiName: 'Radio Taxi Taranto', number: '0997354854' },
  { name: 'Torino', lat: 45.0703, lon: 7.6869, taxiName: 'Pronto Taxi', number: '0115730' },
  { name: 'Trento', lat: 46.0704, lon: 11.1211, taxiName: 'Radio Taxi Trento', number: '0461930002' },
  { name: 'Venezia', lat: 45.4408, lon: 12.3155, taxiName: 'Venezia Taxi', number: '0415964' },
  { name: 'Verona', lat: 45.4384, lon: 10.9916, taxiName: 'Unione Radiotaxi Verona', number: '045532666' },
];

interface Drink {
  id: string;
  name: string;
  volumeML: number;
  abv: number;
  quantity: number;
}

interface Hospital {
  name: string;
  distance: number;
  lat: number;
  lon: number;
  phone?: string;
}

interface PastSession {
  id: string;
  date: string;
  drinks: { name: string; volumeML: number; abv: number; quantity: number }[];
  peakBac: number;
  riskPeak: number;
}

const DEFAULT_PRESETS = [
  { id: 'preset-beer', name: 'Birra Media', volumeML: 400, abv: 5.0, iconName: 'beer' },
  { id: 'preset-wine', name: 'Calice di Vino', volumeML: 125, abv: 12.0, iconName: 'wine' },
  { id: 'preset-cocktail', name: 'Cocktail', volumeML: 150, abv: 11.0, iconName: 'cocktail' },
  { id: 'preset-shot', name: 'Shot', volumeML: 40, abv: 40.0, iconName: 'shot' },
];

const ICON_MAP: Record<string, React.ComponentType<any>> = {
  beer: Beer,
  wine: Wine,
  cocktail: Beaker,
  shot: Beaker
};

function AnimatedNumber({ value }: { value: number }) {
  const mv = useMotionValue(0);
  const spring = useSpring(mv, { bounce: 0, duration: 800 });
  const display = useTransform(spring, (v) => v.toFixed(2));
  
  useEffect(() => {
    mv.set(value);
  }, [value, mv]);
  
  return <motion.span>{display}</motion.span>;
}

function AnimatedRisk({ value }: { value: number }) {
  const mv = useMotionValue(1);
  const spring = useSpring(mv, { bounce: 0, duration: 800 });
  const display = useTransform(spring, (v) => v.toFixed(1) + 'x');
  
  useEffect(() => {
    mv.set(value);
  }, [value, mv]);
  
  return <motion.span>{display}</motion.span>;
}

export default function App() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isInstalled, setIsInstalled] = useState(false);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handler);

    if (window.matchMedia('(display-mode: standalone)').matches || (navigator as any).standalone) {
      setIsInstalled(true);
    }

    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setIsInstalled(true);
      setDeferredPrompt(null);
    }
    setIsMenuOpen(false);
  };

  const [weight, setWeight] = useState<number | ''>(() => {
    const saved = localStorage.getItem('schiantometro_weight');
    return saved !== null && saved !== '' && !isNaN(Number(saved)) ? Number(saved) : 75;
  });
  const [sex, setSex] = useState<'M' | 'F'>(() => {
    const saved = localStorage.getItem('schiantometro_sex');
    return (saved === 'M' || saved === 'F') ? saved : 'M';
  });
  const [stomach, setStomach] = useState<'empty' | 'full'>(() => {
    const saved = localStorage.getItem('schiantometro_stomach');
    return (saved === 'empty' || saved === 'full') ? saved : 'empty';
  });
  const [drinkingDuration, setDrinkingDuration] = useState<number | ''>(() => {
    const saved = localStorage.getItem('schiantometro_duration');
    return saved !== null && saved !== '' && !isNaN(Number(saved)) ? Number(saved) : 2;
  });
  const [timeSinceLastDrink, setTimeSinceLastDrink] = useState<number | ''>(() => {
    const saved = localStorage.getItem('schiantometro_sinceLast');
    return saved !== null && saved !== '' && !isNaN(Number(saved)) ? Number(saved) : 0;
  });
  const [drinks, setDrinks] = useState<Drink[]>(() => {
    const saved = localStorage.getItem('schiantometro_drinks');
    if (saved !== null) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return [];
      }
    }
    return [];
  });
  const [customVolume, setCustomVolume] = useState<number | ''>('');
  const [customAbv, setCustomAbv] = useState<number | ''>('');
  const [splashes, setSplashes] = useState<{id: number, x: number, y: number}[]>([]);

  const [taxiCity, setTaxiCity] = useState<typeof TAXI_CITIES[0] | null>(() => {
    const saved = localStorage.getItem('schiantometro_taxiCity');
    if (saved !== null) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return null;
      }
    }
    return null;
  });
  const [gpsError, setGpsError] = useState<string | null>(null);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [detectedDistance, setDetectedDistance] = useState<number | null>(null);
  const [drunkBlurActive, setDrunkBlurActive] = useState(false);
  const [activeTooltip, setActiveTooltip] = useState<string | null>(null);
  const [menuSubPage, setMenuSubPage] = useState<'main' | 'settings' | 'install' | 'history' | 'backup' | 'reset' | 'formula' | 'privacy'>('main');

  // --- GDPR Cookie Consent ---
  const [cookieConsent, setCookieConsent] = useState<'pending' | 'accepted' | 'rejected'>(() => {
    const saved = localStorage.getItem('schiantometro_cookie_consent');
    if (saved === 'accepted' || saved === 'rejected') return saved;
    return 'pending';
  });

  const handleCookieAccept = () => {
    setCookieConsent('accepted');
    localStorage.setItem('schiantometro_cookie_consent', 'accepted');
  };

  const handleCookieReject = () => {
    setCookieConsent('rejected');
    localStorage.setItem('schiantometro_cookie_consent', 'rejected');
  };

  const handleCookieRevoke = () => {
    setCookieConsent('pending');
    localStorage.removeItem('schiantometro_cookie_consent');
  };

  const openMenu = () => {
    setMenuSubPage('main');
    setIsMenuOpen(true);
  };

  const [history, setHistory] = useState<PastSession[]>(() => {
    const saved = localStorage.getItem('schiantometro_history');
    if (saved !== null) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return [];
      }
    }
    return [];
  });

  const [presets, setPresets] = useState<typeof DEFAULT_PRESETS>(() => {
    const saved = localStorage.getItem('schiantometro_presets');
    if (saved !== null) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return DEFAULT_PRESETS;
      }
    }
    return DEFAULT_PRESETS;
  });

  const [newPresetName, setNewPresetName] = useState('');
  const [newPresetVolume, setNewPresetVolume] = useState<number | ''>('');
  const [newPresetAbv, setNewPresetAbv] = useState<number | ''>('');
  const [newPresetIcon, setNewPresetIcon] = useState('cocktail');

  useEffect(() => {
    localStorage.setItem('schiantometro_weight', String(weight));
  }, [weight]);

  useEffect(() => {
    localStorage.setItem('schiantometro_sex', sex);
  }, [sex]);

  useEffect(() => {
    localStorage.setItem('schiantometro_stomach', stomach);
  }, [stomach]);

  useEffect(() => {
    localStorage.setItem('schiantometro_duration', String(drinkingDuration));
  }, [drinkingDuration]);

  useEffect(() => {
    localStorage.setItem('schiantometro_sinceLast', String(timeSinceLastDrink));
  }, [timeSinceLastDrink]);

  useEffect(() => {
    localStorage.setItem('schiantometro_drinks', JSON.stringify(drinks));
  }, [drinks]);

  useEffect(() => {
    if (taxiCity) {
      localStorage.setItem('schiantometro_taxiCity', JSON.stringify(taxiCity));
    } else {
      localStorage.removeItem('schiantometro_taxiCity');
    }
  }, [taxiCity]);;

  useEffect(() => {
    localStorage.setItem('schiantometro_history', JSON.stringify(history));
  }, [history]);

  useEffect(() => {
    localStorage.setItem('schiantometro_presets', JSON.stringify(presets));
  }, [presets]);

  const deletePreset = (id: string) => {
    if (presets.length <= 1) {
      alert("Devi avere almeno un tasto rapido!");
      return;
    }
    setPresets(prev => prev.filter(p => p.id !== id));
  };

  const addCustomPreset = () => {
    const vol = Number(newPresetVolume);
    const abvVal = Number(newPresetAbv);
    if (newPresetName.trim() && vol > 0 && abvVal > 0) {
      const newP = {
        id: 'preset-' + Math.random().toString(36).substring(2, 9),
        name: newPresetName.trim(),
        volumeML: vol,
        abv: abvVal,
        iconName: newPresetIcon
      };
      setPresets(prev => [...prev, newP]);
      setNewPresetName('');
      setNewPresetVolume('');
      setNewPresetAbv('');
    } else {
      alert("Compila tutti i campi correttamente per aggiungere il tasto rapido.");
    }
  };

  const startNewSession = () => {
    if (drinks.length > 0) {
      const newSession: PastSession = {
        id: Math.random().toString(36).substring(2, 9),
        date: new Date().toLocaleString('it-IT', { 
          day: '2-digit', 
          month: 'short', 
          year: 'numeric', 
          hour: '2-digit', 
          minute: '2-digit' 
        }),
        drinks: [...drinks],
        peakBac: bac,
        riskPeak: risk
      };
      setHistory(prev => [newSession, ...prev]);
    }
    
    // Clear active session
    setDrinks([]);
    setDrinkingDuration(2);
    setTimeSinceLastDrink(0);
    setStomach('empty');
    setIsMenuOpen(false);
  };

  const deleteHistoryItem = (id: string) => {
    setHistory(prev => prev.filter(item => item.id !== id));
  };

  const clearHistory = () => {
    if (confirm('Sei sicuro di voler cancellare tutto lo storico delle bevute?')) {
      setHistory([]);
    }
  };

  const exportToCSV = () => {
    if (history.length === 0) {
      alert("Non ci sono bevute da esportare nello storico!");
      return;
    }
    
    let csvContent = "sep=;\nID;Data;BAC Massimo (g/l);Rischio Incidente (x);Dettaglio Bevande\n";
    
    history.forEach(item => {
      const drinkDetails = item.drinks.map(d => `${d.name} x${d.quantity}`).join(', ');
      const row = [
        item.id,
        `"${item.date}"`,
        item.peakBac.toFixed(2),
        item.riskPeak.toFixed(1),
        `"${drinkDetails}"`
      ].join(';');
      csvContent += row + "\n";
    });
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `schiantometro_storico_${new Date().toISOString().slice(0,10)}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportBackupJSON = () => {
    if (history.length === 0) {
      alert("Non ci sono bevute da esportare nello storico!");
      return;
    }
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(history));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `schiantometro_backup_${new Date().toISOString().slice(0,10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleImportJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileReader = new FileReader();
    if (e.target.files && e.target.files[0]) {
      fileReader.readAsText(e.target.files[0], "UTF-8");
      fileReader.onload = (event) => {
        try {
          const parsed = JSON.parse(event.target?.result as string);
          if (Array.isArray(parsed)) {
            const isValid = parsed.every(item => 
              item && 
              typeof item.id === 'string' && 
              typeof item.date === 'string' && 
              Array.isArray(item.drinks) && 
              typeof item.peakBac === 'number'
            );
            if (isValid) {
              setHistory(prev => {
                const combined = [...parsed, ...prev];
                const unique = combined.filter((item, index, self) =>
                  index === self.findIndex((t) => t.id === item.id)
                );
                return unique;
              });
              alert("Storico importato con successo!");
            } else {
              alert("Il file di backup non è valido.");
            }
          } else {
            alert("Il file di backup deve contenere un elenco di bevute.");
          }
        } catch (error) {
          console.error(error);
          alert("Errore durante la lettura del file di backup.");
        }
      };
    }
  };

  const [hospitals, setHospitals] = useState<Hospital[]>([]);
  const [hospitalsLoading, setHospitalsLoading] = useState(false);
  const [hospitalsError, setHospitalsError] = useState<string | null>(null);

  useEffect(() => {
    if (drinks.length > 0) {
      setDrunkBlurActive(true);
      const timer = setTimeout(() => {
        setDrunkBlurActive(false);
      }, 2000);
      return () => clearTimeout(timer);
    } else {
      setDrunkBlurActive(false);
    }
  }, [drinks]);

  // --- Inject Microsoft Clarity ONLY after explicit cookie consent (GDPR Art.7) ---
  useEffect(() => {
    if (cookieConsent === 'accepted' && !(window as any).clarity) {
      (function(c: any, l: any, a: string, r: string, i: string, t?: any, y?: any) {
        c[a] = c[a] || function() { (c[a].q = c[a].q || []).push(arguments); };
        t = l.createElement(r); t.async = 1; t.src = 'https://www.clarity.ms/tag/' + i;
        y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y);
      })(window, document, 'clarity', 'script', 'xng7bm3wi9');
    }
  }, [cookieConsent]);

  const fetchNearbyHospitals = (lat: number, lon: number) => {
    setHospitalsLoading(true);
    setHospitalsError(null);
    setHospitals([]);
    
    // Overpass query for hospitals within 15km
    const query = `[out:json][timeout:8];(node["amenity"="hospital"](around:15000,${lat},${lon});way["amenity"="hospital"](around:15000,${lat},${lon});relation["amenity"="hospital"](around:15000,${lat},${lon}););out center;`;
    const url = `https://overpass-api.de/api/interpreter?data=${encodeURIComponent(query)}`;

    fetch(url)
      .then(res => {
        if (!res.ok) throw new Error("Errore di rete.");
        return res.json();
      })
      .then(data => {
        if (data.elements && data.elements.length > 0) {
          const list: Hospital[] = data.elements
            .map((el: any) => {
              const name = el.tags?.name || el.tags?.['name:it'] || 'Pronto Soccorso / Ospedale';
              const phone = el.tags?.phone || el.tags?.['contact:phone'] || el.tags?.['phone:emergency'] || '';
              const elLat = el.lat || el.center?.lat;
              const elLon = el.lon || el.center?.lon;
              const distance = getDistanceKM(lat, lon, elLat, elLon);
              return { name, distance, lat: elLat, lon: elLon, phone };
            })
            .filter((h: Hospital) => h.name && h.lat && h.lon)
            .sort((a: Hospital, b: Hospital) => a.distance - b.distance)
            .slice(0, 4);

          setHospitals(list);
          if (list.length === 0) {
            setHospitalsError('Nessun pronto soccorso trovato entro 15km.');
          }
        } else {
          setHospitals([]);
          setHospitalsError('Nessun pronto soccorso trovato entro 15km.');
        }
        setHospitalsLoading(false);
      })
      .catch(err => {
        console.error(err);
        setHospitalsError('Errore di connessione. Clicca il link per aprire direttamente Google Maps.');
        setHospitalsLoading(false);
      });
  };

  const detectEmergencyLocation = () => {
    setHospitalsLoading(true);
    setHospitalsError(null);
    setHospitals([]);
    if (!navigator.geolocation) {
      setHospitalsError('Geolocalizzazione non supportata dal browser.');
      setHospitalsLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        fetchNearbyHospitals(latitude, longitude);
      },
      (error) => {
        console.error(error);
        setHospitalsError('Accesso alla posizione negato o non disponibile.');
        setHospitalsLoading(false);
      },
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 60000 }
    );
  };

  const detectLocation = () => {
    setGpsLoading(true);
    setGpsError(null);
    if (!navigator.geolocation) {
      setGpsError('Geolocalizzazione non supportata dal browser.');
      setGpsLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        let nearest = null;
        let minDistance = Infinity;

        for (const city of TAXI_CITIES) {
          const dist = getDistanceKM(latitude, longitude, city.lat, city.lon);
          if (dist < minDistance) {
            minDistance = dist;
            nearest = city;
          }
        }

        if (nearest && minDistance <= 60) {
          setTaxiCity(nearest);
          setDetectedDistance(Number(minDistance.toFixed(1)));
        } else {
          setGpsError('Nessun taxi convenzionato rilevato entro 60km.');
          setTaxiCity(null);
          setDetectedDistance(null);
        }
        setGpsLoading(false);
      },
      (error) => {
        console.error(error);
        setGpsError('Impossibile accedere alla tua posizione. Seleziona manualmente.');
        setGpsLoading(false);
      },
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 60000 }
    );
  };

  const handleManualCityChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selected = TAXI_CITIES.find(c => c.name === e.target.value);
    if (selected) {
      setTaxiCity(selected);
      setDetectedDistance(null);
      setGpsError(null);
    }
  };

  useEffect(() => {
    if (navigator.geolocation) {
      setGpsLoading(true);
      setHospitalsLoading(true);

      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          
          // 1. Trova Taxi più vicino
          let nearest = null;
          let minDistance = Infinity;
          for (const city of TAXI_CITIES) {
            const dist = getDistanceKM(latitude, longitude, city.lat, city.lon);
            if (dist < minDistance) {
              minDistance = dist;
              nearest = city;
            }
          }
          if (nearest && minDistance <= 60) {
            setTaxiCity(nearest);
            setDetectedDistance(Number(minDistance.toFixed(1)));
          }
          setGpsLoading(false);

          // 2. Trova Pronto Soccorso più vicini
          fetchNearbyHospitals(latitude, longitude);
        },
        (error) => {
          console.warn("Auto GPS detection declined or failed:", error);
          setGpsLoading(false);
          setHospitalsLoading(false);
        },
        { enableHighAccuracy: true, timeout: 8000, maximumAge: 60000 }
      );
    }
  }, []);

  const addPresetDrink = (e: React.MouseEvent, preset: typeof DEFAULT_PRESETS[0]) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setSplashes(prev => [...prev, { id: Date.now(), x: rect.left + rect.width / 2, y: rect.top }]);
    setDrinks(prev => {
      const existing = prev.find(d => d.name === preset.name && d.volumeML === preset.volumeML && d.abv === preset.abv);
      if (existing) {
        return prev.map(d => d.id === existing.id ? { ...d, quantity: d.quantity + 1 } : d);
      }
      return [...prev, { id: Math.random().toString(36).substring(2, 9), name: preset.name, volumeML: preset.volumeML, abv: preset.abv, quantity: 1 }];
    });
  };

  const addCustomDrink = (e: React.MouseEvent) => {
    const vol = Number(customVolume);
    const abvVal = Number(customAbv);
    if (vol > 0 && abvVal > 0) {
      const rect = e.currentTarget.getBoundingClientRect();
      setSplashes(prev => [...prev, { id: Date.now(), x: rect.left + rect.width / 2, y: rect.top }]);
      const name = `Pers. (${vol}ml, ${abvVal}%)`;
      setDrinks(prev => {
        const existing = prev.find(d => d.volumeML === vol && d.abv === abvVal);
        if (existing) {
          return prev.map(d => d.id === existing.id ? { ...d, quantity: d.quantity + 1 } : d);
        }
        return [...prev, { id: Math.random().toString(36).substring(2, 9), name, volumeML: vol, abv: abvVal, quantity: 1 }];
      });
      setCustomVolume('');
      setCustomAbv('');
    }
  };

  const removeDrink = (id: string) => {
    setDrinks(prev => prev.filter(d => d.id !== id));
  };

  const updateDrinkQuantity = (id: string, newQty: number) => {
    if (newQty <= 0) {
      setDrinks(prev => prev.filter(d => d.id !== id));
    } else {
      setDrinks(prev => prev.map(d => d.id === id ? { ...d, quantity: newQty } : d));
    }
  };

  const resetAll = () => {
    setDrinks([]);
    setWeight(75);
    setDrinkingDuration(2);
    setTimeSinceLastDrink(0);
    setStomach('empty');
  };

  const calculations = useMemo(() => {
    const totalGrams = drinks.reduce((acc, drink) => {
      return acc + (drink.volumeML * (drink.abv / 100) * 0.8 * drink.quantity);
    }, 0);

    const r = sex === 'M' ? 0.73 : 0.66;
    const beta = 0.15;
    const stomachFactor = stomach === 'full' ? 1.2 : 1.0; 
    
    let rawBac = 0;
    const currentWeight = Number(weight) || 0;
    const currentDuration = Number(drinkingDuration) || 0;
    const currentSinceLast = Number(timeSinceLastDrink) || 0;
    const metabolisedHours = (currentDuration / 2) + currentSinceLast;

    if (currentWeight > 0 && r > 0) {
      const immediateBac = totalGrams / (currentWeight * r * stomachFactor);
      rawBac = immediateBac - (beta * metabolisedHours);
    }
    
    const bac = Math.max(0, rawBac);
    const risk = bac > 0 ? Math.exp(2.4 * bac) : 1.0;
    const hoursToSober = bac > 0 ? (bac / beta) : 0;

    return { totalGrams, bac, risk, hoursToSober };
  }, [weight, sex, stomach, drinkingDuration, timeSinceLastDrink, drinks]);

  const chartData = useMemo(() => {
    const data = [];
    for (let b = 0; b <= 2.5; b += 0.05) {
      data.push({
        bac: Number(b.toFixed(2)),
        risk: Number(Math.exp(2.4 * b).toFixed(1))
      });
    }
    return data;
  }, []);

  const { bac, risk, hoursToSober } = calculations;
  
  const getRiskLevel = (bacValue: number) => {
    if (bacValue === 0) return { label: 'SOBRIO', bgContainer: '#a3e635', phrase: 'Guidi meglio di Richi.' };
    if (bacValue <= 0.3) return { label: 'VAI TRA', bgContainer: '#fef08a', phrase: 'Vai tra!' };
    if (bacValue <= 0.5) return { label: 'AL LIMITE', bgContainer: '#facc15', phrase: 'Un boero e saluti la patente.' };
    if (bacValue <= 0.8) return { label: 'NO BUONO', bgContainer: '#fb923c', phrase: 'ti piace il brivido.' };
    if (bacValue <= 1.2) return { label: 'MALE', bgContainer: '#ea580c', phrase: 'Il carrello della spesa puoi ancora guidarlo.' };
    if (bacValue <= 1.5) return { label: 'MOLTO MALE', bgContainer: '#ef4444', phrase: "L'avvocato ringrazia." };
    if (bacValue <= 2.0) return { label: 'KAMIKAZE', bgContainer: '#b91c1c', phrase: 'Stai come i draghi!!' };
    return { label: 'GAME OVER', bgContainer: '#7f1d1d', phrase: 'Come fai a leggere???' };
  };

  const riskStatus = getRiskLevel(bac);

  const drunkSwayStyles = useMemo(() => {
    if (bac <= 0.3) {
      return {
        '--sway-x': '0px',
        '--sway-y': '0px',
        '--sway-r': '0deg',
        '--sway-duration': '0s',
        '--drunk-blur': '0px',
      } as React.CSSProperties;
    }

    const swayX = `${Math.min(2.0, (bac - 0.3) * 0.8)}px`;
    const swayY = `${Math.min(1.2, (bac - 0.3) * 0.5)}px`;
    const swayR = `${Math.min(0.3, (bac - 0.3) * 0.1)}deg`;
    const swayDuration = `${Math.max(6.0, 12.0 - bac * 2.0)}s`;
    const drunkBlur = drunkBlurActive ? `${Math.min(0.8, 0.2 + bac * 0.15)}px` : '0px';

    return {
      '--sway-x': swayX,
      '--sway-y': swayY,
      '--sway-r': swayR,
      '--sway-duration': swayDuration,
      '--drunk-blur': drunkBlur,
    } as React.CSSProperties;
  }, [bac, drunkBlurActive]);

  const vignetteStyle = useMemo(() => {
    if (bac <= 0.8) return null;
    const opacity = Math.min(0.65, (bac - 0.8) * 0.4);
    return {
      '--vignette-opacity': opacity,
      background: 'radial-gradient(circle, transparent 35%, rgba(239, 68, 68, 0.45) 100%)',
    } as React.CSSProperties;
  }, [bac]);

  return (
    <div className="min-h-screen bg-[#f4f4f0] text-black font-['Space_Grotesk'] selection:bg-pink-300 pb-12 transition-colors duration-300 overflow-x-hidden">
      {vignetteStyle && (
        <div 
          className="pointer-events-none fixed inset-0 z-50 vignette-effect"
          style={vignetteStyle}
        />
      )}
      
      <AnimatePresence>
        {splashes.map(splash => (
          <motion.div
            key={splash.id}
            initial={{ opacity: 1, y: splash.y, x: splash.x - 20, scale: 0.5 }}
            animate={{ opacity: 0, y: splash.y - 100, scale: 2 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="fixed z-50 pointer-events-none text-4xl"
            onAnimationComplete={() => setSplashes(prev => prev.filter(s => s.id !== splash.id))}
          >
            💦
          </motion.div>
        ))}
      </AnimatePresence>

      <motion.header 
        animate={{ backgroundColor: bac === 0 ? '#ff90e8' : riskStatus.bgContainer }}
        transition={{ duration: 0.5 }}
        className="border-b-4 border-black px-4 py-4 sm:px-6 sm:py-5 sticky top-0 z-20 shadow-[0_4px_0_0_rgba(0,0,0,1)]"
      >
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Calculator className="w-8 h-8 text-black shrink-0" />
            <h1 className="text-2xl sm:text-3xl font-black tracking-tighter text-black uppercase leading-none mt-1">Schiantometro</h1>
          </div>
          
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={openMenu}
            className="bg-white border-2 border-black p-2 rounded-lg shadow-[2px_2px_0_0_rgba(0,0,0,1)] flex items-center justify-center text-black"
            title="Menu Opzioni"
          >
            <Menu className="w-6 h-6" />
          </motion.button>
        </div>
      </motion.header>

      <main 
        style={drunkSwayStyles}
        className={cn(
          "max-w-7xl mx-auto px-4 py-8 sm:px-6 sm:py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12",
          bac > 0.3 && "drunk-effect"
        )}
      >
        
        <div className="lg:col-span-5 space-y-8">
          
          <motion.section 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white p-5 sm:p-7 rounded-xl border-4 border-black shadow-[8px_8px_0_0_rgba(0,0,0,1)] space-y-6"
          >
            <div className="flex justify-between items-center border-b-4 border-black pb-2 mb-4">
              <h2 className="text-xl font-black uppercase tracking-tight">Quanto ho fatto schifo?</h2>
            </div>

            {/* Profilo Fisico Banner */}
            <div className="bg-[#f4f4f0] p-3.5 rounded-lg border-2 border-black font-bold text-sm flex justify-between items-center shadow-[3px_3px_0_0_rgba(0,0,0,1)]">
              <div>
                Profilo: <span className="uppercase text-blue-600 font-black">{sex === 'M' ? 'Uomo' : 'Donna'}</span>, <span className="text-pink-500 font-black">{weight} kg</span>
              </div>
              <button
                onClick={() => setIsMenuOpen(true)}
                className="text-xs font-black uppercase text-gray-500 hover:text-black border-b-2 border-gray-400 hover:border-black transition-all"
              >
                Impostazioni ⚙️
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-base font-bold uppercase">Hai magnato??</label>
                <div className="flex border-4 border-black rounded-lg overflow-hidden font-bold shadow-[4px_4px_0_0_rgba(0,0,0,1)]">
                  <motion.button 
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setStomach('empty')}
                    className={cn("flex-1 px-2 py-3 flex items-center justify-center space-x-2 text-sm transition-colors", stomach === 'empty' ? "bg-red-400 text-black" : "bg-white hover:bg-gray-100")}
                  ><UtensilsCrossed className="w-5 h-5 shrink-0" /> <span>NO</span></motion.button>
                  <div className="w-1 bg-black"></div>
                  <motion.button 
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setStomach('full')}
                    className={cn("flex-1 px-2 py-3 flex items-center justify-center space-x-2 text-sm transition-colors", stomach === 'full' ? "bg-green-400 text-black" : "bg-white hover:bg-gray-100")}
                  ><Utensils className="w-5 h-5 shrink-0" /> <span>SÌ</span></motion.button>
                </div>
              </div>

              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-base font-bold uppercase flex items-center gap-2 relative group z-30 w-fit">
                    Durata (ore)
                    <button
                      type="button"
                      onClick={() => setActiveTooltip(activeTooltip === 'duration' ? null : 'duration')}
                      className="focus:outline-none inline-flex items-center"
                    >
                      <Info className="w-5 h-5 text-black cursor-help shrink-0" />
                    </button>
                    <div className={cn(
                      "absolute bottom-full left-0 mb-2 w-64 p-3 bg-white border-4 border-black font-bold text-black text-xs rounded-lg shadow-[4px_4px_0_0_rgba(0,0,0,1)] opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all pointer-events-none text-center normal-case z-40",
                      activeTooltip === 'duration' && "opacity-100 visible pointer-events-auto"
                    )}>
                      Per quanto tempo hai bevuto? (es. una cena di 2 ore). Il fegato inizia a smaltire l'alcol fin dal primo drink.
                    </div>
                  </label>
                  <input 
                    type="number" 
                    min="0" max="24" step="0.5" value={drinkingDuration === '' ? '' : drinkingDuration} 
                    onChange={(e) => setDrinkingDuration(e.target.value === '' ? '' : Number(e.target.value))}
                    className="w-full px-4 py-3 min-h-[52px] border-4 border-black shadow-[4px_4px_0_0_rgba(0,0,0,1)] rounded-lg focus:outline-none focus:bg-yellow-100 text-lg font-bold transition-colors"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-base font-bold uppercase flex items-center gap-2 relative group z-20 w-fit">
                    Da quanto hai smesso di bere?
                    <button
                      type="button"
                      onClick={() => setActiveTooltip(activeTooltip === 'sinceLast' ? null : 'sinceLast')}
                      className="focus:outline-none inline-flex items-center"
                    >
                      <Info className="w-5 h-5 text-black cursor-help shrink-0" />
                    </button>
                    <div className={cn(
                      "absolute bottom-full left-0 mb-2 w-64 p-3 bg-white border-4 border-black font-bold text-black text-xs rounded-lg shadow-[4px_4px_0_0_rgba(0,0,0,1)] opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all pointer-events-none text-center normal-case z-40",
                      activeTooltip === 'sinceLast' && "opacity-100 visible pointer-events-auto"
                    )}>
                      Ore trascorse dall'ultimo drink. Se stai ancora bevendo o hai appena finito, inserisci 0.
                    </div>
                  </label>
                  <input 
                    type="number" 
                    min="0" max="48" step="0.5" value={timeSinceLastDrink === '' ? '' : timeSinceLastDrink} 
                    onChange={(e) => setTimeSinceLastDrink(e.target.value === '' ? '' : Number(e.target.value))}
                    className="w-full px-4 py-3 min-h-[52px] border-4 border-black shadow-[4px_4px_0_0_rgba(0,0,0,1)] rounded-lg focus:outline-none focus:bg-yellow-100 text-lg font-bold transition-colors"
                  />
                </div>
              </div>
            </div>
          </motion.section>

          <motion.section 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-[#c4b5fd] p-5 sm:p-7 rounded-xl border-4 border-black shadow-[8px_8px_0_0_rgba(0,0,0,1)] space-y-6"
          >
            <h2 className="text-xl font-black uppercase tracking-tight mb-4 border-b-4 border-black pb-2">Quanto ho bevuto?</h2>
            
            <div className="grid grid-cols-1 min-[400px]:grid-cols-2 lg:grid-cols-2 gap-3 sm:gap-4">
              {presets.map((preset) => {
                const IconComponent = ICON_MAP[preset.iconName] || Beaker;
                return (
                  <motion.button
                    whileHover={{ scale: 1.02, y: -2, x: -2, boxShadow: '6px 6px 0 0 #000' }}
                    whileTap={{ scale: 0.95, y: 0, x: 0, boxShadow: '0px 0px 0 0 #000' }}
                    key={preset.id}
                    onClick={(e) => addPresetDrink(e, preset)}
                    className="flex items-center space-x-3 p-3 min-h-[60px] bg-white border-4 border-black rounded-xl shadow-[4px_4px_0_0_rgba(0,0,0,1)] transition-all text-left"
                  >
                    <div className="p-2 bg-yellow-300 border-2 border-black rounded-lg shrink-0">
                      <IconComponent className="w-5 h-5 text-black" />
                    </div>
                    <div>
                      <div className="text-sm font-bold uppercase leading-tight">{preset.name}</div>
                      <div className="text-xs font-bold text-gray-700 mt-1">{preset.volumeML}ml · {preset.abv}%</div>
                    </div>
                  </motion.button>
                );
              })}
            </div>

            <div className="pt-6 border-t-4 border-black mt-6">
              <label className="text-base font-bold uppercase block mb-3">Aggiunta Manuale</label>
              <div className="grid grid-cols-2 sm:grid-cols-[1fr_1fr_auto] gap-3">
                <input 
                  type="number" placeholder="Vol. (ml)" value={customVolume === '' ? '' : customVolume} onChange={e => setCustomVolume(e.target.value === '' ? '' : Number(e.target.value))}
                  className="w-full px-3 py-3 border-4 border-black shadow-[4px_4px_0_0_rgba(0,0,0,1)] rounded-lg focus:outline-none focus:bg-yellow-100 text-sm font-bold placeholder:text-gray-500"
                />
                <input 
                  type="number" placeholder="Grad (%)" value={customAbv === '' ? '' : customAbv} onChange={e => setCustomAbv(e.target.value === '' ? '' : Number(e.target.value))}
                  className="w-full px-3 py-3 border-4 border-black shadow-[4px_4px_0_0_rgba(0,0,0,1)] rounded-lg focus:outline-none focus:bg-yellow-100 text-sm font-bold placeholder:text-gray-500"
                />
                <motion.button 
                  whileHover={{ scale: 1.05, y: -2, x: -2, boxShadow: '6px 6px 0 0 #000' }}
                  whileTap={{ scale: 0.95, y: 0, x: 0, boxShadow: '0px 0px 0 0 #000' }}
                  onClick={addCustomDrink} 
                  className="col-span-2 sm:col-span-1 p-3 bg-black text-white border-4 border-black shadow-[4px_4px_0_0_rgba(0,0,0,1)] rounded-lg flex items-center justify-center font-bold transition-all"
                >
                  <Plus className="w-6 h-6" />
                  <span className="ml-2 sm:hidden uppercase tracking-wider">Aggiungi</span>
                </motion.button>
              </div>
            </div>

            <div className="pt-6 space-y-3">
              <h3 className="text-base font-black uppercase bg-white text-black border-4 border-black inline-block px-3 py-1 rounded-md shadow-[4px_4px_0_0_rgba(0,0,0,1)] -rotate-2">Bevande Inserite</h3>
              {drinks.length === 0 ? (
                <div className="py-8 px-4 border-4 border-dashed border-black rounded-xl text-center bg-white/50 mt-4">
                  <Beaker className="w-10 h-10 mx-auto mb-3 opacity-50" />
                  <p className="text-base font-bold uppercase">Nessuna bevanda.</p>
                </div>
              ) : (
                <div className="space-y-3 mt-4">
                  <AnimatePresence initial={false}>
                    {drinks.map(drink => (
                      <motion.div 
                        key={drink.id}
                        initial={{ opacity: 0, scale: 0.9, x: -20 }}
                        animate={{ opacity: 1, scale: 1, x: 0 }}
                        exit={{ opacity: 0, scale: 0.9, x: 20 }}
                        className="flex justify-between items-center py-2 px-3 sm:px-4 bg-white border-4 border-black rounded-lg shadow-[4px_4px_0_0_rgba(0,0,0,1)] overflow-hidden gap-3"
                      >
                        <div className="flex flex-col min-w-0 flex-1">
                          <span className="text-sm font-black uppercase truncate">{drink.name}</span>
                          <span className="text-xs font-bold text-gray-500">{drink.volumeML}ml · {drink.abv}%</span>
                        </div>
                        
                        <div className="flex items-center space-x-1 border-2 border-black bg-white rounded-md p-0.5 shrink-0">
                          <motion.button 
                            whileTap={{ scale: 0.9 }}
                            onClick={() => updateDrinkQuantity(drink.id, drink.quantity - 1)}
                            className="w-7 h-7 flex items-center justify-center font-black text-base hover:bg-gray-100 rounded text-black transition-colors"
                          >
                            -
                          </motion.button>
                          <input 
                            type="number"
                            value={drink.quantity === 0 ? '' : drink.quantity}
                            min="1"
                            onChange={(e) => {
                              const val = e.target.value === '' ? 0 : parseInt(e.target.value, 10);
                              if (!isNaN(val)) {
                                updateDrinkQuantity(drink.id, val);
                              }
                            }}
                            onBlur={() => {
                              if (drink.quantity === 0) {
                                removeDrink(drink.id);
                              }
                            }}
                            className="w-10 text-center font-black text-sm focus:outline-none border-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none p-0 text-black bg-transparent"
                          />
                          <motion.button 
                            whileTap={{ scale: 0.9 }}
                            onClick={() => updateDrinkQuantity(drink.id, drink.quantity + 1)}
                            className="w-7 h-7 flex items-center justify-center font-black text-base hover:bg-gray-100 rounded text-black transition-colors"
                          >
                            +
                          </motion.button>
                        </div>

                        <motion.button 
                          whileHover={{ scale: 1.1, rotate: 10 }}
                          whileTap={{ scale: 0.9 }}
                          onClick={() => removeDrink(drink.id)} 
                          className="bg-red-400 border-2 border-black text-black p-2 rounded-full transition-colors shrink-0"
                          title="Elimina"
                        >
                          <Trash2 className="w-4 h-4" />
                        </motion.button>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              )}
            </div>
          </motion.section>

        </div>

        <div className="lg:col-span-7 space-y-8">
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            
            <motion.div 
              animate={{ 
                backgroundColor: riskStatus.bgContainer,
              }}
              transition={{ duration: 0.5 }}
              className={cn("p-6 rounded-xl border-4 border-black shadow-[8px_8px_0_0_rgba(0,0,0,1)]")}
            >
              <div className="text-sm font-black uppercase tracking-widest mb-2 opacity-80 border-b-2 border-black pb-1 inline-block text-black">BAC (g/l)</div>
              <div className="flex items-baseline space-x-2 mt-4 text-black">
                <div 
                  className={cn(
                    "text-6xl font-black tracking-tighter drop-shadow-md transition-all duration-300",
                    bac > 0.8 && "animate-pulse"
                  )}
                  style={bac > 0.8 ? {
                    textShadow: `${Math.min(4, (bac - 0.8) * 2.5)}px ${Math.min(3, (bac - 0.8) * 1.8)}px 0px rgba(239, 68, 68, 0.6), -${Math.min(4, (bac - 0.8) * 2.5)}px -${Math.min(3, (bac - 0.8) * 1.8)}px 0px rgba(59, 130, 246, 0.6)`
                  } : undefined}
                >
                  <AnimatedNumber value={bac} />
                </div>
              </div>
              <div className="flex flex-col items-start mt-6 space-y-3">
                <motion.div 
                  key={riskStatus.label}
                  initial={{ x: -10, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  className={cn("text-xl font-black uppercase px-4 py-2 inline-block rounded-md shadow-[4px_4px_0_0_rgba(0,0,0,1)] border-4 border-black rotate-1", bac > 0.8 ? "bg-black text-white" : "bg-white text-black")}
                >
                  {riskStatus.label}
                </motion.div>
                
                <motion.div
                  key={riskStatus.phrase}
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-base font-bold text-black bg-white/70 border-2 border-black px-3 py-2 rounded shadow-[2px_2px_0_0_rgba(0,0,0,1)] -rotate-1"
                >
                  {riskStatus.phrase}
                </motion.div>
              </div>
            </motion.div>

            <div className="bg-[#facc15] p-6 rounded-xl border-4 border-black shadow-[8px_8px_0_0_rgba(0,0,0,1)] relative overflow-hidden flex flex-col justify-between">
              <div className="relative z-10">
                <div className="text-sm font-black uppercase tracking-widest text-black mb-2 opacity-80 border-b-2 border-black pb-1 inline-block">Rischio Incidente</div>
                <div className="flex items-baseline space-x-1 mt-4">
                  <div className="text-6xl font-black tracking-tighter text-black drop-shadow-md">
                    <AnimatedRisk value={risk} />
                  </div>
                </div>
                <p className="mt-2 text-sm font-bold text-black bg-white inline-block px-2 py-1 border-2 border-black -rotate-1 shadow-[2px_2px_0_0_rgba(0,0,0,1)]">Rispetto a sobrietà</p>
              </div>

              {bac > 0 && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-6 pt-4 border-t-4 border-black relative z-10"
                >
                  <div className="flex items-center text-sm sm:text-base font-black text-black space-x-2 bg-white px-3 py-2 border-2 border-black rounded-lg shadow-[2px_2px_0_0_rgba(0,0,0,1)]">
                    <Clock className="w-5 h-5 shrink-0" />
                    <span>SMALTIMENTO: <strong>~{hoursToSober.toFixed(1)}h</strong></span>
                  </div>
                </motion.div>
              )}
              
              <Car className="absolute -right-10 -bottom-10 w-48 h-48 text-black opacity-10 pointer-events-none -rotate-12" />
            </div>

          </div>

          <section className="bg-white p-6 rounded-xl border-4 border-black shadow-[8px_8px_0_0_rgba(0,0,0,1)]">
            <h2 className="text-xl font-black uppercase tracking-tight mb-6 flex items-center border-b-4 border-black pb-2">
              Curva del Rischio
            </h2>

            <div className="h-64 sm:h-80 w-full border-4 border-black rounded-lg p-2 bg-[#f8fafc] shadow-inner relative overflow-hidden">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 20, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="riskGradient" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#a3e635" stopOpacity={0.8}/>
                      <stop offset="20%" stopColor="#facc15" stopOpacity={0.8}/>
                      <stop offset="60%" stopColor="#fb923c" stopOpacity={0.9}/>
                      <stop offset="100%" stopColor="#ef4444" stopOpacity={1}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#cbd5e1" />
                  <XAxis 
                    dataKey="bac" 
                    type="number"
                    tickCount={6}
                    domain={[0, 2.5]}
                    tick={{ fontSize: 12, fill: '#000', fontWeight: 'bold', fontFamily: 'Space Grotesk' }} 
                    axisLine={{ stroke: '#000', strokeWidth: 3 }} 
                    tickLine={{ stroke: '#000', strokeWidth: 3 }} 
                  />
                  <YAxis 
                    scale="log" 
                    domain={[1, 'dataMax']} 
                    tickFormatter={(value) => `${value}x`}
                    tick={{ fontSize: 12, fill: '#000', fontWeight: 'bold', fontFamily: 'Space Grotesk' }} 
                    axisLine={{ stroke: '#000', strokeWidth: 3 }} 
                    tickLine={{ stroke: '#000', strokeWidth: 3 }} 
                  />
                  <Tooltip 
                    formatter={(value: number) => [`${value.toFixed(1)}x`, 'RISCHIO']}
                    labelFormatter={(label) => `BAC: ${label} g/l`}
                    contentStyle={{ borderRadius: '0px', border: '4px solid #000', boxShadow: '4px 4px 0 0 rgba(0,0,0,1)', fontSize: '14px', fontWeight: 'bold', fontFamily: 'Space Grotesk', backgroundColor: '#fff', textTransform: 'uppercase', color: '#000' }}
                  />
                  
                  <Area 
                    type="monotone" 
                    dataKey="risk" 
                    stroke="#000" 
                    strokeWidth={4} 
                    fill="url(#riskGradient)"
                    dot={false}
                    activeDot={{ r: 6, strokeWidth: 3, stroke: '#000', fill: '#fff' }}
                  />
                  
                  <ReferenceLine 
                    x={0.5} 
                    stroke="#dc2626" 
                    strokeDasharray="6 6" 
                    strokeWidth={3} 
                    label={{ 
                      position: 'insideTopLeft', 
                      value: '⚠️ LIMITE (0.5 g/l)', 
                      fill: '#dc2626', 
                      fontSize: 12, 
                      fontWeight: 900, 
                      fontFamily: 'Space Grotesk' 
                    }} 
                  />

                  {bac > 0 && bac <= 2.5 && (
                    <ReferenceDot 
                      x={bac} 
                      y={risk} 
                      r={8} 
                      fill="#ef4444" 
                      stroke="#000" 
                      strokeWidth={3}
                      label={{ position: 'right', value: 'TU', fill: '#000', fontSize: 16, fontWeight: 900, fontFamily: 'Space Grotesk' }}
                    />
                  )}
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </section>

          <motion.section 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-[#fef08a] p-5 sm:p-7 rounded-xl border-4 border-black shadow-[8px_8px_0_0_rgba(0,0,0,1)] text-black space-y-4"
          >
            <div className="flex items-center space-x-3 border-b-4 border-black pb-2">
              <span className="text-3xl">🚖</span>
              <h2 className="text-xl font-black uppercase tracking-tight">Servizio Salva-Patente</h2>
            </div>
            
            <p className="text-sm font-bold leading-snug">
              Non rischiare la Panda della nonna o la tua patente. Se devi tornare a casa, chiama subito il radiotaxi più vicino!
            </p>

            {taxiCity ? (
              <div className="bg-white p-4 rounded-lg border-2 border-black space-y-3 shadow-[4px_4px_0_0_rgba(0,0,0,1)]">
                <div>
                  <div className="text-xs font-black uppercase tracking-widest text-gray-500">Città Rilevata</div>
                  <div className="text-lg font-black uppercase flex items-baseline gap-1.5 flex-wrap">
                    {taxiCity.name}
                    {detectedDistance !== null && (
                      <span className="text-xs font-bold text-gray-500 normal-case">(a ~{detectedDistance} km di distanza)</span>
                    )}
                  </div>
                </div>
                <div>
                  <div className="text-xs font-black uppercase tracking-widest text-gray-500">Servizio Taxi</div>
                  <div className="text-base font-black uppercase">{taxiCity.taxiName}</div>
                </div>
                <a 
                  href={`tel:${taxiCity.number}`}
                  className="flex items-center justify-center space-x-3 w-full py-3.5 bg-black text-white font-black text-lg border-4 border-black rounded-lg shadow-[4px_4px_0_0_rgba(250,204,21,1)] hover:shadow-[2px_2px_0_0_rgba(250,204,21,1)] hover:translate-x-0.5 hover:translate-y-0.5 transition-all text-center animate-bounce"
                >
                  <Phone className="w-5 h-5 fill-current shrink-0" />
                  <span>CHIAMA: {taxiCity.number}</span>
                </a>
                
                <div className="flex justify-between items-center pt-2">
                  <button 
                    onClick={detectLocation}
                    disabled={gpsLoading}
                    className="text-xs font-black uppercase border-b-2 border-black hover:text-gray-700 transition-colors disabled:opacity-50"
                  >
                    {gpsLoading ? 'Rilevamento...' : 'Rileva di nuovo'}
                  </button>
                  <button 
                    onClick={() => { setTaxiCity(null); setDetectedDistance(null); }}
                    className="text-xs font-black uppercase text-red-500 border-b-2 border-red-500 hover:text-red-700 transition-colors"
                  >
                    Resetta
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <button 
                  onClick={detectLocation}
                  disabled={gpsLoading}
                  className="flex items-center justify-center space-x-3 w-full py-3.5 bg-black text-white font-black text-lg border-4 border-black rounded-lg shadow-[4px_4px_0_0_rgba(250,204,21,1)] hover:shadow-[2px_2px_0_0_rgba(250,204,21,1)] hover:translate-x-0.5 hover:translate-y-0.5 transition-all text-center disabled:opacity-75"
                >
                  <MapPin className="w-5 h-5 shrink-0" />
                  <span>{gpsLoading ? 'RILEVAMENTO IN CORSO...' : 'TROVA TAXI PIÙ VICINO'}</span>
                </button>

                {gpsLoading && (
                  <div className="flex items-center justify-center space-x-2 py-1">
                    <span className="animate-spin text-lg">⏳</span>
                    <span className="text-xs font-bold uppercase">Uso il GPS per trovare la tua città...</span>
                  </div>
                )}

                {gpsError && (
                  <div className="bg-red-100 border-2 border-red-500 p-2.5 rounded-lg text-xs font-bold text-red-700">
                    ⚠️ {gpsError}
                  </div>
                )}

                <div className="space-y-1.5 pt-2 border-t-2 border-black border-dashed">
                  <label className="text-xs font-black uppercase text-gray-700">Oppure seleziona manualmente:</label>
                  <select 
                    value={taxiCity ? taxiCity.name : ''}
                    onChange={handleManualCityChange}
                    className="w-full px-3 py-3 border-4 border-black bg-white shadow-[4px_4px_0_0_rgba(0,0,0,1)] rounded-lg font-bold text-sm focus:outline-none focus:bg-yellow-50"
                  >
                    <option value="" disabled>-- SCEGLI UNA CITTÀ --</option>
                    {TAXI_CITIES.map(c => (
                      <option key={c.name} value={c.name}>{c.name} ({c.taxiName})</option>
                    ))}
                  </select>
                </div>
              </div>
            )}
          </motion.section>

          <motion.section 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-[#ef4444] p-5 sm:p-7 rounded-xl border-4 border-black shadow-[8px_8px_0_0_rgba(0,0,0,1)] text-white space-y-4"
          >
            <div className="flex items-center space-x-3 border-b-4 border-black pb-2">
              <AlertTriangle className="w-8 h-8 text-white animate-pulse" />
              <h2 className="text-xl font-black uppercase tracking-tight text-white leading-none mt-1">SEI A PEZZI? (SOS)</h2>
            </div>
            
            <p className="text-sm font-bold leading-snug text-white">
              Ti senti molto male o sei con qualcuno che ha esagerato? Non rischiare. Chiama l'ambulanza o trova il Pronto Soccorso più vicino.
            </p>

            <div className="pt-2">
              <button 
                onClick={detectEmergencyLocation}
                disabled={hospitalsLoading}
                className="flex items-center justify-center space-x-3 w-full py-3.5 bg-black text-white font-black text-base border-4 border-black rounded-lg shadow-[4px_4px_0_0_rgba(255,255,255,1)] hover:shadow-[2px_2px_0_0_rgba(255,255,255,1)] hover:translate-x-0.5 hover:translate-y-0.5 transition-all text-center disabled:opacity-70"
              >
                <MapPin className="w-5 h-5 shrink-0" />
                <span>{hospitalsLoading ? 'RICERCA IN CORSO...' : 'TROVA PRONTO SOCCORSO PIÙ VICINO'}</span>
              </button>
            </div>

            {hospitalsLoading && (
              <div className="flex items-center justify-center space-x-2 py-2 text-white font-bold text-xs bg-black/30 rounded-lg">
                <span className="animate-spin text-lg">⏳</span>
                <span>Interrogo la mappa (OSM) per trovare ospedali vicini...</span>
              </div>
            )}

            {hospitalsError && (
              <div className="bg-black/40 border-2 border-white p-3 rounded-lg text-xs font-bold text-white">
                ⚠️ {hospitalsError}
              </div>
            )}

            {hospitals.length > 0 && (
              <div className="bg-white text-black p-4 rounded-lg border-2 border-black space-y-3 shadow-[4px_4px_0_0_rgba(0,0,0,1)]">
                <div className="text-xs font-black uppercase tracking-widest text-gray-500 border-b-2 border-gray-200 pb-1">
                  Pronto Soccorso più vicini (entro 15km)
                </div>
                <div className="space-y-3 divide-y-2 divide-gray-100">
                  {hospitals.map((h, idx) => (
                    <div key={idx} className={cn("pt-2 first:pt-0 flex flex-col space-y-2")}>
                      <div className="flex justify-between items-start gap-2">
                        <div>
                          <div className="text-sm font-black uppercase leading-tight">{h.name}</div>
                          <div className="text-xs font-bold text-gray-500 mt-1">Distanza: ~{h.distance.toFixed(1)} km</div>
                        </div>
                        <a 
                          href={`https://www.google.com/maps/dir/?api=1&destination=${h.lat},${h.lon}`}
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="p-1.5 bg-yellow-300 hover:bg-yellow-400 border-2 border-black rounded transition-colors text-black shrink-0"
                          title="Naviga su Google Maps"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </a>
                      </div>
                      {h.phone && (
                        <a 
                          href={`tel:${h.phone}`}
                          className="inline-flex items-center space-x-1.5 text-xs font-black text-blue-600 hover:text-blue-800 self-start"
                        >
                          <Phone className="w-3.5 h-3.5 fill-current" />
                          <span>Tel: {h.phone}</span>
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="pt-2 border-t-2 border-black border-dashed flex justify-center">
              <a 
                href="https://www.google.com/maps/search/?api=1&query=pronto+soccorso"
                target="_blank" 
                rel="noopener noreferrer"
                className="inline-flex items-center space-x-1.5 text-xs font-black text-white hover:text-gray-200 border-b-2 border-white pb-0.5"
              >
                <span>Cerca direttamente su Google Maps</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </motion.section>

        </div>
      </main>

      <AnimatePresence>
        {isMenuOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.6 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMenuOpen(false)}
              className="absolute inset-0 bg-black"
            />
            
            {/* Modal Body */}
            <motion.div 
              initial={{ scale: 0.9, y: 20, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.9, y: 20, opacity: 0 }}
              className="relative w-full max-w-md max-h-[90vh] overflow-y-auto bg-white border-4 border-black rounded-xl p-6 shadow-[8px_8px_0_0_rgba(0,0,0,1)] text-black space-y-6 z-10"
            >
              <div className="flex justify-between items-center border-b-4 border-black pb-3">
                <div className="flex items-center gap-2">
                  {menuSubPage !== 'main' && (
                    <button 
                      onClick={() => setMenuSubPage('main')}
                      className="bg-gray-100 border-2 border-black px-2 py-0.5 rounded text-xs font-black hover:bg-gray-200 text-black transition-colors shrink-0"
                    >
                      ⬅ Indietro
                    </button>
                  )}
                  <h3 className="text-lg sm:text-xl font-black uppercase tracking-tight">
                    {menuSubPage === 'main' && '⚙️ Menu Opzioni'}
                    {menuSubPage === 'settings' && '⚙️ Impostazioni'}
                    {menuSubPage === 'install' && '📲 Installa App'}
                    {menuSubPage === 'history' && '📜 Storico Bevute'}
                    {menuSubPage === 'backup' && '📊 Esporta / Importa'}
                    {menuSubPage === 'reset' && '⚠️ Reset Totale'}
                    {menuSubPage === 'formula' && '📖 Formula BAC'}
                    {menuSubPage === 'privacy' && '🔒 Privacy & Cookie'}
                  </h3>
                </div>
                <button 
                  onClick={() => setIsMenuOpen(false)}
                  className="bg-red-400 border-2 border-black p-1 rounded-md hover:bg-red-500 text-black transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Page 1: Main Menu */}
              {menuSubPage === 'main' && (
                <div className="space-y-4 text-left">
                  {/* 1. Inizia Nuova Bevuta Button - ALWAYS ON TOP */}
                  <div className="bg-[#bbf7d0] border-4 border-black p-4 rounded-xl shadow-[4px_4px_0_0_rgba(0,0,0,1)] space-y-2">
                    <div className="text-xs font-black uppercase text-green-800">Pronto per un nuovo round?</div>
                    <button
                      onClick={startNewSession}
                      className="w-full py-3 bg-[#a3e635] hover:bg-[#86efac] text-black font-black border-2 border-black rounded-lg shadow-[2px_2px_0_0_rgba(0,0,0,1)] hover:translate-x-0.5 hover:translate-y-0.5 transition-all text-center font-['Space_Grotesk'] text-base"
                    >
                      🍻 INIZIA NUOVA BEVUTA {drinks.length > 0 && "(SALVA CORRENTE)"}
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-3 pt-2">
                    <button
                      onClick={() => setMenuSubPage('settings')}
                      className="w-full text-left p-3.5 bg-white hover:bg-yellow-50 border-4 border-black rounded-xl font-black text-sm shadow-[4px_4px_0_0_rgba(0,0,0,1)] flex items-center justify-between transition-all"
                    >
                      <span>⚙️ Impostazioni Profilo & Drink</span>
                      <span>➔</span>
                    </button>

                    <button
                      onClick={() => setMenuSubPage('formula')}
                      className="w-full text-left p-3.5 bg-white hover:bg-pink-50 border-4 border-black rounded-xl font-black text-sm shadow-[4px_4px_0_0_rgba(0,0,0,1)] flex items-center justify-between transition-all"
                    >
                      <span>📖 Come Funziona la Formula?</span>
                      <span>➔</span>
                    </button>

                    <button
                      onClick={() => setMenuSubPage('history')}
                      className="w-full text-left p-3.5 bg-white hover:bg-blue-50 border-4 border-black rounded-xl font-black text-sm shadow-[4px_4px_0_0_rgba(0,0,0,1)] flex items-center justify-between transition-all"
                    >
                      <span>📜 Storico Bevute ({history.length})</span>
                      <span>➔</span>
                    </button>

                    <button
                      onClick={() => setMenuSubPage('install')}
                      className="w-full text-left p-3.5 bg-white hover:bg-green-50 border-4 border-black rounded-xl font-black text-sm shadow-[4px_4px_0_0_rgba(0,0,0,1)] flex items-center justify-between transition-all"
                    >
                      <span>📲 Guida d'Installazione App</span>
                      <span>➔</span>
                    </button>

                    <button
                      onClick={() => setMenuSubPage('backup')}
                      className="w-full text-left p-3.5 bg-white hover:bg-purple-50 border-4 border-black rounded-xl font-black text-sm shadow-[4px_4px_0_0_rgba(0,0,0,1)] flex items-center justify-between transition-all"
                    >
                      <span>📊 Esporta & Importa Dati</span>
                      <span>➔</span>
                    </button>

                    <button
                      onClick={() => setMenuSubPage('reset')}
                      className="w-full text-left p-3.5 bg-red-100 hover:bg-red-200 border-4 border-black rounded-xl font-black text-sm shadow-[4px_4px_0_0_rgba(0,0,0,1)] flex items-center justify-between transition-all text-red-700"
                    >
                      <span>⚠️ Reset Totale App</span>
                      <span>➔</span>
                    </button>

                    <button
                      onClick={() => setMenuSubPage('privacy')}
                      className="w-full text-left p-3.5 bg-white hover:bg-gray-50 border-4 border-black rounded-xl font-black text-sm shadow-[4px_4px_0_0_rgba(0,0,0,1)] flex items-center justify-between transition-all"
                    >
                      <span>🔒 Privacy & Cookie Policy</span>
                      <span>➔</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Page 2: Settings (Profile + Presets) */}
              {menuSubPage === 'settings' && (
                <div className="space-y-6 text-left">
                  {/* Impostazioni Profilo */}
                  <div className="space-y-3">
                    <h4 className="text-sm font-black uppercase text-gray-550">Dati Fisici</h4>
                    <div className="space-y-3 bg-gray-50 p-4 rounded-lg border-2 border-black shadow-[2px_2px_0_0_rgba(0,0,0,1)]">
                      <div className="space-y-1.5">
                        <label className="text-xs font-black uppercase text-gray-555">Sesso</label>
                        <div className="flex border-2 border-black rounded-md overflow-hidden font-bold">
                          <button 
                            type="button"
                            onClick={() => setSex('M')}
                            className={cn("flex-1 py-1.5 px-2 text-xs transition-colors", sex === 'M' ? "bg-[#3b82f6] text-white" : "bg-white hover:bg-gray-100")}
                          >UOMO</button>
                          <div className="w-[2px] bg-black"></div>
                          <button 
                            type="button"
                            onClick={() => setSex('F')}
                            className={cn("flex-1 py-1.5 px-2 text-xs transition-colors", sex === 'F' ? "bg-[#ff90e8] text-black" : "bg-white hover:bg-gray-100")}
                          >DONNA</button>
                        </div>
                      </div>
                      
                      <div className="space-y-1.5">
                        <label className="text-xs font-black uppercase text-gray-555">Peso (kg)</label>
                        <input 
                          type="number" 
                          min="40" max="150" value={weight === '' ? '' : weight} 
                          onChange={(e) => setWeight(e.target.value === '' ? '' : Number(e.target.value))}
                          className="w-full px-3 py-1.5 border-2 border-black rounded-md focus:outline-none focus:bg-yellow-50 text-sm font-bold transition-colors"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Gestione Tasti Rapidi */}
                  <div className="space-y-3 pt-4 border-t-2 border-black border-dashed">
                    <h4 className="text-sm font-black uppercase text-gray-550">🍹 Tasti Rapidi Bevande</h4>
                    
                    <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                      {presets.map(p => {
                        const IconComp = ICON_MAP[p.iconName] || Beaker;
                        return (
                          <div key={p.id} className="flex justify-between items-center bg-gray-50 p-2 rounded-lg border-2 border-black text-xs font-bold shadow-[1px_1px_0_0_rgba(0,0,0,1)]">
                            <div className="flex items-center gap-2">
                              <IconComp className="w-4 h-4 shrink-0 text-gray-600" />
                              <span>{p.name} ({p.volumeML}ml, {p.abv}%)</span>
                            </div>
                            <button
                              type="button"
                              onClick={() => deletePreset(p.id)}
                              className="text-red-500 hover:text-red-700 transition-colors p-1"
                              title="Rimuovi questo tasto rapido"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        );
                      })}
                    </div>

                    {/* Add Preset Form */}
                    <div className="bg-yellow-50 p-3.5 rounded-lg border-2 border-black shadow-[2px_2px_0_0_rgba(0,0,0,1)] space-y-2">
                      <div className="text-xs font-black uppercase text-yellow-850">Nuovo Tasto Rapido:</div>
                      
                      <input 
                        type="text" 
                        placeholder="Nome (es. Gin Tonic)"
                        value={newPresetName}
                        onChange={(e) => setNewPresetName(e.target.value)}
                        className="w-full px-2 py-1.5 border-2 border-black rounded focus:outline-none focus:bg-white text-xs font-bold text-black"
                      />
                      
                      <div className="grid grid-cols-2 gap-2">
                        <input 
                          type="number" 
                          placeholder="Volume (ml)"
                          value={newPresetVolume === '' ? '' : newPresetVolume}
                          onChange={(e) => setNewPresetVolume(e.target.value === '' ? '' : Number(e.target.value))}
                          className="w-full px-2 py-1.5 border-2 border-black rounded focus:outline-none focus:bg-white text-xs font-bold text-black"
                        />
                        <input 
                          type="number" 
                          placeholder="Gradazione (%)"
                          value={newPresetAbv === '' ? '' : newPresetAbv}
                          onChange={(e) => setNewPresetAbv(e.target.value === '' ? '' : Number(e.target.value))}
                          className="w-full px-2 py-1.5 border-2 border-black rounded focus:outline-none focus:bg-white text-xs font-bold text-black"
                        />
                      </div>

                      <div className="flex gap-2 items-center justify-between pt-1">
                        <span className="text-[10px] font-black uppercase text-gray-550">Icona:</span>
                        <div className="flex gap-2">
                          {['beer', 'wine', 'cocktail', 'shot'].map(ic => {
                            const IconButton = ICON_MAP[ic] || Beaker;
                            return (
                              <button
                                key={ic}
                                type="button"
                                onClick={() => setNewPresetIcon(ic)}
                                className={cn(
                                  "p-1 rounded border-2 border-black transition-colors",
                                  newPresetIcon === ic ? "bg-[#ff90e8]" : "bg-white hover:bg-gray-150"
                                )}
                              >
                                <IconButton className="w-3.5 h-3.5 text-black" />
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={addCustomPreset}
                        className="w-full py-2 bg-[#a3e635] text-black font-black border-2 border-black rounded shadow-[2px_2px_0_0_rgba(0,0,0,1)] hover:bg-[#bbf7d0] transition-all text-center text-xs font-['Space_Grotesk']"
                      >
                        ➕ AGGIUNGI PULSANTE
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Page 3: History */}
              {menuSubPage === 'history' && (
                <div className="space-y-4 text-left">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-black uppercase text-gray-400">Bevute salvate: {history.length}</span>
                    {history.length > 0 && (
                      <button 
                        onClick={clearHistory}
                        className="text-xs font-black uppercase text-red-500 hover:text-red-700 transition-colors border-b-2 border-red-500"
                      >
                        Azzera Storico
                      </button>
                    )}
                  </div>

                  {history.length === 0 ? (
                    <div className="text-sm font-bold text-gray-400 py-8 text-center border-4 border-dashed border-gray-300 rounded-xl">
                      Nessuna bevuta registrata nello storico. 
                      <p className="text-xs mt-2 text-gray-500">I drink attivi verranno salvati nello storico quando inizi una nuova bevuta.</p>
                    </div>
                  ) : (
                    <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-1">
                      {history.map((item) => (
                        <div key={item.id} className="bg-white p-3 rounded-lg border-2 border-black space-y-2 shadow-[3px_3px_0_0_rgba(0,0,0,1)] relative text-left">
                          <button 
                            onClick={() => deleteHistoryItem(item.id)}
                            className="absolute top-2 right-2 text-gray-400 hover:text-red-500 transition-colors text-sm font-black p-1"
                            title="Elimina"
                          >
                            ✕
                          </button>
                          <div className="text-[10px] font-black uppercase text-gray-400 leading-none">{item.date}</div>
                          <div className="flex justify-between items-baseline pt-0.5">
                            <div className="text-sm font-black">
                              BAC max: <span className="text-red-500">{item.peakBac.toFixed(2)} g/l</span>
                            </div>
                            <div className="text-xs font-bold text-gray-500">
                              Rischio: {item.riskPeak.toFixed(1)}x
                            </div>
                          </div>
                          <div className="text-[11px] font-bold text-gray-650 truncate pr-6 border-t border-dashed border-gray-200 pt-1.5 mt-1.5">
                            {item.drinks.map(d => `${d.name} x${d.quantity}`).join(', ')}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Page 4: Install Tutorial */}
              {menuSubPage === 'install' && (
                <div className="space-y-4 text-left">
                  {isInstalled ? (
                    <div className="bg-green-100 border-2 border-green-500 p-3 rounded-lg text-xs font-bold text-green-800 flex items-center gap-2">
                      ✅ Schiantometro è già installato nella schermata Home!
                    </div>
                  ) : deferredPrompt ? (
                    <div className="bg-[#bbf7d0] border-4 border-black p-4 rounded-xl shadow-[4px_4px_0_0_rgba(0,0,0,1)] space-y-3">
                      <p className="text-sm font-bold">Il tuo browser è pronto per l'installazione automatica!</p>
                      <button
                        onClick={handleInstallClick}
                        className="w-full py-3 bg-[#a3e635] text-black font-black border-2 border-black rounded-lg shadow-[2px_2px_0_0_rgba(0,0,0,1)] hover:translate-x-0.5 hover:translate-y-0.5 transition-all text-center font-['Space_Grotesk'] text-sm"
                      >
                        📲 INSTALLA ORA LO SCHIANTOMETRO
                      </button>
                    </div>
                  ) : null}

                  <div className="space-y-3">
                    <div className="bg-white border-4 border-black p-4 rounded-xl shadow-[4px_4px_0_0_rgba(0,0,0,1)] space-y-4">
                      <h4 className="text-sm font-black uppercase text-black border-b-2 border-black pb-1">Tutorial Dettagliato</h4>
                      
                      <div className="space-y-4 text-xs font-bold text-gray-800">
                        {/* Apple iOS Tutorial */}
                        <div className="space-y-1.5">
                          <div className="flex items-center gap-2 font-black text-black">
                            <span>🍎</span>
                            <span>iPhone / iPad (Apple iOS)</span>
                          </div>
                          <div className="bg-gray-50 p-3 rounded border border-gray-300 space-y-1 text-gray-700 leading-relaxed list-decimal pl-6">
                            <li>Apri la pagina web su <strong>Safari</strong> (altri browser come Chrome su iOS non supportano questa funzione).</li>
                            <li>Tocca il pulsante <strong>Condividi</strong> (l'icona del quadrato con la freccia in alto situata in basso).</li>
                            <li>Scorri il menu a comparsa e seleziona la voce <strong>"Aggiungi alla schermata Home"</strong>.</li>
                            <li>Tocca <strong>"Aggiungi"</strong> nell'angolo in alto a destra. L'icona apparirà sulla tua Home!</li>
                          </div>
                        </div>

                        {/* Android Chrome Tutorial */}
                        <div className="space-y-1.5 pt-2 border-t border-gray-200">
                          <div className="flex items-center gap-2 font-black text-black">
                            <span>🤖</span>
                            <span>Telefono / Tablet (Android Chrome)</span>
                          </div>
                          <div className="bg-gray-50 p-3 rounded border border-gray-300 space-y-1 text-gray-700 leading-relaxed list-decimal pl-6">
                            <li>Apri la pagina web su <strong>Google Chrome</strong>.</li>
                            <li>Tocca l'icona dei <strong>3 puntini verticali</strong> in alto a destra nella barra di Chrome.</li>
                            <li>Nel menu a discesa seleziona <strong>"Installa app"</strong> o <strong>"Aggiungi a schermata Home"</strong>.</li>
                            <li>Conferma toccando <strong>"Installa"</strong> o <strong>"Aggiungi"</strong> sul pop-up di sistema. Fatto!</li>
                          </div>
                        </div>

                        {/* Computer Tutorial */}
                        <div className="space-y-1.5 pt-2 border-t border-gray-200">
                          <div className="flex items-center gap-2 font-black text-black">
                            <span>💻</span>
                            <span>Computer (PC Windows, Mac o Linux)</span>
                          </div>
                          <div className="bg-gray-50 p-3 rounded border border-gray-300 space-y-1 text-gray-700 leading-relaxed list-decimal pl-6">
                            <li>Usa Google Chrome o Microsoft Edge.</li>
                            <li>Nella barra degli indirizzi in alto a destra, clicca sull'icona a forma di <strong>computer con una freccia di download</strong> o sul simbolo <strong>+</strong>.</li>
                            <li>Clicca su <strong>"Installa"</strong> per installare lo Schiantometro sul tuo desktop!</li>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Page 5: Import / Export */}
              {menuSubPage === 'backup' && (
                <div className="space-y-4 text-left">
                  <p className="text-xs font-bold text-gray-600 leading-relaxed">
                    Usa queste opzioni per fare un backup delle tue bevute o per visualizzare l'intero storico in formato tabellare con programmi come Excel o Google Fogli.
                  </p>

                  <div className="space-y-3 pt-2">
                    <div className="bg-white border-4 border-black p-4 rounded-xl shadow-[4px_4px_0_0_rgba(0,0,0,1)] space-y-3">
                      <h4 className="text-xs font-black uppercase text-gray-550 border-b border-gray-200 pb-1">Esportazione</h4>
                      
                      <button
                        onClick={exportToCSV}
                        className="w-full py-3 bg-[#ff90e8] hover:bg-pink-200 text-black font-black border-2 border-black rounded-lg shadow-[3px_3px_0_0_rgba(0,0,0,1)] hover:translate-x-0.5 hover:translate-y-0.5 transition-all text-center text-sm font-['Space_Grotesk']"
                      >
                        📊 ESPORTA PER EXCEL (CSV)
                      </button>

                      <button
                        onClick={exportBackupJSON}
                        className="w-full py-3 bg-white hover:bg-gray-50 text-black font-black border-2 border-black rounded-lg shadow-[3px_3px_0_0_rgba(0,0,0,1)] hover:translate-x-0.5 hover:translate-y-0.5 transition-all text-center text-sm font-['Space_Grotesk']"
                      >
                        💾 SALVA BACKUP STRUTTURATO (JSON)
                      </button>
                    </div>

                    <div className="bg-white border-4 border-black p-4 rounded-xl shadow-[4px_4px_0_0_rgba(0,0,0,1)] space-y-3">
                      <h4 className="text-xs font-black uppercase text-gray-550 border-b border-gray-200 pb-1">Importazione</h4>
                      
                      <label className="block w-full py-3 bg-yellow-100 hover:bg-yellow-250 text-black font-black text-sm border-2 border-black border-dashed rounded-lg text-center cursor-pointer shadow-[3px_3px_0_0_rgba(0,0,0,1)] transition-all">
                        📂 IMPORTA BACKUP (.JSON)
                        <input 
                          type="file" 
                          accept=".json" 
                          onChange={handleImportJSON} 
                          className="hidden" 
                        />
                      </label>
                      <p className="text-[10px] text-gray-550 text-center font-bold">Unirà le bevute importate senza sovrascrivere quelle presenti.</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Page 6: Total Reset */}
              {menuSubPage === 'reset' && (
                <div className="space-y-4 text-left">
                  <div className="bg-red-50 border-4 border-red-500 p-4 rounded-xl text-xs font-bold text-red-800 space-y-2 shadow-[4px_4px_0_0_rgba(239,68,68,0.2)]">
                    <div className="text-sm font-black uppercase text-red-700">⚠️ ATTENZIONE: AZIONE IRREVERSIBILE!</div>
                    <p className="leading-relaxed">
                      Cliccando sul pulsante sotto, cancellerai in modo definitivo tutti i dati memorizzati sul dispositivo:
                    </p>
                    <ul className="list-disc pl-5 space-y-1">
                      <li>L'intero <strong>storico delle bevute passate</strong>.</li>
                      <li>La sessione attiva (drink bevuti stasera).</li>
                      <li>Le preferenze fisiche (peso e sesso).</li>
                      <li>I tasti rapidi personalizzati (ritorneranno quelli di default).</li>
                    </ul>
                  </div>

                  <button
                    onClick={() => {
                      if (confirm('Sei sicuro al 100% di voler ripristinare la webapp a zero? Perderai anche lo storico delle bevute.')) {
                        localStorage.clear();
                        window.location.reload();
                      }
                    }}
                    className="w-full py-4 bg-red-500 hover:bg-red-650 text-white font-black border-4 border-black rounded-lg shadow-[4px_4px_0_0_rgba(0,0,0,1)] hover:translate-x-0.5 hover:translate-y-0.5 transition-all text-center text-sm font-['Space_Grotesk'] uppercase"
                  >
                    💥 ELIMINA TUTTO E COMINCIA DA ZERO
                  </button>
                </div>
              )}

              {/* Page 7: Formula Explanation */}
              {menuSubPage === 'formula' && (
                <div className="space-y-4 text-left text-xs leading-relaxed font-bold text-gray-800">
                  <div className="bg-white border-4 border-black p-4 rounded-xl shadow-[4px_4px_0_0_rgba(0,0,0,1)] space-y-3">
                    <h4 className="text-sm font-black uppercase text-black border-b-2 border-black pb-1">🧪 Il Modello Fisiologico</h4>
                    <p>
                      Lo Schiantometro utilizza un modello scientifico accreditato per calcolare la concentrazione di alcol nel sangue (BAC) e stimare il tempo di smaltimento.
                    </p>
                  </div>

                  <div className="bg-white border-4 border-black p-4 rounded-xl shadow-[4px_4px_0_0_rgba(0,0,0,1)] space-y-3">
                    <h5 className="text-[11px] font-black uppercase text-red-650">1. Calcolo Grammi di Alcol Puro</h5>
                    <p>
                      Per ciascuna bevanda, l'alcol consumato in grammi (G) è calcolato come:
                    </p>
                    <div className="bg-gray-50 p-2.5 rounded border-2 border-black text-center font-mono font-black text-xs">
                      G = Vol (ml) × (ABV / 100) × 0.8 × Qty
                    </div>
                    <p className="text-[10px] text-gray-550">
                      * 0.8 g/ml è la densità dell'etanolo.
                    </p>
                  </div>

                  <div className="bg-white border-4 border-black p-4 rounded-xl shadow-[4px_4px_0_0_rgba(0,0,0,1)] space-y-3">
                    <h5 className="text-[11px] font-black uppercase text-red-650">2. Formula di Widmark e Watson</h5>
                    <p>
                      La concentrazione iniziale teorica di picco viene corretta in base al sesso, al peso e allo stato dello stomaco:
                    </p>
                    <div className="bg-gray-50 p-2.5 rounded border-2 border-black text-center font-mono font-black text-xs">
                      BAC₀ = G / (Peso × r × f)
                    </div>
                    <ul className="list-disc pl-4 space-y-1 text-[11px]">
                      <li><strong>Coefficiente di distribuzione (r):</strong> 0.73 per gli Uomini, 0.66 per le Donne.</li>
                      <li><strong>Fattore Stomaco (f):</strong> 1.0 se a stomaco vuoto; 1.2 se a stomaco pieno (rallenta l'assorbimento e riduce il picco alcolemico del 16.7%).</li>
                    </ul>
                  </div>

                  <div className="bg-white border-4 border-black p-4 rounded-xl shadow-[4px_4px_0_0_rgba(0,0,0,1)] space-y-3">
                    <h5 className="text-[11px] font-black uppercase text-red-650">3. Smaltimento Temporale</h5>
                    <p>
                      Il fegato metabolizza l'alcol ad un tasso costante (β = 0.15 g/l all'ora). Il tasso alcolemico corrente è:
                    </p>
                    <div className="bg-gray-50 p-2.5 rounded border-2 border-black text-center font-mono font-black text-xs">
                      BAC = max(0, BAC₀ - (0.15 × T))
                    </div>
                    <p>
                      Per considerare l'assorbimento graduale durante la serata, il tempo di metabolizzazione (T) è calcolato come:
                    </p>
                    <div className="bg-gray-50 p-2 text-center font-mono text-[10px] border border-gray-300 rounded">
                      T = (Durata / 2) + Tempo dall'ultimo drink
                    </div>
                  </div>

                  <div className="bg-white border-4 border-black p-4 rounded-xl shadow-[4px_4px_0_0_rgba(0,0,0,1)] space-y-3">
                    <h5 className="text-[11px] font-black uppercase text-red-650">4. Curva del Rischio (Borkenstein)</h5>
                    <p>
                      Il moltiplicatore del rischio relativo di incidenti stradali segue la formula derivata dal celebre studio di Grand Rapids:
                    </p>
                    <div className="bg-gray-50 p-2.5 rounded border-2 border-black text-center font-mono font-black text-xs">
                      Rischio = e^(2.4 × BAC)
                    </div>
                    <ul className="list-disc pl-4 space-y-1 text-[11px]">
                      <li><strong>BAC = 0.5 (Limite):</strong> Rischio triplicato (~3.3x)</li>
                      <li><strong>BAC = 1.0:</strong> Rischio decuplicato (~11x)</li>
                      <li><strong>BAC = 1.5:</strong> Rischio moltiplicato per ~36x</li>
                    </ul>
                  </div>
                </div>
              )}

              {/* Page 8: Privacy & Cookie Policy */}
              {menuSubPage === 'privacy' && (
                <div className="space-y-4 text-left text-xs leading-relaxed font-bold text-gray-800">
                  <div className="bg-white border-4 border-black p-4 rounded-xl shadow-[4px_4px_0_0_rgba(0,0,0,1)] space-y-3">
                    <h4 className="text-sm font-black uppercase text-black border-b-2 border-black pb-1">🔒 Informativa Privacy</h4>
                    <p>
                      Ai sensi del <strong>Regolamento UE 2016/679 (GDPR)</strong>, della <strong>Direttiva ePrivacy 2002/58/CE</strong> e del <strong>D.Lgs. 196/2003</strong> (Codice Privacy italiano, aggiornato dal D.Lgs. 101/2018), ti informiamo su come trattiamo i tuoi dati.
                    </p>
                  </div>

                  <div className="bg-white border-4 border-black p-4 rounded-xl shadow-[4px_4px_0_0_rgba(0,0,0,1)] space-y-3">
                    <h5 className="text-[11px] font-black uppercase text-gray-600">1. Titolare del Trattamento</h5>
                    <p>Il titolare del trattamento è il team OBC, contattabile tramite la repository GitHub del progetto.</p>
                  </div>

                  <div className="bg-white border-4 border-black p-4 rounded-xl shadow-[4px_4px_0_0_rgba(0,0,0,1)] space-y-3">
                    <h5 className="text-[11px] font-black uppercase text-gray-600">2. Dati Raccolti & Finalità</h5>
                    <ul className="list-disc pl-4 space-y-1.5">
                      <li><strong>Dati inseriti dall'utente</strong> (peso, sesso, bevande): memorizzati <strong>esclusivamente in locale</strong> sul tuo dispositivo tramite <code>localStorage</code>. Non vengono mai trasmessi a server esterni.</li>
                      <li><strong>Dati di navigazione (Analytics)</strong>: se accetti i cookie analitici, utilizziamo <strong>Microsoft Clarity</strong> per raccogliere dati anonimi di utilizzo (click, scroll, sessioni). Clarity può impostare cookie di profilazione. Questi dati ci aiutano a migliorare l'esperienza utente.</li>
                    </ul>
                  </div>

                  <div className="bg-white border-4 border-black p-4 rounded-xl shadow-[4px_4px_0_0_rgba(0,0,0,1)] space-y-3">
                    <h5 className="text-[11px] font-black uppercase text-gray-600">3. Cookie Utilizzati</h5>
                    <div className="overflow-x-auto">
                      <table className="w-full text-[10px] border-collapse">
                        <thead>
                          <tr className="border-b-2 border-black">
                            <th className="text-left py-1 pr-2">Cookie</th>
                            <th className="text-left py-1 pr-2">Tipo</th>
                            <th className="text-left py-1 pr-2">Fornitore</th>
                            <th className="text-left py-1">Finalità</th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr className="border-b border-gray-200">
                            <td className="py-1 pr-2 font-mono">localStorage</td>
                            <td className="py-1 pr-2">Tecnico</td>
                            <td className="py-1 pr-2">Locale</td>
                            <td className="py-1">Salvataggio preferenze e sessioni</td>
                          </tr>
                          <tr className="border-b border-gray-200">
                            <td className="py-1 pr-2 font-mono">_clck, _clsk</td>
                            <td className="py-1 pr-2">Analitico</td>
                            <td className="py-1 pr-2">Microsoft Clarity</td>
                            <td className="py-1">Analisi comportamento utente</td>
                          </tr>
                          <tr>
                            <td className="py-1 pr-2 font-mono">MUID, ANONCHK</td>
                            <td className="py-1 pr-2">Profilazione</td>
                            <td className="py-1 pr-2">Microsoft</td>
                            <td className="py-1">Identificazione sessione anonima</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <div className="bg-white border-4 border-black p-4 rounded-xl shadow-[4px_4px_0_0_rgba(0,0,0,1)] space-y-3">
                    <h5 className="text-[11px] font-black uppercase text-gray-600">4. Base Giuridica</h5>
                    <ul className="list-disc pl-4 space-y-1">
                      <li><strong>Cookie tecnici</strong> (localStorage): legittimo interesse / necessità contrattuale (Art. 6.1.b GDPR). Non richiedono consenso.</li>
                      <li><strong>Cookie analitici e di profilazione</strong> (Clarity): consenso esplicito dell'utente (Art. 6.1.a GDPR, Art. 122 D.Lgs. 196/2003). Attivati solo dopo accettazione del banner.</li>
                    </ul>
                  </div>

                  <div className="bg-white border-4 border-black p-4 rounded-xl shadow-[4px_4px_0_0_rgba(0,0,0,1)] space-y-3">
                    <h5 className="text-[11px] font-black uppercase text-gray-600">5. I Tuoi Diritti (Artt. 15-22 GDPR)</h5>
                    <p>Hai il diritto di accesso, rettifica, cancellazione, limitazione, opposizione e portabilità dei dati. Puoi esercitare i tuoi diritti contattandoci tramite GitHub.</p>
                  </div>

                  <div className="bg-white border-4 border-black p-4 rounded-xl shadow-[4px_4px_0_0_rgba(0,0,0,1)] space-y-3">
                    <h5 className="text-[11px] font-black uppercase text-gray-600">6. Gestione Consenso Cookie</h5>
                    <p>Stato attuale: <strong className={cookieConsent === 'accepted' ? 'text-green-600' : cookieConsent === 'rejected' ? 'text-red-600' : 'text-yellow-600'}>
                      {cookieConsent === 'accepted' && '✅ Cookie analitici accettati'}
                      {cookieConsent === 'rejected' && '❌ Cookie analitici rifiutati'}
                      {cookieConsent === 'pending' && '⏳ In attesa di scelta'}
                    </strong></p>
                    <button
                      onClick={handleCookieRevoke}
                      className="w-full py-2.5 bg-yellow-100 hover:bg-yellow-200 text-black font-black border-2 border-black rounded-lg shadow-[2px_2px_0_0_rgba(0,0,0,1)] transition-all text-center text-xs"
                    >
                      🔄 REVOCA / MODIFICA CONSENSO COOKIE
                    </button>
                  </div>

                  <div className="bg-gray-50 border-2 border-gray-300 p-3 rounded-lg text-[10px] text-gray-500 leading-relaxed">
                    <p>Ultimo aggiornamento: Luglio 2026. Questa informativa è conforme al Regolamento UE 2016/679 (GDPR), alla Direttiva ePrivacy 2002/58/CE, al D.Lgs. 196/2003 e alle Linee Guida del Garante Privacy italiano sui cookie (10 giugno 2021).</p>
                  </div>
                </div>
              )}

              <div className="text-[10px] font-bold text-gray-400 text-center pt-2 border-t border-gray-150">
                Schiantometro v1.3.0 · OBC
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ========== GDPR Cookie Consent Banner ========== */}
      <AnimatePresence>
        {cookieConsent === 'pending' && (
          <motion.div
            initial={{ y: 200, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 200, opacity: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="fixed bottom-0 left-0 right-0 z-[60] p-3 sm:p-4"
          >
            <div className="max-w-lg mx-auto bg-white border-4 border-black rounded-xl p-4 sm:p-5 shadow-[6px_6px_0_0_rgba(0,0,0,1)] space-y-3">
              <div className="flex items-start gap-2">
                <span className="text-2xl">🍪</span>
                <div>
                  <h4 className="font-black text-sm text-black uppercase">Cookie & Privacy</h4>
                  <p className="text-[11px] font-bold text-gray-700 leading-relaxed mt-1">
                    Questo sito utilizza <strong>cookie tecnici</strong> (necessari al funzionamento) e <strong>cookie analitici di terze parti</strong> (Microsoft Clarity) per migliorare l'esperienza utente.
                    I cookie analitici vengono attivati <strong>solo con il tuo consenso esplicito</strong>, ai sensi del GDPR (UE 2016/679) e del D.Lgs. 196/2003.
                  </p>
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={handleCookieAccept}
                  className="flex-1 py-2.5 bg-[#a3e635] hover:bg-[#86efac] text-black font-black text-xs border-2 border-black rounded-lg shadow-[2px_2px_0_0_rgba(0,0,0,1)] hover:translate-x-0.5 hover:translate-y-0.5 transition-all uppercase"
                >
                  ✅ Accetta Tutti
                </button>
                <button
                  onClick={handleCookieReject}
                  className="flex-1 py-2.5 bg-gray-100 hover:bg-gray-200 text-black font-black text-xs border-2 border-black rounded-lg shadow-[2px_2px_0_0_rgba(0,0,0,1)] hover:translate-x-0.5 hover:translate-y-0.5 transition-all uppercase"
                >
                  ❌ Solo Necessari
                </button>
              </div>
              <button
                onClick={() => { setMenuSubPage('privacy'); setIsMenuOpen(true); }}
                className="w-full text-[10px] font-bold text-gray-500 hover:text-black underline transition-colors text-center"
              >
                Leggi la Privacy & Cookie Policy completa
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
