import React, { useState, useMemo, useEffect, useRef } from 'react';
import { ShoppingBag, Plus, Minus, ChevronRight, X, Trash2, Utensils, Facebook, MapPin, Loader2, Gift, Star, Phone, Clock, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { fetchSheetData, submitSheetData, SheetDish, SheetCategory } from './services/googleSheets';

// ==========================================
// 📋 CONFIGURACIÓN DE LA PLANTILLA DEL MENÚ
// ==========================================
const RESTAURANTE_NAME = "Criollazos Gourmet";
const RESTAURANTE_SLOGAN = "Restaurante Tradicional / ¡Disfrute de nuestros sabores tradicionales!";
const WHATSAPP_NUMBER = "918802043"; // WhatsApp provisto
const FACEBOOK_URL = "";
const MAPS_URL = "";
const TEXTO_MARQUEE = "🇵🇪 SABOR 100% PERUANO • DE LA RED A TU MESA Y DEL CILINDRO A TU PALADAR • ¡PIDELO YA! 🍲🔥";
const BIRTHDAY_COPY = "¡Celebra tu día a lo grande, a lo criollazo! 🎉 Regístrate aquí y llévate una chicha de jora o leche de tigre de cortesía. 🎁";
// ==========================================

interface Dish {
  nombre: string;
  descripcion?: string;
  imagen?: string;
  precio: string;
  popular?: boolean;
}

interface Category {
  id: string;
  nombre: string;
  items: Dish[];
}

interface CartItem {
  nombre: string;
  precio: string;
  cantidad: number;
}

// Catálogo local por defecto precargado con imágenes premium de alta calidad (Unsplash auténtico)
const LOCAL_CATALOG: Category[] = [
  {
    id: "ceviches",
    nombre: "Ceviches",
    items: [
      {
        nombre: "Ceviche del día",
        descripcion: "Clásico ceviche elaborado con la pesca fresca del día, ají panca, camote y choclo tierno.",
        precio: "S/ 25",
        imagen: "https://images.unsplash.com/photo-1626132647523-66f5bf380027?q=80&w=500&auto=format&fit=crop",
        popular: true
      },
      {
        nombre: "Ceviche de pota",
        descripcion: "Ceviche tradicional a base de pota fresca marinada en limón puro y ajíes norteños.",
        precio: "S/ 18",
        imagen: "https://images.unsplash.com/photo-1535513901898-7a0879ebb7c0?q=80&w=500&auto=format&fit=crop"
      },
      {
        nombre: "Ceviche de conchas negras",
        descripcion: "Poderoso ceviche de selectas y frescas conchas negras de los manglares de Tumbes.",
        precio: "S/ 45",
        imagen: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=500&auto=format&fit=crop",
        popular: true
      },
      {
        nombre: "Causa de mariscos acevichado",
        descripcion: "Suave masa de causa de papa amarilla con ají amarillo, coronada con mariscos en exquisita salsa acevichada.",
        precio: "S/ 28",
        imagen: "https://images.unsplash.com/photo-1544025162-d76694265947?q=80&w=500&auto=format&fit=crop"
      }
    ]
  },
  {
    id: "duos-marino",
    nombre: "Dúos Marino",
    items: [
      {
        nombre: "Arroz con mariscos + Ceviche",
        descripcion: "La combinación marina perfecta: arroz meloso con mariscos seleccionados acompañado de ceviche fresco.",
        precio: "S/ 28",
        imagen: "https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?q=80&w=500&auto=format&fit=crop",
        popular: true
      },
      {
        nombre: "Chaufá de mariscos + Ceviche",
        descripcion: "Fusión oriental-marina: arroz chaufa salteado al wok con mariscos y refrescante ceviche del día.",
        precio: "S/ 28",
        imagen: "https://images.unsplash.com/photo-1512058564366-18510be2db19?q=80&w=500&auto=format&fit=crop"
      }
    ]
  },
  {
    id: "trios-marino",
    nombre: "Tríos Marino",
    items: [
      {
        nombre: "Arroz con mariscos + Chicharrón + Ceviche",
        descripcion: "El trío clásico bandera de las cevicherías peruanas: arroz marino, chicharrón de pescado crujiente y ceviche.",
        precio: "S/ 30",
        imagen: "https://images.unsplash.com/photo-1535401991746-da3d9055713e?q=80&w=500&auto=format&fit=crop",
        popular: true
      },
      {
        nombre: "Chaufá de mariscos + Chicharrón de pescado",
        descripcion: "Combinación contundente de chaufa al wok colmado de mariscos, pescado crocante y ceviche fresco.",
        precio: "S/ 30",
        imagen: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?q=80&w=500&auto=format&fit=crop"
      }
    ]
  },
  {
    id: "especialidades-marinas",
    nombre: "Especialidades Marinas",
    items: [
      {
        nombre: "Leche de tigre + chicharrón",
        descripcion: "Copa helada de leche de tigre concentrada, acompañada de una porción de chicharrón de pescado bien crocante.",
        precio: "S/ 20",
        imagen: "https://images.unsplash.com/photo-1551248429-40975aa4de74?q=80&w=500&auto=format&fit=crop"
      },
      {
        nombre: "Jalea mixta",
        descripcion: "Abundante mixtura de pescados y mariscos fritos al punto de crocancia, yucas doradas y sarsa criolla refrescante.",
        precio: "S/ 38",
        imagen: "https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?q=80&w=500&auto=format&fit=crop",
        popular: true
      },
      {
        nombre: "Sudado de tramboyo",
        descripcion: "Sustancioso y reponedor sudado tradicional de tramboyo entero cocido a fuego lento en sus propios jugos y chicha de jora.",
        precio: "S/ 40",
        imagen: "https://images.unsplash.com/photo-1608897013039-887f21d8c804?q=80&w=500&auto=format&fit=crop"
      },
      {
        nombre: "Parihuela mixta",
        descripcion: "Concentrado y energizante caldo levanta muertos a base de cangrejo, conchas, pescados y mariscos peruanos.",
        precio: "S/ 35",
        imagen: "https://images.unsplash.com/photo-1603105037880-880cd4edfb0d?q=80&w=500&auto=format&fit=crop"
      }
    ]
  },
  {
    id: "entradas",
    nombre: "Entradas y Caldos",
    items: [
      {
        nombre: "Caldo Cordero",
        descripcion: "Sustancioso y reponedor caldo tradicional de cordero tierno, con hierbas andinas y mote.",
        precio: "S/ 18",
        imagen: "https://images.unsplash.com/photo-1547592180-85f173990554?q=80&w=500&auto=format&fit=crop"
      },
      {
        nombre: "Caldo de Mondongo",
        descripcion: "Clásico y reconfortante caldo criollo de mote con mondongo de res bien cocido y aromáticas.",
        precio: "S/ 15",
        imagen: "https://images.unsplash.com/photo-1547592160-a219dd5d60cd?q=80&w=500&auto=format&fit=crop"
      },
      {
        nombre: "Caldo de Cabeza",
        descripcion: "Caldo andino sumamente concentrado y contundente, cocido con cabeza de cordero y especias andinas.",
        precio: "S/ 20",
        imagen: "https://images.unsplash.com/photo-1608897013039-887f21d8c804?q=80&w=500&auto=format&fit=crop"
      }
    ]
  },
  {
    id: "chicharron-al-peso",
    nombre: "Chicharrón al Peso",
    items: [
      {
        nombre: "Chicharrón de Panceta 1/4",
        descripcion: "Cuarto de kilo de jugoso y crocante chicharrón de panceta de cerdo cocido a la perfección, servido con camote y sarsa criolla.",
        precio: "S/ 25",
        imagen: "https://images.unsplash.com/photo-1544025162-d76694265947?q=80&w=500&auto=format&fit=crop"
      },
      {
        nombre: "Chicharrón de Panceta 1 kg",
        descripcion: "Un kilo completo de nuestro crujiente y jugoso chicharrón de panceta premium, ideal para compartir en familia con camote y sarsa.",
        precio: "S/ 100",
        imagen: "https://images.unsplash.com/photo-1606843046080-d5ab15b816c6?q=80&w=500&auto=format&fit=crop",
        popular: true
      }
    ]
  },
  {
    id: "platos-criollos",
    nombre: "Platos Criollos",
    items: [
      {
        nombre: "Pan con chicharrón",
        descripcion: "Sándwich clásico peruano con jugosos trozos de chicharrón de panceta, camote frito y sarsa criolla en pan crujiente.",
        precio: "S/ 8",
        imagen: "https://images.unsplash.com/photo-1600891964599-f61ba0e24092?q=80&w=500&auto=format&fit=crop"
      },
      {
        nombre: "Chicharrón colorado",
        descripcion: "Tradicional chicharrón preparado al estilo colorado con ají panca y secretos de la abuela.",
        precio: "S/ 25",
        imagen: "https://images.unsplash.com/photo-1544025162-d76694265947?q=80&w=500&auto=format&fit=crop"
      },
      {
        nombre: "Picante de cuy",
        descripcion: "Plato bandera andino: cuy crocante aderezado en una salsa espesa de ají panca, maní tostado y papas nativas.",
        precio: "S/ 35",
        imagen: "https://images.unsplash.com/photo-1565557623262-b51c2513a641?q=80&w=500&auto=format&fit=crop",
        popular: true
      },
      {
        nombre: "Chancho al cilindro",
        descripcion: "Tierna carne de cerdo ahumada lentamente al cilindro con leña seleccionada, logrando una piel crujiente y carne jugosa.",
        precio: "S/ 35",
        imagen: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?q=80&w=500&auto=format&fit=crop",
        popular: true
      },
      {
        nombre: "1/4 de pollo al cilindro",
        descripcion: "Cuarto de pollo tierno y jugoso ahumado al cilindro, sazonado con hierbas aromáticas peruanas.",
        precio: "S/ 35",
        imagen: "https://images.unsplash.com/photo-1608039829572-78524f79c4c7?q=80&w=500&auto=format&fit=crop"
      },
      {
        nombre: "Arroz con pato",
        descripcion: "Exquisito arroz con pato preparado a la chiclayana, con culantro fresco, cerveza negra, ají amarillo y sarsa criolla.",
        precio: "S/ 42",
        imagen: "https://images.unsplash.com/photo-1512058564366-18510be2db19?q=80&w=500&auto=format&fit=crop",
        popular: true
      },
      {
        nombre: "Cabrito con frijoles",
        descripcion: "Tierno cabrito de leche guisado con chicha de jora y loche, servido con cremosos frijoles y arroz blanco.",
        precio: "S/ 35",
        imagen: "https://images.unsplash.com/photo-1608897013039-887f21d8c804?q=80&w=500&auto=format&fit=crop"
      }
    ]
  },
  {
    id: "ronda-criolla",
    nombre: "Rondas Especiales",
    items: [
      {
        nombre: "RONDA CRIOLLA",
        descripcion: "¡La joya de la corona! Espectacular y abundante combinación para compartir: Arroz con pato + Cabrito a la norteña + Chancho al cilindro + Sopa seca. Sabor 100% auténtico.",
        precio: "S/ 75",
        imagen: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?q=80&w=500&auto=format&fit=crop",
        popular: true
      }
    ]
  },
  {
    id: "salteados",
    nombre: "Salteados al Wok",
    items: [
      {
        nombre: "Lomo saltado",
        descripcion: "Jugosos trozos de lomo de res salteados al fuego vivo en wok con cebolla morada, tomate, ají amarillo, acompañados de papas fritas crujientes y arroz.",
        precio: "S/ 30",
        imagen: "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?q=80&w=500&auto=format&fit=crop",
        popular: true
      },
      {
        nombre: "Pollo saltado",
        descripcion: "Jugoso pollo deshuesado salteado al wok al más puro estilo criollo con cebolla, tomate, papas fritas y arroz calientito.",
        precio: "S/ 25",
        imagen: "https://images.unsplash.com/photo-1512058564366-18510be2db19?q=80&w=500&auto=format&fit=crop"
      },
      {
        nombre: "Tallarín saltado",
        descripcion: "Fideos tallarines salteados al wok a fuego alto con verduras frescas, salsa de soya y tierna carne o pollo a elección.",
        precio: "S/ 27",
        imagen: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?q=80&w=500&auto=format&fit=crop"
      }
    ]
  }
];

// Lista de categorías que disparan el tema marino (azul)
const MARINE_IDS = ["ceviches", "duos-marino", "trios-marino", "especialidades-marinas"];

export default function App() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [showSummary, setShowSummary] = useState(false);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  
  // Refs para el scroll y contenedores
  const mainRef = useRef<HTMLDivElement>(null);
  const isScrollingRef = useRef(false);

  // States for Birthday Form
  const [showBirthdayForm, setShowBirthdayForm] = useState(false);
  const [isSubmittingBirthday, setIsSubmittingBirthday] = useState(false);
  const [birthdaySuccess, setBirthdaySuccess] = useState(false);
  const [birthdayData, setBirthdayData] = useState({
    nombre: '',
    telefono: '',
    fechaNacimiento: '',
    distrito: '',
    correo: ''
  });

  // States for Review Form
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [reviewSuccess, setReviewSuccess] = useState(false);
  const [reviewData, setReviewData] = useState({
    estrellasMozo: 0,
    estrellasComida: 0,
    comentario: ''
  });

  // Carga de datos con fallback local
  useEffect(() => {
    const loadData = async () => {
      try {
        const SHEET_ID = ''; // Si el usuario define un ID real de Google Sheet, se activa
        if (SHEET_ID && SHEET_ID.trim() !== '') {
          const [cats, dishes] = await Promise.all([
            fetchSheetData<SheetCategory>('Categorías'),
            fetchSheetData<SheetDish>('Platos')
          ]);

          if (cats && cats.length > 0) {
            const formattedCategories: Category[] = cats.map(c => ({
              id: c.nombre.toLowerCase().replace(/\s+/g, '-'),
              nombre: c.nombre,
              items: dishes
                .filter(d => d.categoría === c.nombre)
                .map(d => ({
                  nombre: d['nombre del plato'],
                  descripcion: d.descripción,
                  precio: d.precio,
                  imagen: d['URL de imagen'] || null
                }))
            }));
            setCategories(formattedCategories);
            if (formattedCategories.length > 0) {
              setActiveCategory(formattedCategories[0].id);
            }
            setLoading(false);
            return;
          }
        }
      } catch (error) {
        console.error("Error fetching Google Sheets data, using high-fidelity local catalog:", error);
      }

      // Si no hay sheet configurada, se carga el catálogo local premium
      setCategories(LOCAL_CATALOG);
      if (LOCAL_CATALOG.length > 0) {
        setActiveCategory(LOCAL_CATALOG[0].id);
      }
      setLoading(false);
    };

    loadData();
  }, []);

  // Determinar si la categoría activa pertenece a la identidad Marina o Criolla
  const isMarineTheme = useMemo(() => {
    if (!activeCategory) return false;
    return MARINE_IDS.includes(activeCategory.toLowerCase());
  }, [activeCategory]);

  // Detector de Scroll para activar categorías automáticamente
  useEffect(() => {
    const handleScroll = () => {
      if (isScrollingRef.current) return;
      const mainEl = mainRef.current;
      if (!mainEl) return;

      const scrollPos = mainEl.scrollTop + 140; // Offset para el header sticky
      
      let foundCategory = activeCategory;
      for (const cat of categories) {
        const el = document.getElementById(`cat-${cat.id}`);
        if (el) {
          const offsetTop = el.offsetTop;
          const offsetHeight = el.offsetHeight;
          if (scrollPos >= offsetTop && scrollPos < offsetTop + offsetHeight) {
            foundCategory = cat.id;
            break;
          }
        }
      }

      if (foundCategory && foundCategory !== activeCategory) {
        setActiveCategory(foundCategory);
      }
    };

    const mainEl = mainRef.current;
    if (mainEl) {
      mainEl.addEventListener('scroll', handleScroll);
    }
    return () => {
      if (mainEl) {
        mainEl.removeEventListener('scroll', handleScroll);
      }
    };
  }, [categories, activeCategory]);

  const cartCount = useMemo(() => cart.reduce((acc, item) => acc + item.cantidad, 0), [cart]);

  const addToCart = (dish: Dish) => {
    setCart(prev => {
      const existing = prev.find(i => i.nombre === dish.nombre && i.precio === dish.precio);
      if (existing) {
        return prev.map(i =>
          (i.nombre === dish.nombre && i.precio === dish.precio)
            ? { ...i, cantidad: i.cantidad + 1 }
            : i
        );
      }
      return [...prev, { nombre: dish.nombre, precio: dish.precio, cantidad: 1 }];
    });
  };

  const updateQuantity = (nombre: string, precio: string, delta: number) => {
    setCart(prev =>
      prev
        .map(i => {
          if (i.nombre === nombre && i.precio === precio) {
            const newQty = i.cantidad + delta;
            return newQty > 0 ? { ...i, cantidad: newQty } : null;
          }
          return i;
        })
        .filter(Boolean) as CartItem[]
    );
  };

  const calculateTotal = () => {
    return cart.reduce((acc, item) => {
      const cleanPrice = item.precio.replace(/^[^\d]*/, '');
      const num = parseFloat(cleanPrice) || 0;
      return acc + num * item.cantidad;
    }, 0);
  };

  const sendToWhatsApp = () => {
    const total = calculateTotal();
    let message = `*🔥 ¡HOLA CRIOLLAZOS GOURMET! DESEO REALIZAR EL SIGUIENTE PEDIDO:*\n\n`;
    
    // Agrupar items por si son marinos o criollos para que el WhatsApp se vea increíble
    cart.forEach((item, index) => {
      const isItemMarine = categories.some(cat => 
        MARINE_IDS.includes(cat.id) && cat.items.some(dish => dish.nombre === item.nombre)
      );
      const emoji = isItemMarine ? '🐟' : '🥩';
      message += `*${index + 1}. ${item.cantidad}x* ${emoji} _${item.nombre}_ → *${item.precio} c/u*\n`;
    });

    message += `\n*💵 TOTAL A PAGAR:* *S/.${total.toFixed(2)}*\n`;
    message += `*📍 Método:* _Para llevar / Mesa_\n`;
    message += `*🇵🇪 ¡Sabor 100% Criollazo!*`;
    
    const url = `https://wa.me/51${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
  };

  const scrollToCategory = (catId: string) => {
    isScrollingRef.current = true;
    setActiveCategory(catId);
    const el = document.getElementById(`cat-${catId}`);
    if (el && mainRef.current) {
      const offsetTop = el.offsetTop - 110;
      mainRef.current.scrollTo({
        top: offsetTop,
        behavior: 'smooth'
      });
      setTimeout(() => {
        isScrollingRef.current = false;
      }, 800);
    }
  };

  const handleBirthdaySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmittingBirthday(true);
    const success = await submitSheetData('Cumpleaños', {
      timestamp: new Date().toLocaleString('es-PE'),
      nombre: birthdayData.nombre,
      telefono: birthdayData.telefono,
      fechaNacimiento: birthdayData.fechaNacimiento,
      distrito: birthdayData.distrito,
      correo: birthdayData.correo || 'No indicado'
    });
    
    setIsSubmittingBirthday(false);
    if (success) {
      setBirthdaySuccess(true);
      setTimeout(() => {
        setShowBirthdayForm(false);
        setBirthdaySuccess(false);
        setBirthdayData({ nombre: '', telefono: '', fechaNacimiento: '', distrito: '', correo: '' });
      }, 3000);
    } else {
      alert("Hubo un error al enviar tus datos. Por favor, inténtalo de nuevo.");
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (reviewData.estrellasMozo === 0 || reviewData.estrellasComida === 0) {
      alert("Por favor califica ambas opciones con estrellas.");
      return;
    }

    setIsSubmittingReview(true);
    const success = await submitSheetData('Reseñas', {
      timestamp: new Date().toLocaleString('es-PE'),
      estrellasMozo: reviewData.estrellasMozo,
      estrellasComida: reviewData.estrellasComida,
      comentario: reviewData.comentario || 'Sin comentarios'
    });
    
    setIsSubmittingReview(false);
    if (success) {
      setReviewSuccess(true);
      setTimeout(() => {
        setShowReviewForm(false);
        setReviewSuccess(false);
        setReviewData({ estrellasMozo: 0, estrellasComida: 0, comentario: '' });
      }, 3000);
    } else {
      alert("Hubo un error al enviar tu reseña. Por favor, inténtalo de nuevo.");
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-[#FDFBF7] paper-texture">
        <Loader2 className="w-12 h-12 text-[#DC2626] animate-spin mb-4" />
        <p className="font-title text-[#DC2626] tracking-widest uppercase text-xl animate-pulse">Criollazos Gourmet</p>
        <p className="text-xs text-gray-500 font-sans mt-1">Cargando la mejor sazón...</p>
      </div>
    );
  }

  return (
    <div className={`max-w-md mx-auto min-h-screen relative shadow-2xl overflow-hidden flex flex-col font-sans theme-transition ${isMarineTheme ? 'theme-marine bg-[#F0F7FC]' : 'theme-criollo bg-[#FDFBF7] paper-texture'}`}>
      
      {/* ======================================================== */}
      {/* 👑 HEADER: RECREACIÓN EXACTA DEL LOGOTIPO EN CÓDIGO      */}
      {/* ======================================================== */}
      <header className="bg-[#2D1B13] border-b-4 border-[#E06A26] px-4 py-3.5 flex items-center justify-between sticky top-0 z-50 shadow-xl">
        <div className="flex items-center gap-3">
          
          {/* Círculo Naranja con el Chef SVG Animado */}
          <div className="w-12 h-12 rounded-full bg-[#E06A26] flex items-center justify-center shrink-0 border border-white/20 relative overflow-hidden shadow-inner cursor-pointer pulse-hover">
            <svg viewBox="0 0 100 100" className="w-9 h-9 text-white fill-white drop-shadow-md">
              {/* Gorro de chef */}
              <path d="M50,15 C58,15 62,22 62,27 C62,31 59,34 56,36 C64,38 67,44 64,49 C62,52 58,54 54,54 L46,54 C42,54 38,52 36,49 C33,44 36,38 44,36 C41,34 38,31 38,27 C38,22 42,15 50,15 Z" fill="#FFFFFF" />
              {/* Rostro caricatura chef */}
              <circle cx="50" cy="62" r="14" fill="#FAD1A8" />
              {/* Ojos */}
              <circle cx="45" cy="56" r="2.5" fill="#4A2F1B" />
              <circle cx="55" cy="56" r="2.5" fill="#4A2F1B" />
              {/* Cejas */}
              <path d="M41,51 Q45,49 48,52" stroke="#4A2F1B" strokeWidth="1.5" fill="none" strokeLinecap="round" />
              <path d="M59,51 Q55,49 52,52" stroke="#4A2F1B" strokeWidth="1.5" fill="none" strokeLinecap="round" />
              {/* Nariz */}
              <path d="M50,57 Q52,59 50,61" stroke="#4A2F1B" strokeWidth="1.5" fill="none" strokeLinecap="round" />
              {/* Bigotón característico de la imagen */}
              <path d="M36,60 C42,59 46,57 50,62 C54,57 58,59 64,60 C66,63 62,66 59,65 C55,65 52,61 50,64 C48,61 45,65 41,65 C38,66 34,63 36,60 Z" fill="#78350F" />
              {/* Lengua/Sonrisa */}
              <path d="M48,67 Q50,70 52,67 Z" fill="#DC2626" />
              {/* Detalle pañuelo cuello */}
              <path d="M40,75 L60,75 L50,85 Z" fill="#DC2626" />
              {/* Plato cloche y humo */}
              <path d="M18,74 L32,74 C32,68 18,68 18,74 Z" fill="#E2E8F0" />
              <rect x="16" y="74" width="18" height="2.5" rx="1" fill="#94A3B8" />
              <circle cx="25" cy="67" r="1.5" fill="#94A3B8" />
              {/* Vapor */}
              <path d="M22,64 Q25,60 22,57" stroke="#E2E8F0" strokeWidth="1.5" fill="none" strokeLinecap="round" />
              <path d="M27,64 Q24,60 27,57" stroke="#E2E8F0" strokeWidth="1.5" fill="none" strokeLinecap="round" />
            </svg>
          </div>

          {/* Texto del Logotipo */}
          <div className="flex flex-col">
            <div className="flex items-baseline gap-1.5 leading-none">
              <span className="font-title text-[35px] sm:text-[38px] font-bold text-white tracking-tight uppercase leading-none">Criollazos</span>
              <span className="font-title text-[35px] sm:text-[38px] font-bold text-[#E06A26] tracking-tight uppercase leading-none">Gourmet</span>
            </div>
            
            {/* Cápsula de Subtítulo idéntica a la imagen */}
            <div className="mt-0.5 self-start">
              <span className="bg-[#E06A26] text-white text-[9px] font-black uppercase px-2.5 py-0.5 rounded-full tracking-wider font-montserrat shadow">
                Restaurante Tradicional
              </span>
            </div>
          </div>

        </div>

        {/* Carrito de Compras en la Cabecera */}
        <div className="flex items-center gap-2">
          <motion.div
            onClick={() => cartCount > 0 && setShowSummary(true)}
            whileTap={{ scale: 0.95 }}
            className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center relative cursor-pointer hover:bg-white/20 transition-colors"
          >
            <ShoppingBag size={18} className="text-white" />
            {cartCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] bg-[#E06A26] text-white rounded-full text-[9px] font-black flex items-center justify-center px-1 shadow border border-[#2D1B13]">
                {cartCount}
              </span>
            )}
          </motion.div>
        </div>
      </header>

      {/* Marquesina Animada */}
      <div className="w-full bg-[#E06A26] py-1.5 overflow-hidden flex items-center shadow-inner">
        <div className="animate-marquee flex gap-6 text-white font-montserrat font-black text-[9px] tracking-wider uppercase whitespace-nowrap">
          {[...Array(8)].map((_, i) => (
            <span key={i} className="flex items-center gap-2">
              <span>{TEXTO_MARQUEE}</span>
            </span>
          ))}
        </div>
      </div>

      {/* Contenedor Principal con Scroll */}
      <main ref={mainRef} className="flex-1 overflow-y-auto pb-32">
        
        {/* Banner de Bienvenida (Espacio para imagen) */}
        <div className="px-5 pt-4 pb-1">
          <div className="w-full aspect-[2/1] rounded-3xl border-2 border-dashed border-[#E06A26]/40 bg-[#2D1B13]/5 flex flex-col items-center justify-center text-center p-4">
            <span className="font-montserrat font-black text-[#E06A26]/40 uppercase tracking-widest text-sm animate-pulse">Acá va imagen</span>
          </div>
        </div>

        {/* Botón de Promoción de Cumpleaños */}
        <div className="px-5 pt-3">
          <motion.button 
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.98 }}
            animate={{ 
              boxShadow: ["0px 0px 0px 0px rgba(224,106,38,0.5)", "0px 0px 16px 6px rgba(224,106,38,0)", "0px 0px 0px 0px rgba(224,106,38,0)"] 
            }}
            transition={{ repeat: Infinity, duration: 2 }}
            onClick={() => setShowBirthdayForm(true)}
            className="w-full bg-gradient-to-r from-amber-500 via-[#E06A26] to-red-600 text-white p-3 rounded-2xl flex items-center justify-center gap-2.5 font-montserrat font-black text-[10px] sm:text-[11px] uppercase tracking-wider border border-amber-400 relative overflow-hidden shadow"
          >
            <div className="absolute inset-0 shimmer opacity-25 mix-blend-overlay"></div>
            <Gift size={15} className="animate-bounce" />
            <span className="truncate">{BIRTHDAY_COPY.substring(0, 75)}...</span>
          </motion.button>
        </div>

        {/* Barra de Categorías Sticky e Inteligente */}
        <div className="sticky top-[75px] z-40 bg-transparent py-3 px-5">
          <div className="glass rounded-full p-1.5 flex gap-2 overflow-x-auto no-scrollbar shadow-md border border-white/40">
            {categories.map(cat => {
              const isMarine = MARINE_IDS.includes(cat.id.toLowerCase());
              const isActive = activeCategory === cat.id;
              
              return (
                <button
                  key={cat.id}
                  onClick={() => scrollToCategory(cat.id)}
                  className={`px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-wider whitespace-nowrap transition-all duration-300 border
                    ${isActive
                      ? isMarine
                        ? 'bg-[#0284C7] text-white border-[#0284C7] shadow-sm shadow-[#0284C7]/20'
                        : 'bg-[#DC2626] text-white border-[#DC2626] shadow-sm shadow-[#DC2626]/20'
                      : 'bg-white/80 text-dark border-gray-150 hover:bg-white hover:border-gray-300'
                    }`}
                >
                  {cat.nombre}
                </button>
              );
            })}
          </div>
        </div>

        {/* Listado de Platos por Categoría */}
        <div className="px-5 mt-4 space-y-8">
          {categories.map(cat => {
            const isMarineCategory = MARINE_IDS.includes(cat.id.toLowerCase());
            
            return (
              <section key={cat.id} id={`cat-${cat.id}`} className="scroll-mt-36">
                
                {/* Cabecera de Categoría */}
                <div className="mb-4 flex items-center gap-2.5">
                  <span className={`p-1.5 rounded-xl ${isMarineCategory ? 'bg-[#0284C7]/10 text-[#0284C7]' : 'bg-[#DC2626]/10 text-[#DC2626]'}`}>
                    <Utensils size={18} className="wave-icon" />
                  </span>
                  <h3 className="font-serif text-[24px] font-extrabold text-dark tracking-wide category-underline">
                    {cat.nombre}
                  </h3>
                </div>

                {/* Listado de Platos */}
                <div className="space-y-4">
                  {cat.items.map((dish, idx) => {
                    const isRonda = dish.nombre.toUpperCase() === "RONDA CRIOLLA";
                    
                    // Diseño Destacado Especial para Platos Estrella (como la Ronda Criolla)
                    if (isRonda) {
                      return (
                        <motion.div
                          key={idx}
                          initial={{ opacity: 0, y: 15 }}
                          whileInView={{ opacity: 1, y: 0 }}
                          viewport={{ once: true }}
                          className="bg-[#2D1B13] text-white rounded-[2.5rem] overflow-hidden border-2 border-amber-500/30 shadow-xl flex flex-col relative overflow-hidden group"
                        >
                          <div className="absolute top-4 left-4 z-10 bg-gradient-to-r from-amber-500 to-red-600 text-white font-montserrat font-black text-[9px] uppercase px-3 py-1 rounded-full flex items-center gap-1 tracking-wider shadow border border-amber-400/40">
                            <Sparkles size={10} className="animate-pulse" />
                            Recomendación Especial
                          </div>
                          
                          {/* Gran Imagen (Espacio para imagen) */}
                           <div className="w-full aspect-[1.8/1] bg-[#22130c] border-b border-dashed border-amber-500/20 flex flex-col items-center justify-center text-center p-4">
                             <span className="font-montserrat font-black text-amber-500/40 uppercase tracking-widest text-xs">Acá va imagen</span>
                           </div>

                          {/* Contenido Ronda */}
                          <div className="p-6 flex flex-col">
                            <div className="flex justify-between items-start gap-2 mb-2">
                              <h4 className="font-montserrat font-black text-[20px] text-white uppercase tracking-tight leading-none">
                                {dish.nombre}
                              </h4>
                              <span className="font-montserrat font-black text-[22px] text-amber-400">
                                {dish.precio}
                              </span>
                            </div>
                            <p className="text-gray-300 font-sans text-xs leading-relaxed mb-4">
                              {dish.descripcion}
                            </p>
                            <motion.button
                              whileTap={{ scale: 0.95 }}
                              onClick={() => addToCart(dish)}
                              className="w-full bg-[#E06A26] text-white font-montserrat font-black text-xs uppercase tracking-wider py-3.5 rounded-2xl flex items-center justify-center gap-2 hover:bg-[#c95d20] transition-colors shadow border border-amber-500/20"
                            >
                              <Plus size={16} />
                              Añadir al Pedido
                            </motion.button>
                          </div>
                        </motion.div>
                      );
                    }

                    // Tarjeta Estándar Premium (Diseño Responsive Compacto)
                    return (
                      <motion.div
                        key={idx}
                        initial={{ opacity: 0, y: 10 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="bg-white rounded-[2rem] overflow-hidden border border-gray-100/80 shadow-sm flex items-center card-hover relative p-3 gap-3"
                      >
                        {/* Miniatura del plato */}
                        <div className="w-20 h-20 rounded-[1.5rem] bg-gray-100 border border-dashed border-gray-300 flex items-center justify-center text-center p-1 shrink-0 relative">
                          <span className="text-gray-400 font-montserrat font-black text-[8px] uppercase tracking-wide leading-tight">Acá va imagen</span>
                          
                          {dish.popular && (
                            <div className="absolute top-1 left-1 bg-amber-500 text-white font-montserrat font-black text-[6px] uppercase px-1.5 py-0.5 rounded-full tracking-wider leading-none shadow">
                              Top
                            </div>
                          )}
                        </div>

                        {/* Detalle y Textos */}
                        <div className="flex-1 min-w-0 flex flex-col justify-center">
                          <h4 className="font-montserrat font-bold text-dark text-[13px] sm:text-[14px] leading-tight mb-1 truncate">
                            {dish.nombre}
                          </h4>
                          {dish.descripcion && (
                            <p className="text-[10px] text-gray-400 font-sans leading-tight mb-1.5 line-clamp-2 pr-1">
                              {dish.descripcion}
                            </p>
                          )}
                          <div className="flex items-center justify-between mt-1">
                            <span className="font-montserrat font-extrabold text-[15px] sm:text-[16px] text-primary">
                              {dish.precio}
                            </span>
                            <motion.button
                              whileTap={{ scale: 0.8 }}
                              onClick={() => addToCart(dish)}
                              className={`w-7 h-7 rounded-full flex items-center justify-center text-white shadow-sm transition-colors duration-200 shrink-0
                                ${isMarineCategory ? 'bg-[#0284C7] hover:bg-[#026fcf]' : 'bg-[#DC2626] hover:bg-[#b01e1e]'}`}
                            >
                              <Plus size={14} strokeWidth={3} />
                            </motion.button>
                          </div>
                        </div>

                      </motion.div>
                    );
                  })}
                </div>

              </section>
            );
          })}
        </div>

        {/* Sección Premium de Reseñas de Clientes */}
        <div className="px-5 mt-10 mb-8">
          <div className="bg-[#2D1B13] border border-amber-500/20 rounded-[2.5rem] p-6 text-center shadow-lg relative overflow-hidden">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-red-950/20 via-transparent to-transparent opacity-60"></div>
            
            <h3 className="font-serif italic text-white text-[20px] mb-1.5 relative z-10">¿Cómo estuvo tu experiencia?</h3>
            <p className="text-gray-400 font-sans text-xs px-3 mb-4 leading-normal relative z-10">
              Nos encanta conocer tu opinión para seguir ofreciéndote el sabor criollazo más selecto.
            </p>
            
            <motion.button 
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowReviewForm(true)}
              className="bg-gradient-to-r from-amber-500 to-[#E06A26] text-white py-3 rounded-2xl font-montserrat font-black text-xs uppercase tracking-wider shadow-md flex items-center justify-center gap-2 mx-auto w-full relative z-10 border border-amber-400/25"
            >
              <Star size={14} className="fill-white animate-spin" />
              Dejar una Reseña
            </motion.button>
          </div>
        </div>

        {/* Footer y Sello de Calidad */}
        <footer className="pt-4 pb-8 flex flex-col items-center justify-center text-center">
          <div className="flex items-center gap-2 mb-2">
            <span className="font-title text-[28px] font-bold text-dark tracking-tight uppercase">Criollazos</span>
            <span className="font-title text-[28px] font-bold text-primary tracking-tight uppercase">Gourmet</span>
          </div>
          <p className="text-[10px] text-gray-400 font-medium px-8 leading-normal mb-6">
            Punto de encuentro del sabor norteño, andino y criollo peruano.
          </p>

          <div className="bg-[#2D1B13] py-4 w-full flex flex-col items-center justify-center shadow-inner">
            <p className="text-[8px] font-black tracking-[0.25em] uppercase mb-1 text-white/40">Digital Menu Experience</p>
            <motion.a 
              href="https://tymasolutions.lat/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 font-bold text-xs tracking-tight group cursor-pointer"
              whileTap={{ scale: 0.95 }}
            >
              <span className="text-white group-hover:text-[#E06A26] transition-colors duration-200">Hecho por Tyma</span>
              <span className="text-[#E06A26] group-hover:text-white transition-colors duration-200">Solutions</span>
            </motion.a>
          </div>
        </footer>

      </main>

      {/* Floating Bar del Carrito inferior */}
      <AnimatePresence>
        {cartCount > 0 && !showSummary && (
          <motion.div
            initial={{ y: 100 }}
            animate={{ y: 0 }}
            exit={{ y: 100 }}
            className="fixed bottom-0 w-full max-w-md p-5 z-40"
          >
            <div className="glass rounded-[2rem] p-4 flex items-center justify-between border border-white/50 shadow-2xl">
              <div className="flex items-center gap-3">
                <div className={`w-11 h-11 rounded-2xl flex items-center justify-center relative overflow-hidden shadow-inner text-white
                  ${isMarineTheme ? 'bg-[#0284C7]' : 'bg-[#DC2626]'}`}>
                  <div className="shimmer absolute inset-0 opacity-20"></div>
                  <ShoppingBag size={18} />
                </div>
                <div>
                  <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest leading-none mb-0.5">Tu Pedido</p>
                  <p className="font-montserrat font-extrabold text-dark text-base">{cartCount} platos</p>
                </div>
              </div>
              <button
                onClick={() => setShowSummary(true)}
                className={`text-white px-5 py-3 rounded-2xl flex items-center gap-1.5 font-montserrat font-black text-xs uppercase tracking-wider shadow-md transition-colors
                  ${isMarineTheme ? 'bg-[#0284C7] shadow-[#0284C7]/20' : 'bg-[#DC2626] shadow-[#DC2626]/20'}`}
              >
                Ver Pedido
                <ChevronRight size={14} strokeWidth={3} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* MODALES */}

      {/* 1. Modal Detallado de Carrito (Resumen) */}
      <AnimatePresence>
        {showSummary && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-sm flex items-end justify-center p-4 lg:p-0"
          >
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              className="bg-white w-full max-w-md rounded-t-[2.5rem] p-6 max-h-[80vh] overflow-y-auto shadow-2xl flex flex-col"
            >
              <div className="flex justify-between items-center mb-5 shrink-0">
                <h2 className="font-serif text-2xl font-extrabold text-dark">Mi Pedido</h2>
                <button
                  onClick={() => setShowSummary(false)}
                  className="w-9 h-9 bg-gray-50 rounded-full flex items-center justify-center hover:bg-gray-100 transition-colors"
                >
                  <X size={16} className="text-gray-400" />
                </button>
              </div>

              {/* Items */}
              <div className="space-y-3 overflow-y-auto flex-1 pr-1">
                {cart.map(item => {
                  const isItemMarine = categories.some(cat => 
                    MARINE_IDS.includes(cat.id) && cat.items.some(dish => dish.nombre === item.nombre)
                  );
                  
                  return (
                    <div
                      key={`${item.nombre}-${item.precio}`}
                      className="flex items-center gap-3 bg-gray-50/70 p-3.5 rounded-2xl border border-gray-100"
                    >
                      <div className="flex-1 min-w-0">
                        <h4 className="font-montserrat font-bold text-dark text-[13px] truncate">{item.nombre}</h4>
                        <p className="text-[12px] text-primary font-bold">{item.precio}</p>
                      </div>
                      
                      <div className="flex items-center gap-2.5 bg-white px-2.5 py-1 rounded-xl border border-gray-100 shrink-0">
                        <button onClick={() => updateQuantity(item.nombre, item.precio, -1)} className="text-gray-400 hover:text-red-500">
                          <Minus size={14} />
                        </button>
                        <span className="font-montserrat font-extrabold text-xs w-4 text-center">{item.cantidad}</span>
                        <button onClick={() => updateQuantity(item.nombre, item.precio, 1)} className="text-[#E06A26] hover:text-[#c95d20]">
                          <Plus size={14} />
                        </button>
                      </div>

                      <button
                        onClick={() => updateQuantity(item.nombre, item.precio, -item.cantidad)}
                        className="text-red-300 hover:text-red-500 transition-colors shrink-0"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  );
                })}
              </div>

              {/* Total y Enviar a WhatsApp */}
              <div className="border-t border-dashed border-gray-200 pt-5 mt-5 shrink-0 space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="text-base font-bold text-dark">Total a pagar</h3>
                  <h3 className="text-xl font-montserrat font-black text-primary">S/.{calculateTotal().toFixed(2)}</h3>
                </div>

                <button
                  onClick={sendToWhatsApp}
                  className="w-full bg-[#25D366] text-white py-4 rounded-2xl flex items-center justify-center gap-2 shadow-lg shadow-green-100 hover:scale-[1.01] transition-transform font-montserrat font-black text-xs uppercase tracking-wider"
                >
                  Enviar Pedido a WhatsApp
                  <ChevronRight size={16} strokeWidth={3} />
                </button>
              </div>

            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 2. Modal de Foto Ampliada */}
      <AnimatePresence>
        {selectedImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-md flex items-center justify-center p-4"
            onClick={() => setSelectedImage(null)}
          >
            <button
              className="absolute top-6 right-6 w-12 h-12 bg-white/10 rounded-full flex items-center justify-center text-white hover:bg-white/20 transition-colors"
              onClick={(e) => {
                e.stopPropagation();
                setSelectedImage(null);
              }}
            >
              <X size={24} />
            </button>
            <motion.img
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              src={selectedImage}
              alt="Plato ampliado"
              className="max-w-full max-h-[80vh] object-contain rounded-3xl shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* 3. Modal Formulario de Cumpleaños */}
      <AnimatePresence>
        {showBirthdayForm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[70] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              className="bg-white w-full max-w-sm rounded-[2.5rem] p-6 shadow-2xl relative max-h-[90vh] overflow-y-auto border border-amber-500/10"
            >
              <button
                onClick={() => setShowBirthdayForm(false)}
                className="absolute top-5 right-5 w-8 h-8 bg-gray-50 rounded-full flex items-center justify-center"
              >
                <X size={14} className="text-gray-400" />
              </button>

              <div className="flex flex-col items-center text-center mb-5 mt-2">
                <div className="w-12 h-12 bg-amber-50 rounded-2xl flex items-center justify-center mb-3 text-amber-500 shadow-sm border border-amber-100">
                  <Gift size={22} className="animate-bounce" />
                </div>
                <h2 className="font-serif text-[22px] font-extrabold text-dark leading-none mb-1.5">¡Tu Cumpleaños Criollazo!</h2>
                <p className="text-[11px] text-gray-400 font-sans leading-normal px-2">
                  Regístrate y disfruta de una chicha de jora tradicional o una refrescante leche de tigre de cortesía en tu día especial. 🎁
                </p>
              </div>

              {birthdaySuccess ? (
                <div className="bg-green-50 text-green-600 p-4 rounded-2xl text-center text-xs font-black uppercase tracking-wider border border-green-100 font-montserrat">
                  🎉 ¡Tus datos se registraron correctamente!
                </div>
              ) : (
                <form onSubmit={handleBirthdaySubmit} className="space-y-3">
                  <div>
                    <label className="text-[9px] font-black text-gray-400 uppercase tracking-wider ml-1">Nombre Completo</label>
                    <input required type="text" value={birthdayData.nombre} onChange={e => setBirthdayData({...birthdayData, nombre: e.target.value})} className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-[#E06A26]/50 transition-colors" placeholder="Ej. Juan Pérez" />
                  </div>
                  <div>
                    <label className="text-[9px] font-black text-gray-400 uppercase tracking-wider ml-1">Teléfono WhatsApp</label>
                    <input required type="tel" minLength={9} maxLength={11} pattern="[0-9]*" value={birthdayData.telefono} onChange={e => {
                      const val = e.target.value.replace(/\D/g, '');
                      setBirthdayData({...birthdayData, telefono: val});
                    }} className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-[#E06A26]/50 transition-colors" placeholder="Ej. 987654321" />
                  </div>
                  <div>
                    <label className="text-[9px] font-black text-gray-400 uppercase tracking-wider ml-1">Fecha de Nacimiento</label>
                    <input required type="date" value={birthdayData.fechaNacimiento} onChange={e => setBirthdayData({...birthdayData, fechaNacimiento: e.target.value})} className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-[#E06A26]/50 transition-colors text-gray-700" />
                  </div>
                  <div>
                    <label className="text-[9px] font-black text-gray-400 uppercase tracking-wider ml-1">Distrito</label>
                    <input required type="text" value={birthdayData.distrito} onChange={e => setBirthdayData({...birthdayData, distrito: e.target.value})} className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-[#E06A26]/50 transition-colors" placeholder="Ej. Miraflores" />
                  </div>
                  <div>
                    <label className="text-[9px] font-black text-gray-400 uppercase tracking-wider ml-1">Correo Electrónico (Opcional)</label>
                    <input type="email" value={birthdayData.correo} onChange={e => setBirthdayData({...birthdayData, correo: e.target.value})} className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-[#E06A26]/50 transition-colors" placeholder="correo@ejemplo.com" />
                  </div>
                  
                  <button disabled={isSubmittingBirthday} type="submit" className="w-full bg-[#E06A26] text-white py-3.5 rounded-xl font-montserrat font-black text-[11px] uppercase tracking-wider shadow-md shadow-[#E06A26]/20 mt-3 disabled:opacity-70 flex justify-center items-center">
                    {isSubmittingBirthday ? <Loader2 size={16} className="animate-spin" /> : "Guardar mis datos"}
                  </button>
                </form>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 4. Modal Calificación / Reseñas */}
      <AnimatePresence>
        {showReviewForm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[70] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              className="bg-white w-full max-w-sm rounded-[2.5rem] p-6 shadow-2xl relative max-h-[90vh] overflow-y-auto border border-amber-500/10"
            >
              <button
                onClick={() => setShowReviewForm(false)}
                className="absolute top-5 right-5 w-8 h-8 bg-gray-50 rounded-full flex items-center justify-center"
              >
                <X size={14} className="text-gray-400" />
              </button>

              <div className="flex flex-col items-center text-center mb-5 mt-2">
                <div className="w-12 h-12 bg-amber-50 rounded-2xl flex items-center justify-center mb-3 text-[#E06A26] border border-amber-100 shadow-sm">
                  <Star size={22} className="fill-amber-500 text-amber-500" />
                </div>
                <h2 className="font-serif text-[22px] font-extrabold text-dark leading-none mb-1.5">¡Califícanos!</h2>
                <p className="text-[11px] text-gray-400 font-sans leading-normal">
                  Tu opinión nos guía a la excelencia tradicional criolla.
                </p>
              </div>

              {reviewSuccess ? (
                <div className="bg-green-50 text-green-600 p-4 rounded-2xl text-center text-xs font-black uppercase tracking-wider border border-green-100 font-montserrat">
                  🙏 ¡Muchas gracias por tu reseña!
                </div>
              ) : (
                <form onSubmit={handleReviewSubmit} className="space-y-4">
                  
                  <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100 flex flex-col items-center shadow-inner">
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-wider mb-2">Atención del Mozo</p>
                    <div className="flex gap-1.5">
                      {[1,2,3,4,5].map(star => (
                        <button 
                          key={star} type="button" 
                          onClick={() => setReviewData({...reviewData, estrellasMozo: star})}
                          className="transition-transform hover:scale-110"
                        >
                          <Star size={24} className={reviewData.estrellasMozo >= star ? "text-amber-500 fill-amber-500" : "text-gray-300"} />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100 flex flex-col items-center shadow-inner">
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-wider mb-2">Sabor y Calidad de Comida</p>
                    <div className="flex gap-1.5">
                      {[1,2,3,4,5].map(star => (
                        <button 
                          key={star} type="button" 
                          onClick={() => setReviewData({...reviewData, estrellasComida: star})}
                          className="transition-transform hover:scale-110"
                        >
                          <Star size={24} className={reviewData.estrellasComida >= star ? "text-amber-500 fill-amber-500" : "text-gray-300"} />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="text-[9px] font-black text-gray-400 uppercase tracking-wider ml-1">Comentario (Opcional)</label>
                    <textarea 
                      rows={3} 
                      value={reviewData.comentario} 
                      onChange={e => setReviewData({...reviewData, comentario: e.target.value})} 
                      className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-xs focus:outline-none focus:border-[#E06A26]/50 transition-colors resize-none mt-1" 
                      placeholder="Cuéntanos que tal estuvieron tus caldos, ceviches o carnes..." 
                    />
                  </div>
                  
                  <button disabled={isSubmittingReview} type="submit" className="w-full bg-[#E06A26] text-white py-3.5 rounded-xl font-montserrat font-black text-[11px] uppercase tracking-wider shadow-md shadow-[#E06A26]/20 mt-2 disabled:opacity-70 flex justify-center items-center">
                    {isSubmittingReview ? <Loader2 size={16} className="animate-spin" /> : "Enviar Reseña"}
                  </button>
                </form>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
