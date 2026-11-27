import React, { useState, useEffect, useRef } from 'react';
import { enadeQuestionsData } from './data/enadeData';
import { enade2025QuestionsData } from './data/enade2025Data';
import {
  BLOG_ARTICLES,
  OFICINAS,
  PILULAS,
  EVENTOS,
  TEAM_MEMBERS,
  FAQ_EXTENSAO,
  JORNADA_CAROUSEL_SLIDES,
  BlogArticle,
  Pilula,
} from './data/portalData';
import { PortalEvaluationForm } from './components/PortalEvaluationForm';
import { SmartDeadlinePlannerApp } from './components/SmartDeadlinePlannerApp';

interface EnadeAnswer {
  chosen: string;
  isCorrect: boolean;
}

interface CommentItem {
  id: string;
  author: string;
  role: 'professor' | 'aluno' | 'voce';
  date: string;
  text: string;
}

export default function App() {
  // Navigation & View state
  const [currentPage, setCurrentPage] = useState<'inicio' | 'jornada' | 'oficinas' | 'blog' | 'pilulas' | 'eventos'>('inicio');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Jornada State
  const [jornadaStep, setJornadaStep] = useState<1 | 2 | 3 | 'enade' | 4 | 'equipe'>(1);
  const [estudosSubpage, setEstudosSubpage] = useState<'main' | 'cenarios' | 'planejador'>('main');
  const [carreiraSubpage, setCarreiraSubpage] = useState<'main' | 'depoimentos' | 'remuneracao' | 'formacao' | 'desenvolvimento'>('main');
  const [activeWeekCenarios, setActiveWeekCenarios] = useState<number | null>(null);
  const [jornadaSlideIndex, setJornadaSlideIndex] = useState<number>(0);
  const [isJornadaCarouselPaused, setIsJornadaCarouselPaused] = useState<boolean>(false);

  // Auto-play Jornada Carousel
  useEffect(() => {
    if (currentPage !== 'jornada' || isJornadaCarouselPaused) return;
    const interval = setInterval(() => {
      setJornadaSlideIndex((prev) => (prev + 1) % JORNADA_CAROUSEL_SLIDES.length);
    }, 5500);
    return () => clearInterval(interval);
  }, [currentPage, isJornadaCarouselPaused]);

  // Blog State
  const [activeBlogId, setActiveBlogId] = useState<number>(9);
  const [blogComments, setBlogComments] = useState<Record<number, CommentItem[]>>({
    9: [
      { id: 'c1', author: 'Prof. Carlos Silva', role: 'professor', date: 'Hoje às 10h15', text: 'Excelente síntese sobre Comercial I, II e III! A retenção e a carteira de parceiros são os ativos mais valiosos para qualquer gestor comercial.' },
      { id: 'c2', author: 'Mariana Duarte (Aluna)', role: 'aluno', date: 'Hoje às 11h30', text: 'Professor Gabriel, na empresa onde atuo nós tínhamos foco quase exclusivo em Comercial I e o CAC era altíssimo. Estruturar o Comercial II fez toda a diferença no faturamento!' }
    ],
    8: [
      { id: 'c3', author: 'Prof. Ednilson de Oliveira', role: 'professor', date: 'Ontem às 16h40', text: 'Empreender exige visão holística e muita resiliência. O checklist apresentado é uma bússola segura para quem está iniciando.' }
    ],
    7: [
      { id: 'c4', author: 'Tutor Lucas Santos', role: 'professor', date: '2 dias atrás', text: 'A pergunta que fica é essencial: o que não pode ser automatizado nas vendas? A empatia e a leitura do contexto humano são insubstituíveis.' }
    ],
    6: [
      { id: 'c5', author: 'Profª Paula Ramos', role: 'professor', date: '3 dias atrás', text: 'O vendedor consultivo e digital é aquele que usa inteligência artificial para liberar tempo e focar 100% na relação com o cliente.' }
    ],
    5: [
      { id: 'c6', author: 'Prof. Carlos Silva', role: 'professor', date: 'Ontem às 14h30', text: 'Excelente ponto levantado pelo Prof. Ednilson! Raramente pensamos na pegada hídrica e energética das tecnologias que usamos no cotidiano.' }
    ]
  });
  const [newCommentText, setNewCommentText] = useState('');

  // Pilulas State
  const [pilulaFilter, setPilulaFilter] = useState<'todas' | 'video' | 'audio' | 'pdf'>('todas');

  // Modals
  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [sobreModalOpen, setSobreModalOpen] = useState(false);
  const [avaliacaoModalOpen, setAvaliacaoModalOpen] = useState(false);

  // Close evaluation modal with Escape
  useEffect(() => {
    if (!avaliacaoModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setAvaliacaoModalOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [avaliacaoModalOpen]);

  // Player Modal
  const [playerModal, setPlayerModal] = useState<{
    open: boolean;
    title: string;
    videoUrl?: string;
    driveUrl?: string;
  }>({ open: false, title: '' });

  // Ebook Modal
  const [ebookModalOpen, setEbookModalOpen] = useState(false);
  const [ebookPage, setEbookPage] = useState<number>(1);
  const [ebookZoomIndex, setEbookZoomIndex] = useState<number>(1); // 0: 75%, 1: 100%, 2: 125%, 3: 150%
  const [ebookSidebarOpen, setEbookSidebarOpen] = useState<boolean>(true);
  const ebookZoomLevels = ['max-w-2xl', 'max-w-3xl', 'max-w-4xl', 'max-w-5xl'];
  const ebookZoomLabels = ['75%', '100%', '125%', '150%'];

  // Toast
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const showToast = (msg: string) => {
    if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current);
    setToastMessage(msg);
    toastTimeoutRef.current = setTimeout(() => {
      setToastMessage(null);
    }, 3800);
  };

  // ENADE Quiz State (2022)
  const [enadeCategory, setEnadeCategory] = useState<string>('todas');
  const [enadeCurrentIndex, setEnadeCurrentIndex] = useState<number>(0);
  const [enadeAnswers, setEnadeAnswers] = useState<Record<number, EnadeAnswer>>({});

  // ENADE Quiz State (2025)
  const [enade2025Category, setEnade2025Category] = useState<string>('todas');
  const [enade2025CurrentIndex, setEnade2025CurrentIndex] = useState<number>(0);
  const [enade2025Answers, setEnade2025Answers] = useState<Record<number, EnadeAnswer>>({});

  // Helper to extract clean YouTube embed URL
  const getYouTubeEmbedUrl = (input?: string) => {
    if (!input) return '';
    if (!input.includes('/') && !input.includes('.')) {
      return `https://www.youtube-nocookie.com/embed/${input}?autoplay=1`;
    }
    let videoId = '';
    if (input.includes('youtube.com/live/')) {
      videoId = input.split('live/')[1]?.split('?')[0]?.split('&')[0];
    } else if (input.includes('youtube.com/watch?v=')) {
      videoId = input.split('v=')[1]?.split('&')[0];
    } else if (input.includes('youtu.be/')) {
      videoId = input.split('youtu.be/')[1]?.split('?')[0];
    } else if (input.includes('youtube.com/embed/')) {
      videoId = input.split('embed/')[1]?.split('?')[0];
    }
    return videoId ? `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1` : input;
  };

  const playMedia = (title: string, videoUrl?: string, driveUrl?: string) => {
    setPlayerModal({
      open: true,
      title,
      videoUrl: videoUrl ? getYouTubeEmbedUrl(videoUrl) : undefined,
      driveUrl: driveUrl ? driveUrl.replace('/view', '/preview').split('?')[0] : undefined,
    });
  };

  const switchPage = (page: 'inicio' | 'jornada' | 'oficinas' | 'blog' | 'pilulas' | 'eventos') => {
    setCurrentPage(page);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Switch to specific section with pre-selected step
  const navigateJornadaTo = (step: 1 | 2 | 3 | 'enade' | 4 | 'equipe', weekId?: number) => {
    setCurrentPage('jornada');
    setJornadaStep(step);
    setCarreiraSubpage('main');
    if (weekId) {
      setTimeout(() => setActiveWeekCenarios(weekId), 150);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Post comment in Blog
  const handlePostComment = () => {
    if (!newCommentText.trim()) return;
    const newComment: CommentItem = {
      id: Date.now().toString(),
      author: 'Você (Aluno Gestão Comercial)',
      role: 'voce',
      date: 'Agora mesmo',
      text: newCommentText.trim()
    };
    setBlogComments(prev => ({
      ...prev,
      [activeBlogId]: [...(prev[activeBlogId] || []), newComment]
    }));
    setNewCommentText('');
    showToast('Seu comentário foi adicionado ao debate com sucesso!');
  };

  // ENADE calculations
  const filteredEnadeQuestions = enadeQuestionsData.filter(q => {
    if (enadeCategory === 'todas') return true;
    if (enadeCategory === 'Formação Geral') return q.category === 'Formação Geral';
    if (enadeCategory === 'Gestão Comercial') return q.category.includes('Gestão Comercial');
    return q.area === enadeCategory;
  });

  const totalAnswered = Object.keys(enadeAnswers).length;
  const correctCount = Object.values(enadeAnswers).filter(a => a.isCorrect).length;
  const wrongCount = totalAnswered - correctCount;

  const currentEnadeQuestion = filteredEnadeQuestions[enadeCurrentIndex] || filteredEnadeQuestions[0];

  const handleEnadeAnswer = (qId: number, letter: string) => {
    const q = enadeQuestionsData.find(item => item.id === qId);
    if (!q) return;
    const isCorrect = letter === q.answer;
    setEnadeAnswers(prev => ({
      ...prev,
      [qId]: { chosen: letter, isCorrect }
    }));
    if (isCorrect) {
      showToast(`✓ Resposta Correta! Alternativa ${letter} (Gabarito Oficial)`);
    } else {
      showToast(`✕ Alternativa ${letter} incorreta. Gabarito oficial: ${q.answer}`);
    }
  };

  // ENADE 2025 calculations
  const filteredEnade2025Questions = enade2025QuestionsData.filter(q => {
    if (enade2025Category === 'todas') return true;
    if (enade2025Category === 'Formação Geral') return q.category === 'Formação Geral';
    if (enade2025Category === 'Gestão Comercial') return q.category.includes('Gestão Comercial');
    return q.area === enade2025Category;
  });

  const total2025Answered = Object.keys(enade2025Answers).length;
  const correct2025Count = Object.values(enade2025Answers).filter(a => a.isCorrect).length;
  const wrong2025Count = total2025Answered - correct2025Count;

  const currentEnade2025Question = filteredEnade2025Questions[enade2025CurrentIndex] || filteredEnade2025Questions[0];

  const handleEnade2025Answer = (qId: number, letter: string) => {
    const q = enade2025QuestionsData.find(item => item.id === qId);
    if (!q) return;
    const isCorrect = letter === q.answer;
    setEnade2025Answers(prev => ({
      ...prev,
      [qId]: { chosen: letter, isCorrect }
    }));
    if (isCorrect) {
      showToast(`✓ Resposta Correta! Alternativa ${letter} (Gabarito Oficial ENADE 2025)`);
    } else {
      showToast(`✕ Alternativa ${letter} incorreta. Gabarito oficial ENADE 2025: ${q.answer}`);
    }
  };

  // Keyboard navigation for ebook
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!ebookModalOpen) return;
      if (e.key === 'ArrowRight' || e.key === 'PageDown') {
        setEbookPage(p => Math.min(6, p + 1));
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        setEbookPage(p => Math.max(1, p - 1));
      } else if (e.key === 'Escape') {
        setEbookModalOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [ebookModalOpen]);

  // Search items database
  const searchItems = [
    { title: 'Três Tipos de Estratégias Comerciais', page: 'blog', action: () => { setCurrentPage('blog'); setActiveBlogId(9); }, desc: 'Artigo por Prof. Gabriel Servente (Comercial I, II e III)' },
    { title: 'Simulado & Quiz ENADE 2022', page: 'jornada', action: () => { setCurrentPage('jornada'); setJornadaStep('enade'); }, desc: '35 questões oficiais comentadas da prova de Gestão Comercial' },
    { title: 'E-book: Do Currículo à Contratação', page: 'jornada', action: () => { setCurrentPage('jornada'); setJornadaStep(4); setEbookModalOpen(true); }, desc: 'Guia Prático de Carreira com a especialista Isabela Dias Neves' },
    { title: 'Palestra VI Emagecon (Gravada)', page: 'jornada', action: () => { setCurrentPage('jornada'); setJornadaStep(4); playMedia('Palestra: Do Currículo à Contratação — VI Emagecon', 'HUjyK6Djbqw'); }, desc: 'Palestra Magna oficial transmitida em 29/10' },
    { title: 'Cenários Econômicos - Roteiro de 4 Semanas', page: 'jornada', action: () => { setCurrentPage('jornada'); setJornadaStep(2); setActiveWeekCenarios(1); }, desc: 'Planejamento semanal de estudos com Profª Daniela Carla Monteiro' },
    { title: 'Extensão Universitária (FAQ & Vídeo)', page: 'jornada', action: () => { setCurrentPage('jornada'); setJornadaStep(3); }, desc: 'Tudo sobre as horas complementares e diretrizes MEC' },
    { title: 'Equipe Organizadora & Coordenação', page: 'jornada', action: () => { setCurrentPage('jornada'); setJornadaStep('equipe'); }, desc: 'Profa. Ligia Fiedler, Profa. Paula Ramos, Prof. Gabriel e Prof. Ednilson' },
    { title: 'Minha Biblioteca MB', page: 'oficinas', action: () => { setCurrentPage('oficinas'); playMedia('Como utilizar a Minha Biblioteca MB', '8Wc9Y4l0izI'); }, desc: 'Oficina prática com mais de 15.000 títulos disponíveis' },
    { title: 'Marketing Verde vs Greenwashing', page: 'oficinas', action: () => { setCurrentPage('oficinas'); playMedia('Diferenciando Marketing Verde de Greenwashing', 'cvyKc1E1ZR4'); }, desc: 'Oficina com a Profª Cláudia Batistela' },
    { title: 'MEI na Prática: Empreendedorismo', page: 'oficinas', action: () => { setCurrentPage('oficinas'); playMedia('MEI na Prática: O Caminho para o Empreendedorismo', 'https://www.youtube.com/embed/uSMenSIl_X8'); }, desc: 'Oficina com Profª Flávia Segate e Profª Ana Paula' },
    { title: 'Curva ABC na Prática Comercial', page: 'pilulas', action: () => { setCurrentPage('pilulas'); setPilulaFilter('video'); playMedia('Curva ABC na Prática Comercial', '9ak5v3x2clg'); }, desc: 'Vídeo objetivo para categorizar estoques e capital de giro' },
    { title: 'IA x Consumo de Água', page: 'blog', action: () => { setCurrentPage('blog'); setActiveBlogId(5); }, desc: 'Artigo reflexivo pelo Professor Me. Ednilson de Oliveira' },
    { title: 'Mural Padlet: Debate sobre IA', page: 'blog', action: () => { setCurrentPage('blog'); setActiveBlogId(4); }, desc: 'Espaço colaborativo para opinar sobre Inteligência Artificial' },
  ];

  const filteredSearchResults = searchQuery.trim().length > 1
    ? searchItems.filter(item => item.title.toLowerCase().includes(searchQuery.toLowerCase()) || item.desc.toLowerCase().includes(searchQuery.toLowerCase()))
    : [];

  const currentBlog = BLOG_ARTICLES[activeBlogId] || BLOG_ARTICLES[9];

  return (
    <div className="min-h-screen flex flex-col antialiased text-slate-800 bg-slate-50 font-sans">
      
      {/* HEADER PRINCIPAL */}
      <header className="sticky top-0 z-40 bg-navy-900 text-white shadow-lg border-b border-navy-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          
          <button 
            onClick={() => switchPage('inicio')} 
            className="flex items-center gap-3 text-left group focus:outline-none"
          >
            <div className="w-10 h-10 rounded-xl bg-brand-orange text-white flex items-center justify-center text-lg font-black font-heading shadow-md group-hover:scale-105 transition-transform">
              <i className="fa-solid fa-graduation-cap"></i>
            </div>
            <div>
              <div className="font-extrabold text-sm sm:text-base tracking-wider text-white font-heading">
                GESTÃO EM FOCO
              </div>
              <div className="text-[9px] text-sky-400 tracking-wide font-semibold uppercase">
                Portal Integrado de Gestão Comercial
              </div>
            </div>
          </button>

          {/* Nav Desktop */}
          <nav className="hidden lg:flex items-center space-x-1 xl:space-x-2 text-sm font-medium">
            <button
              onClick={() => switchPage('inicio')}
              className={`px-3 py-2 rounded-lg transition-colors flex items-center gap-1.5 ${
                currentPage === 'inicio' ? 'text-white bg-slate-800/80 font-bold' : 'text-slate-200 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <i className="fa-solid fa-house text-sky-400 text-xs"></i>
              <span>Início</span>
            </button>
            
            <button
              onClick={() => switchPage('jornada')}
              className={`px-3 py-2 rounded-lg transition-colors flex items-center gap-1.5 ${
                currentPage === 'jornada' ? 'text-white bg-slate-800/80 font-bold' : 'text-slate-200 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <i className="fa-solid fa-map-location-dot text-sky-400 text-xs"></i>
              <span>Jornada Acadêmica</span>
            </button>

            <button
              onClick={() => switchPage('oficinas')}
              className={`px-3 py-2 rounded-lg transition-colors flex items-center gap-1.5 ${
                currentPage === 'oficinas' ? 'text-white bg-slate-800/80 font-bold' : 'text-slate-200 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <i className="fa-solid fa-laptop-code text-sky-400 text-xs"></i>
              <span>Oficinas</span>
            </button>

            <button
              onClick={() => switchPage('blog')}
              className={`px-3 py-2 rounded-lg transition-colors flex items-center gap-1.5 ${
                currentPage === 'blog' ? 'text-white bg-slate-800/80 font-bold' : 'text-slate-200 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <i className="fa-solid fa-comments text-sky-400 text-xs"></i>
              <span>Blog Gestão em Foco</span>
            </button>

            <button
              onClick={() => switchPage('pilulas')}
              className={`px-3 py-2 rounded-lg transition-colors flex items-center gap-1.5 ${
                currentPage === 'pilulas' ? 'text-white bg-slate-800/80 font-bold' : 'text-slate-200 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <i className="fa-solid fa-bolt text-sky-400 text-xs"></i>
              <span>Pílulas de Aprendizagem</span>
            </button>

            <button
              onClick={() => switchPage('eventos')}
              className={`px-3 py-2 rounded-lg transition-colors flex items-center gap-1.5 ${
                currentPage === 'eventos' ? 'text-white bg-slate-800/80 font-bold' : 'text-slate-200 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <i className="fa-solid fa-calendar-days text-sky-400 text-xs"></i>
              <span>Eventos</span>
            </button>

            <button
              onClick={() => setSobreModalOpen(true)}
              className="px-3 py-2 rounded-lg text-slate-200 hover:text-white hover:bg-slate-800/60 transition-colors flex items-center gap-1.5 text-sm font-medium"
            >
              <i className="fa-solid fa-circle-info text-sky-400 text-xs"></i>
              <span>Sobre o Portal</span>
            </button>
          </nav>

          {/* Botões Utilitários (Busca & Mobile) */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSearchModalOpen(true)}
              className="w-10 h-10 rounded-xl bg-slate-800 hover:bg-brand-blue text-white flex items-center justify-center transition-colors shadow-inner"
              title="Buscar no portal"
            >
              <i className="fa-solid fa-magnifying-glass text-sm"></i>
            </button>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden text-white text-2xl p-2 rounded-lg hover:bg-slate-800"
              aria-label="Abrir Menu"
            >
              <i className={`fa-solid ${mobileMenuOpen ? 'fa-xmark' : 'fa-bars'}`}></i>
            </button>
          </div>
        </div>

        {/* Menu Mobile */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-navy-950 border-t border-slate-800 px-4 pt-3 pb-6 space-y-2 animate-fadeIn">
            <button
              onClick={() => switchPage('inicio')}
              className={`block w-full text-left px-3 py-2 rounded-md font-medium ${currentPage === 'inicio' ? 'bg-brand-blue text-white font-bold' : 'text-slate-200 hover:bg-slate-800'}`}
            >
              <i className="fa-solid fa-house mr-2 text-sky-400"></i> Início
            </button>
            <button
              onClick={() => switchPage('jornada')}
              className={`block w-full text-left px-3 py-2 rounded-md font-medium ${currentPage === 'jornada' ? 'bg-brand-blue text-white font-bold' : 'text-slate-200 hover:bg-slate-800'}`}
            >
              <i className="fa-solid fa-map-location-dot mr-2 text-sky-400"></i> Jornada Acadêmica
            </button>
            <button
              onClick={() => switchPage('oficinas')}
              className={`block w-full text-left px-3 py-2 rounded-md font-medium ${currentPage === 'oficinas' ? 'bg-brand-blue text-white font-bold' : 'text-slate-200 hover:bg-slate-800'}`}
            >
              <i className="fa-solid fa-laptop-code mr-2 text-sky-400"></i> Oficinas
            </button>
            <button
              onClick={() => switchPage('blog')}
              className={`block w-full text-left px-3 py-2 rounded-md font-medium ${currentPage === 'blog' ? 'bg-brand-blue text-white font-bold' : 'text-slate-200 hover:bg-slate-800'}`}
            >
              <i className="fa-solid fa-comments mr-2 text-sky-400"></i> Blog Gestão em Foco
            </button>
            <button
              onClick={() => switchPage('pilulas')}
              className={`block w-full text-left px-3 py-2 rounded-md font-medium ${currentPage === 'pilulas' ? 'bg-brand-blue text-white font-bold' : 'text-slate-200 hover:bg-slate-800'}`}
            >
              <i className="fa-solid fa-bolt mr-2 text-sky-400"></i> Pílulas de Aprendizagem
            </button>
            <button
              onClick={() => switchPage('eventos')}
              className={`block w-full text-left px-3 py-2 rounded-md font-medium ${currentPage === 'eventos' ? 'bg-brand-blue text-white font-bold' : 'text-slate-200 hover:bg-slate-800'}`}
            >
              <i className="fa-solid fa-calendar-days mr-2 text-sky-400"></i> Eventos e Calendário
            </button>
            <button
              onClick={() => { setSobreModalOpen(true); setMobileMenuOpen(false); }}
              className="block w-full text-left px-3 py-2 rounded-md text-slate-300 hover:bg-slate-800"
            >
              <i className="fa-solid fa-circle-info mr-2 text-sky-400"></i> Sobre o Portal
            </button>
          </div>
        )}
      </header>

      {/* ========================================================= */}
      {/* PÁGINA: INÍCIO */}
      {/* ========================================================= */}
      {currentPage === 'inicio' && (
        <main className="animate-fadeIn">
          {/* Hero Section */}
          <section className="hero-bg text-white py-20 lg:py-28 border-b-4 border-brand-orange shadow-inner">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
              <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-tight uppercase font-heading max-w-4xl mx-auto mt-2 drop-shadow-md">
                GESTÃO EM FOCO
              </h1>
              <h2 className="text-xl sm:text-2xl font-bold text-sky-400 mt-2 font-heading drop-shadow">
                Portal Integrado de Gestão Comercial
              </h2>
              <p className="text-slate-200 text-base sm:text-lg max-w-xl mx-auto mt-4 leading-relaxed font-medium drop-shadow">
                Conteúdos, ferramentas e orientações para sua jornada acadêmica em um só lugar
              </p>
            </div>
          </section>

          {/* Recursos Cards */}
          <section className="py-12 bg-white border-b border-slate-200">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="text-center max-w-2xl mx-auto mb-10">
                <span className="text-xs font-extrabold uppercase tracking-widest text-brand-orange font-heading">CONHEÇA OS RECURSOS</span>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-navy-900 mt-1 font-heading">O que você precisa hoje?</h2>
                <p className="text-slate-600 text-sm mt-2">Clique em uma das áreas abaixo para abrir a página dedicada:</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
                
                {/* Card 1: Jornada */}
                <div 
                  onClick={() => switchPage('jornada')}
                  className="bg-slate-50 hover:bg-blue-50/50 p-6 rounded-2xl border-2 border-slate-200/80 hover:border-brand-blue card-hover cursor-pointer flex flex-col justify-between group"
                >
                  <div>
                    <div className="w-14 h-14 rounded-xl bg-brand-blue text-white flex items-center justify-center text-2xl mb-4 group-hover:scale-110 transition-transform shadow-md">
                      <i className="fa-solid fa-map-location-dot"></i>
                    </div>
                    <h3 className="font-extrabold text-navy-900 text-lg mb-2 group-hover:text-brand-blue transition-colors font-heading">Jornada Acadêmica</h3>
                    <p className="text-slate-600 text-xs leading-relaxed mb-4">
                      Guia prático e orientação continuada para auxiliar o aluno nas etapas do curso.
                    </p>
                  </div>
                  <span className="inline-flex items-center text-brand-blue text-xs font-bold gap-2 font-heading">
                    ACESSAR PÁGINA <i className="fa-solid fa-arrow-right group-hover:translate-x-1 transition-transform"></i>
                  </span>
                </div>

                {/* Card 2: Oficinas */}
                <div 
                  onClick={() => switchPage('oficinas')}
                  className="bg-slate-50 hover:bg-blue-50/50 p-6 rounded-2xl border-2 border-slate-200/80 hover:border-brand-blue card-hover cursor-pointer flex flex-col justify-between group"
                >
                  <div>
                    <div className="w-14 h-14 rounded-xl bg-brand-blue text-white flex items-center justify-center text-2xl mb-4 group-hover:scale-110 transition-transform shadow-md">
                      <i className="fa-solid fa-laptop-code"></i>
                    </div>
                    <h3 className="font-extrabold text-navy-900 text-lg mb-2 group-hover:text-brand-blue transition-colors font-heading">Oficinas</h3>
                    <p className="text-slate-600 text-xs leading-relaxed mb-4">
                      Oficinas práticas e complementares para aprimorar suas competências profissionais.
                    </p>
                  </div>
                  <span className="inline-flex items-center text-brand-blue text-xs font-bold gap-2 font-heading">
                    ACESSAR PÁGINA <i className="fa-solid fa-arrow-right group-hover:translate-x-1 transition-transform"></i>
                  </span>
                </div>

                {/* Card 3: Blog */}
                <div 
                  onClick={() => switchPage('blog')}
                  className="bg-slate-50 hover:bg-blue-50/50 p-6 rounded-2xl border-2 border-slate-200/80 hover:border-brand-blue card-hover cursor-pointer flex flex-col justify-between group"
                >
                  <div>
                    <div className="w-14 h-14 rounded-xl bg-brand-blue text-white flex items-center justify-center text-2xl mb-4 group-hover:scale-110 transition-transform shadow-md">
                      <i className="fa-solid fa-comments"></i>
                    </div>
                    <h3 className="font-extrabold text-navy-900 text-lg mb-2 group-hover:text-brand-blue transition-colors font-heading">Blog Gestão em Foco</h3>
                    <p className="text-slate-600 text-xs leading-relaxed mb-4">
                      Espaço de debates com alunos e professores sobre temas atuais de gestão e mercado.
                    </p>
                  </div>
                  <span className="inline-flex items-center text-brand-blue text-xs font-bold gap-2 font-heading">
                    ACESSAR PÁGINA <i className="fa-solid fa-arrow-right group-hover:translate-x-1 transition-transform"></i>
                  </span>
                </div>

                {/* Card 4: Pilulas */}
                <div 
                  onClick={() => switchPage('pilulas')}
                  className="bg-slate-50 hover:bg-blue-50/50 p-6 rounded-2xl border-2 border-slate-200/80 hover:border-brand-blue card-hover cursor-pointer flex flex-col justify-between group"
                >
                  <div>
                    <div className="w-14 h-14 rounded-xl bg-brand-blue text-white flex items-center justify-center text-2xl mb-4 group-hover:scale-110 transition-transform shadow-md">
                      <i className="fa-solid fa-bolt"></i>
                    </div>
                    <h3 className="font-extrabold text-navy-900 text-lg mb-2 group-hover:text-brand-blue transition-colors font-heading">Pílulas de Aprendizagem</h3>
                    <p className="text-slate-600 text-xs leading-relaxed mb-4">
                      Conteúdos simplificados e objetivos (vídeos, áudios e resumos) para fixação.
                    </p>
                  </div>
                  <span className="inline-flex items-center text-brand-blue text-xs font-bold gap-2 font-heading">
                    ACESSAR PÁGINA <i className="fa-solid fa-arrow-right group-hover:translate-x-1 transition-transform"></i>
                  </span>
                </div>

                {/* Card 5: Eventos */}
                <div 
                  onClick={() => switchPage('eventos')}
                  className="bg-slate-50 hover:bg-blue-50/50 p-6 rounded-2xl border-2 border-slate-200/80 hover:border-brand-blue card-hover cursor-pointer flex flex-col justify-between group"
                >
                  <div>
                    <div className="w-14 h-14 rounded-xl bg-brand-blue text-white flex items-center justify-center text-2xl mb-4 group-hover:scale-110 transition-transform shadow-md">
                      <i className="fa-solid fa-calendar-days"></i>
                    </div>
                    <h3 className="font-extrabold text-navy-900 text-lg mb-2 group-hover:text-brand-blue transition-colors font-heading">Eventos</h3>
                    <p className="text-slate-600 text-xs leading-relaxed mb-4">
                      Acompanhe a agenda acadêmica e participe de palestras e workshops ao vivo.
                    </p>
                  </div>
                  <span className="inline-flex items-center text-brand-blue text-xs font-bold gap-2 font-heading">
                    ACESSAR PÁGINA <i className="fa-solid fa-arrow-right group-hover:translate-x-1 transition-transform"></i>
                  </span>
                </div>

              </div>
            </div>
          </section>

          {/* Destaques da Semana */}
          <section className="py-16 bg-slate-50 border-b border-slate-200">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
                <div>
                  <span className="text-xs font-extrabold uppercase tracking-widest text-brand-orange font-heading">FIQUE POR DENTRO</span>
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-navy-900 mt-1 font-heading">Destaques da Semana</h2>
                </div>
                <p className="text-slate-500 text-sm max-w-md md:text-right">
                  Acesse rapidamente os conteúdos mais relevantes e recomendados pelos Professores em cada área do portal.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                
                {/* Destaque: Jornada Acadêmica */}
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col card-hover">
                  <div className="h-1.5 w-full bg-brand-blue"></div>
                  <div className="p-6 flex flex-col flex-1">
                    <span className="text-[10px] font-extrabold text-brand-blue uppercase tracking-wider mb-2 font-heading flex items-center gap-1.5">
                      <i className="fa-solid fa-map-location-dot"></i> JORNADA ACADÊMICA
                    </span>
                    <h4 className="font-bold text-navy-900 text-base mb-2 font-heading">Cenários Econômicos: 1ª Semana</h4>
                    <p className="text-xs text-slate-600 mb-4 flex-1">
                      Acesse o guia completo de estudos, ementa e atividades recomendadas para a semana com a Profª Daniela.
                    </p>
                    <button 
                      onClick={() => navigateJornadaTo(2, 1)}
                      className="text-xs font-bold text-brand-blue hover:text-navy-900 flex items-center gap-1.5 transition-colors font-heading w-max cursor-pointer"
                    >
                      ACESSAR CONTEÚDO <i className="fa-solid fa-arrow-right"></i>
                    </button>
                  </div>
                </div>

                {/* Destaque: Oficinas */}
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col card-hover">
                  <div className="h-1.5 w-full bg-green-500"></div>
                  <div className="p-6 flex flex-col flex-1">
                    <span className="text-[10px] font-extrabold text-green-600 uppercase tracking-wider mb-2 font-heading flex items-center gap-1.5">
                      <i className="fa-solid fa-leaf"></i> OFICINAS
                    </span>
                    <h4 className="font-bold text-navy-900 text-base mb-2 font-heading">Marketing Verde vs Greenwashing</h4>
                    <p className="text-xs text-slate-600 mb-4 flex-1">
                      Aprenda a diferenciar ações reais de sustentabilidade das falsas promessas de mercado com a Profª Cláudia.
                    </p>
                    <button 
                      onClick={() => { switchPage('oficinas'); playMedia('Diferenciando Marketing Verde de Greenwashing', 'cvyKc1E1ZR4'); }}
                      className="text-xs font-bold text-green-600 hover:text-green-800 flex items-center gap-1.5 transition-colors font-heading w-max cursor-pointer"
                    >
                      ASSISTIR OFICINA <i className="fa-solid fa-arrow-right"></i>
                    </button>
                  </div>
                </div>

                {/* Destaque: Blog (Estratégias / Vendedor do Futuro) */}
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col card-hover">
                  <div className="h-1.5 w-full bg-brand-orange"></div>
                  <div className="p-6 flex flex-col flex-1">
                    <span className="text-[10px] font-extrabold text-brand-orange uppercase tracking-wider mb-2 font-heading flex items-center gap-1.5">
                      <i className="fa-solid fa-comments"></i> BLOG GESTÃO EM FOCO
                    </span>
                    <h4 className="font-bold text-navy-900 text-base mb-2 font-heading">Três Tipos de Estratégias Comerciais</h4>
                    <p className="text-xs text-slate-600 mb-4 flex-1">
                      Cliente de primeira venda, recorrente e parceiros de negócio pelo Prof. Gabriel Servente. Participe do debate!
                    </p>
                    <button 
                      onClick={() => { switchPage('blog'); setActiveBlogId(9); }}
                      className="text-xs font-bold text-brand-orange hover:text-blue-900 flex items-center gap-1.5 transition-colors font-heading w-max cursor-pointer"
                    >
                      PARTICIPAR DO DEBATE <i className="fa-solid fa-arrow-right"></i>
                    </button>
                  </div>
                </div>

                {/* Destaque: Pílulas de Aprendizagem */}
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col card-hover">
                  <div className="h-1.5 w-full bg-purple-500"></div>
                  <div className="p-6 flex flex-col flex-1">
                    <span className="text-[10px] font-extrabold text-purple-600 uppercase tracking-wider mb-2 font-heading flex items-center gap-1.5">
                      <i className="fa-solid fa-bolt"></i> PÍLULAS DE APRENDIZAGEM
                    </span>
                    <h4 className="font-bold text-navy-900 text-base mb-2 font-heading">Curva ABC na Prática</h4>
                    <p className="text-xs text-slate-600 mb-4 flex-1">
                      Vídeo rápido: entenda como categorizar estoques e otimizar o capital de giro da sua empresa.
                    </p>
                    <button 
                      onClick={() => { switchPage('pilulas'); setPilulaFilter('video'); playMedia('Curva ABC na Prática Comercial', '9ak5v3x2clg'); }}
                      className="text-xs font-bold text-purple-600 hover:text-purple-800 flex items-center gap-1.5 transition-colors font-heading w-max cursor-pointer"
                    >
                      VER PÍLULA <i className="fa-solid fa-arrow-right"></i>
                    </button>
                  </div>
                </div>

                {/* Destaque: Eventos */}
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col card-hover">
                  <div className="h-1.5 w-full bg-red-500"></div>
                  <div className="p-6 flex flex-col flex-1">
                    <span className="text-[10px] font-extrabold text-red-600 uppercase tracking-wider mb-2 font-heading flex items-center gap-1.5">
                      <i className="fa-solid fa-calendar-days"></i> AGENDA ACADÊMICA
                    </span>
                    <h4 className="font-bold text-navy-900 text-base mb-2 font-heading">O Futuro do Trabalho (Ao Vivo)</h4>
                    <p className="text-xs text-slate-600 mb-4 flex-1">
                      Dia 23 de Abril às 19h. Transmissão online com certificação para horas complementares.
                    </p>
                    <button 
                      onClick={() => switchPage('eventos')}
                      className="text-xs font-bold text-red-600 hover:text-red-800 flex items-center gap-1.5 transition-colors font-heading w-max cursor-pointer"
                    >
                      VER DETALHES <i className="fa-solid fa-arrow-right"></i>
                    </button>
                  </div>
                </div>

                {/* Destaque: Simulado ENADE */}
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col card-hover">
                  <div className="h-1.5 w-full bg-teal-600"></div>
                  <div className="p-6 flex flex-col flex-1">
                    <span className="text-[10px] font-extrabold text-teal-600 uppercase tracking-wider mb-2 font-heading flex items-center gap-1.5">
                      <i className="fa-solid fa-award"></i> AVALIAÇÃO OFICIAL
                    </span>
                    <h4 className="font-bold text-navy-900 text-base mb-2 font-heading">Simulado ENADE 2022</h4>
                    <p className="text-xs text-slate-600 mb-4 flex-1">
                      35 questões oficiais comentadas da prova de Gestão Comercial com gabarito definitivo e filtros.
                    </p>
                    <button 
                      onClick={() => navigateJornadaTo('enade')}
                      className="text-xs font-bold text-teal-600 hover:text-teal-800 flex items-center gap-1.5 transition-colors font-heading w-max cursor-pointer"
                    >
                      TESTAR CONHECIMENTOS <i className="fa-solid fa-arrow-right"></i>
                    </button>
                  </div>
                </div>

              </div>
            </div>
          </section>

          {/* CARD COMPACTO: AVALIAÇÃO DO PORTAL (ABAIXO DE DESTAQUES DA SEMANA / ACIMA DO RODAPÉ) */}
          <section className="py-8 sm:py-10 bg-slate-50/70 border-b border-slate-200">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
              <button
                type="button"
                onClick={() => setAvaliacaoModalOpen(true)}
                className="w-full text-left bg-white rounded-2xl border border-slate-200 hover:border-brand-blue shadow-sm p-5 sm:p-6 card-hover cursor-pointer group flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all"
              >
                <div className="flex items-start sm:items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-blue-50 border border-blue-100 text-brand-blue flex items-center justify-center text-xl shrink-0 group-hover:bg-brand-blue group-hover:text-white transition-colors">
                    <i className="fa-solid fa-clipboard-check"></i>
                  </div>
                  <div>
                    <span className="text-[10px] font-extrabold uppercase tracking-widest text-brand-blue font-heading block mb-1">
                      OPINIÃO &amp; MELHORIA CONTÍNUA
                    </span>
                    <h3 className="text-base sm:text-lg font-extrabold text-navy-900 font-heading group-hover:text-brand-blue transition-colors leading-snug">
                      Sobre o Portal Gestão em Foco
                    </h3>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed max-w-xl">
                      Sua contribuição é fundamental! Clique para responder ao breve questionário e compartilhar sua opinião sobre o portal.
                    </p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-blue group-hover:bg-navy-900 text-white text-xs font-bold font-heading shrink-0 self-start sm:self-center shadow-sm transition-colors">
                  <span>Avaliar o Portal</span>
                  <i className="fa-solid fa-arrow-right group-hover:translate-x-0.5 transition-transform"></i>
                </span>
              </button>
            </div>
          </section>
        </main>
      )}

      {/* ========================================================= */}
      {/* PÁGINA: JORNADA ACADÊMICA */}
      {/* ========================================================= */}
      {currentPage === 'jornada' && (
        <main className="animate-fadeIn">
          {/* Header da Seção */}
          <div className="bg-navy-900 text-white py-12 px-4 sm:px-6 lg:px-8 border-b-4 border-brand-orange">
            <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div>
                <span className="text-xs font-extrabold uppercase tracking-widest text-brand-orange font-heading flex items-center gap-2">
                  <i className="fa-solid fa-map-location-dot"></i> SEÇÃO DEDICADA
                </span>
                <h1 className="text-3xl font-black font-heading mt-1">Jornada Acadêmica</h1>
                <p className="text-slate-300 text-sm mt-1 max-w-xl">
                  <strong>Objetivo:</strong> Acompanhe a régua de progresso do estudante através das etapas do curso em Gestão Comercial.
                </p>
              </div>
              <button 
                onClick={() => switchPage('inicio')}
                className="bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl font-heading flex items-center gap-2 transition-colors cursor-pointer"
              >
                <i className="fa-solid fa-arrow-left"></i> Voltar ao Início
              </button>
            </div>
          </div>

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
            
            {/* CARROSSEL REFORMULADO DA JORNADA ACADÊMICA (CLARO, COMPACTO COM 3 TELAS) */}
            <div 
              id="jornada-carousel-standalone"
              className="relative w-full rounded-2xl bg-white border border-slate-200/90 shadow-sm overflow-hidden mb-8 group select-none block"
              style={{ minHeight: '180px' }}
              onMouseEnter={() => setIsJornadaCarouselPaused(true)}
              onMouseLeave={() => setIsJornadaCarouselPaused(false)}
            >
              {/* Slides Track - Altura compacta garantida (~180px) */}
              <div 
                className="relative min-h-[175px] sm:min-h-[185px] flex items-center w-full"
                style={{ minHeight: '180px' }}
              >
                {JORNADA_CAROUSEL_SLIDES.map((slide, idx) => {
                  const isActive = idx === jornadaSlideIndex;
                  return (
                    <div
                      key={slide.id}
                      className={`transition-opacity duration-300 ease-in-out items-center px-4 sm:px-8 md:px-10 py-4 w-full ${
                        isActive
                          ? 'relative flex opacity-100 z-10 pointer-events-auto'
                          : 'hidden opacity-0 z-0 pointer-events-none'
                      }`}
                      style={{ minHeight: '180px', width: '100%' }}
                    >
                      {/* TELA 1: AMBIENTE STUDEO */}
                      {slide.type === 'studeo' && (
                        <div className="w-full flex items-center justify-between gap-4 sm:gap-6 md:gap-8">
                          {/* Logo Studeo centralizada à esquerda */}
                          <div className="w-28 sm:w-40 md:w-48 h-20 sm:h-24 md:h-28 rounded-xl overflow-hidden shrink-0 flex items-center justify-center bg-slate-50 border border-slate-200 shadow-xs p-1">
                            <img 
                              src={slide.leftLogo} 
                              alt="Logo Studeo" 
                              className="w-full h-full object-contain rounded-lg"
                            />
                          </div>

                          {/* Textos à direita da logo */}
                          <div className="flex-1 min-w-0 pr-2 sm:pr-4">
                            <h2 className="text-sm sm:text-base md:text-xl font-extrabold text-navy-900 font-heading leading-tight">
                              {slide.title}
                            </h2>
                            <p className="text-xs sm:text-sm text-slate-600 mt-1 sm:mt-1.5 leading-relaxed font-medium">
                              {slide.subtitle}
                            </p>
                          </div>

                          {/* Imagem de alunos na biblioteca no canto oposto */}
                          {slide.rightImage && (
                            <div className="hidden sm:block w-32 sm:w-44 md:w-52 h-20 sm:h-24 md:h-28 rounded-xl overflow-hidden shrink-0 shadow-xs border border-slate-200">
                              <img 
                                src={slide.rightImage} 
                                alt="Alunos estudando na biblioteca" 
                                className="w-full h-full object-cover"
                              />
                            </div>
                          )}
                        </div>
                      )}

                      {/* TELA 2: FALE COM O MEDIADOR */}
                      {slide.type === 'mediador' && (
                        <div className="w-full flex items-center gap-4 sm:gap-6 md:gap-8">
                          {/* Imagem do professor em sala de aula à esquerda e centralizada */}
                          <div className="w-28 sm:w-44 md:w-56 h-20 sm:h-24 md:h-28 rounded-xl overflow-hidden shrink-0 shadow-xs border border-slate-200">
                            <img 
                              src={slide.leftImage} 
                              alt="Professor ensinando em sala de aula" 
                              className="w-full h-full object-cover"
                            />
                          </div>

                          {/* Textos à direita da imagem */}
                          <div className="flex-1 min-w-0 pr-4 sm:pr-8">
                            <h2 className="text-sm sm:text-base md:text-xl font-extrabold text-navy-900 font-heading leading-tight">
                              {slide.title}
                            </h2>
                            <p className="text-xs sm:text-sm text-slate-600 mt-1 sm:mt-1.5 leading-relaxed font-medium">
                              {slide.subtitle}
                            </p>
                          </div>
                        </div>
                      )}

                      {/* TELA 3: VOCÊ TEM UM PROPÓSITO */}
                      {slide.type === 'proposito' && (
                        <div className="w-full flex items-center gap-4 sm:gap-6 md:gap-8">
                          {/* Imagem do estudante sorrindo com livros nos braços à esquerda e centralizada */}
                          <div className="w-28 sm:w-44 md:w-56 h-20 sm:h-24 md:h-28 rounded-xl overflow-hidden shrink-0 shadow-xs border border-slate-200">
                            <img 
                              src={slide.leftImage} 
                              alt="Estudante sorrindo com livros nos braços olhando para o futuro" 
                              className="w-full h-full object-cover object-top"
                            />
                          </div>

                          {/* Textos à direita da imagem */}
                          <div className="flex-1 min-w-0 pr-4 sm:pr-8">
                            <h2 className="text-sm sm:text-base md:text-xl font-extrabold text-navy-900 font-heading leading-tight">
                              {slide.title}
                            </h2>
                            <p className="text-xs sm:text-sm text-slate-600 mt-1 sm:mt-1.5 leading-relaxed font-medium">
                              {slide.subtitle}
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Botões de Navegação Anterior / Próximo (Estilo Claro) */}
              <button
                onClick={() => setJornadaSlideIndex((prev) => (prev - 1 + JORNADA_CAROUSEL_SLIDES.length) % JORNADA_CAROUSEL_SLIDES.length)}
                className="absolute left-1.5 sm:left-2 top-1/2 -translate-y-1/2 z-20 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/90 hover:bg-white text-slate-700 hover:text-navy-900 flex items-center justify-center border border-slate-200 shadow-xs transition-all hover:scale-105 cursor-pointer"
                title="Slide anterior"
                aria-label="Slide anterior"
              >
                <i className="fa-solid fa-chevron-left text-[11px] sm:text-xs"></i>
              </button>

              <button
                onClick={() => setJornadaSlideIndex((prev) => (prev + 1) % JORNADA_CAROUSEL_SLIDES.length)}
                className="absolute right-1.5 sm:right-2 top-1/2 -translate-y-1/2 z-20 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/90 hover:bg-white text-slate-700 hover:text-navy-900 flex items-center justify-center border border-slate-200 shadow-xs transition-all hover:scale-105 cursor-pointer"
                title="Próximo slide"
                aria-label="Próximo slide"
              >
                <i className="fa-solid fa-chevron-right text-[11px] sm:text-xs"></i>
              </button>

              {/* Indicadores / Dots */}
              <div className="absolute bottom-2 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-slate-100/90 border border-slate-200/80">
                {JORNADA_CAROUSEL_SLIDES.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => setJornadaSlideIndex(idx)}
                    className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                      idx === jornadaSlideIndex
                        ? 'w-5 bg-brand-blue shadow-xs'
                        : 'w-1.5 bg-slate-300 hover:bg-slate-400'
                    }`}
                    title={`Slide ${idx + 1}`}
                    aria-label={`Ir para tela ${idx + 1}`}
                  />
                ))}
              </div>
            </div>

            {/* RÉGUA DA JORNADA ACADÊMICA (5 MARCOS) */}
            <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm mb-8">
              <div className="text-center max-w-xl mx-auto mb-10">
                <h3 className="text-xl sm:text-2xl font-extrabold text-navy-900 font-heading">Régua da Jornada Acadêmica</h3>
                <p className="text-slate-600 text-xs mt-2">Clique em cada etapa para ver os detalhes e orientações dedicadas aos estudantes:</p>
              </div>

              <div className="relative">
                <div className="hidden md:block absolute top-1/2 left-0 right-0 h-1 bg-slate-200 -translate-y-1/2 z-0"></div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 lg:gap-5 relative z-10">
                  
                  {/* Fase 1 */}
                  <div 
                    onClick={() => setJornadaStep(1)}
                    className={`p-6 rounded-2xl border-2 card-hover cursor-pointer flex flex-col items-center text-center group transition-all ${
                      jornadaStep === 1 || jornadaStep === 'equipe'
                        ? 'border-brand-blue ring-2 ring-brand-blue bg-blue-50/70 shadow-md'
                        : 'border-slate-200 bg-slate-50 hover:bg-blue-50/60 hover:border-brand-orange'
                    }`}
                  >
                    <div className="w-12 h-12 rounded-full bg-brand-orange text-white font-extrabold flex items-center justify-center text-lg mb-4 shadow-md group-hover:scale-110 transition-transform font-heading">
                      <i className="fa-solid fa-users"></i>
                    </div>
                    <span className="text-[10px] font-extrabold text-brand-orange uppercase tracking-wider mb-1 font-heading">FASE INICIAL</span>
                    <h4 className="font-bold text-navy-900 text-sm mb-2 font-heading">Boas-vindas & Equipe</h4>
                    <p className="text-slate-600 text-[11px] leading-relaxed mb-3">
                      Integração ao portal e contato com a coordenação e professores do curso.
                    </p>
                    <span className="text-[11px] font-bold text-brand-blue group-hover:underline font-heading">ACESSAR →</span>
                  </div>

                  {/* Fase 2 */}
                  <div 
                    onClick={() => { setJornadaStep(2); setEstudosSubpage('main'); }}
                    className={`p-6 rounded-2xl border-2 card-hover cursor-pointer flex flex-col items-center text-center group transition-all ${
                      jornadaStep === 2
                        ? 'border-brand-blue ring-2 ring-brand-blue bg-blue-50/70 shadow-md'
                        : 'border-slate-200 bg-slate-50 hover:bg-blue-50/60 hover:border-brand-blue'
                    }`}
                  >
                    <div className="w-12 h-12 rounded-full bg-brand-blue text-white font-extrabold flex items-center justify-center text-lg mb-4 shadow-md group-hover:scale-110 transition-transform font-heading">
                      <i className="fa-solid fa-calendar-check"></i>
                    </div>
                    <span className="text-[10px] font-extrabold text-brand-blue uppercase tracking-wider mb-1 font-heading">DESENVOLVIMENTO</span>
                    <h4 className="font-bold text-navy-900 text-sm mb-2 font-heading">Organização de Estudos</h4>
                    <p className="text-slate-600 text-[11px] leading-relaxed mb-3">
                      Gestão do tempo, cronogramas e rotina semanal de aprendizado EAD.
                    </p>
                    <span className="text-[11px] font-bold text-brand-blue group-hover:underline font-heading">ACESSAR →</span>
                  </div>

                  {/* Fase 3 */}
                  <div 
                    onClick={() => setJornadaStep(3)}
                    className={`p-6 rounded-2xl border-2 card-hover cursor-pointer flex flex-col items-center text-center group transition-all ${
                      jornadaStep === 3
                        ? 'border-brand-blue ring-2 ring-brand-blue bg-blue-50/70 shadow-md'
                        : 'border-slate-200 bg-slate-50 hover:bg-blue-50/60 hover:border-brand-orange'
                    }`}
                  >
                    <div className="w-12 h-12 rounded-full bg-brand-orange text-white font-extrabold flex items-center justify-center text-lg mb-4 shadow-md group-hover:scale-110 transition-transform font-heading">
                      <i className="fa-solid fa-handshake-angle"></i>
                    </div>
                    <span className="text-[10px] font-extrabold text-brand-orange uppercase tracking-wider mb-1 font-heading">APLICAÇÃO PRÁTICA</span>
                    <h4 className="font-bold text-navy-900 text-sm mb-2 font-heading">Extensão Universitária</h4>
                    <p className="text-slate-600 text-[11px] leading-relaxed mb-3">
                      Conexão dos saberes acadêmicos com as demandas reais da comunidade.
                    </p>
                    <span className="text-[11px] font-bold text-brand-blue group-hover:underline font-heading">ACESSAR →</span>
                  </div>

                  {/* Fase 4: ENADE */}
                  <div 
                    onClick={() => setJornadaStep('enade')}
                    className={`p-6 rounded-2xl border-2 card-hover cursor-pointer flex flex-col items-center text-center group transition-all ${
                      jornadaStep === 'enade'
                        ? 'border-brand-blue ring-2 ring-brand-blue bg-blue-50/70 shadow-md'
                        : 'border-brand-blue/60 bg-blue-50/30 hover:bg-blue-100/60 hover:border-brand-blue ring-1 ring-brand-blue/20'
                    }`}
                  >
                    <div className="w-12 h-12 rounded-full bg-brand-blue text-white font-extrabold flex items-center justify-center text-lg mb-4 shadow-md group-hover:scale-110 transition-transform font-heading">
                      <i className="fa-solid fa-award"></i>
                    </div>
                    <span className="text-[10px] font-extrabold text-brand-blue uppercase tracking-wider mb-1 font-heading">AVALIAÇÃO OFICIAL</span>
                    <h4 className="font-bold text-navy-900 text-sm mb-2 font-heading">Teste seus Conhecimentos</h4>
                    <p className="text-slate-600 text-[11px] leading-relaxed mb-3">
                      Simulado interativo com 35 questões comentadas do ENADE Gestão Comercial.
                    </p>
                    <span className="text-[11px] font-bold text-brand-blue group-hover:underline font-heading">ACESSAR →</span>
                  </div>

                  {/* Fase 5: Conclusão */}
                  <div 
                    onClick={() => { setJornadaStep(4); setCarreiraSubpage('main'); }}
                    className={`p-6 rounded-2xl border-2 card-hover cursor-pointer flex flex-col items-center text-center group transition-all ${
                      jornadaStep === 4
                        ? 'border-brand-blue ring-2 ring-brand-blue bg-blue-50/70 shadow-md'
                        : 'border-slate-200 bg-slate-50 hover:bg-blue-50/60 hover:border-brand-orange'
                    }`}
                  >
                    <div className="w-12 h-12 rounded-full bg-brand-orange text-white font-extrabold flex items-center justify-center text-lg mb-4 shadow-md group-hover:scale-110 transition-transform font-heading">
                      <i className="fa-solid fa-graduation-cap"></i>
                    </div>
                    <span className="text-[10px] font-extrabold text-brand-orange uppercase tracking-wider mb-1 font-heading">CONCLUSÃO</span>
                    <h4 className="font-bold text-navy-900 text-sm mb-2 font-heading">Mercado de Trabalho & Carreira</h4>
                    <p className="text-slate-600 text-[11px] leading-relaxed mb-3">
                      Palestra VI Emagecon, E-book oficial e transição executiva.
                    </p>
                    <span className="text-[11px] font-bold text-brand-blue group-hover:underline font-heading">ACESSAR →</span>
                  </div>

                </div>
              </div>
            </div>

            {/* CONTEÚDO DINÂMICO DA JORNADA */}
            <div id="jornada-content-area" className="scroll-mt-24"></div>
            
            {/* FASE 1: BOAS-VINDAS */}
            {jornadaStep === 1 && (
              <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm animate-fadeIn">
                <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-200">
                  <div>
                    <span className="text-[10px] font-extrabold text-brand-orange uppercase font-heading flex items-center gap-1.5">
                      <i className="fa-solid fa-graduation-cap"></i> RÉGUA DA JORNADA • FASE 1
                    </span>
                    <h3 className="text-xl font-extrabold text-navy-900 font-heading">Boas-vindas & Equipe Organizadora</h3>
                  </div>
                  <span className="text-xs bg-orange-50 text-brand-orange px-3 py-1 rounded-full font-bold">Início do Curso</span>
                </div>
                <p className="text-slate-600 text-xs sm:text-sm leading-relaxed mb-4">
                  Seja bem-vindo à Jornada Acadêmica! Nesta etapa inicial, o estudante conhece a estrutura do portal e os docentes responsáveis pelo suporte pedagógico e técnico ao longo de todo o curso em Gestão Comercial.
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                  <div className="p-5 bg-slate-50 rounded-xl border border-slate-200">
                    <h4 className="font-bold text-navy-900 text-sm mb-1 font-heading flex items-center gap-1.5">
                      <i className="fa-solid fa-users text-brand-blue"></i> Conheça os Professores
                    </h4>
                    <p className="text-xs text-slate-500 mb-4">
                      Visualize a equipe completa de coordenação e professores formadores do curso.
                    </p>
                    <button 
                      onClick={() => setJornadaStep('equipe')}
                      className="bg-brand-blue hover:bg-navy-900 text-white text-xs font-bold px-4 py-2 rounded-lg font-heading transition-colors cursor-pointer"
                    >
                      Ver Equipe Completa →
                    </button>
                  </div>
                  <div className="p-5 bg-slate-50 rounded-xl border border-slate-200">
                    <h4 className="font-bold text-navy-900 text-sm mb-1 font-heading flex items-center gap-1.5">
                      <i className="fa-solid fa-book-open text-brand-orange"></i> Guia do Aluno & Studeo
                    </h4>
                    <p className="text-xs text-slate-500 mb-4">
                      Orientações essenciais sobre o ambiente virtual de aprendizagem, prazos e ferramentas de tutoria.
                    </p>
                    <span className="inline-block text-xs font-bold text-slate-700 bg-white px-3 py-1.5 rounded-lg border border-slate-200">
                      Disponível na ferramenta Studeo
                    </span>
                  </div>
                </div>

                {/* VÍDEO INCORPORADO: INTEGRIDADE ACADÊMICA (70% DO TAMANHO) */}
                <div className="mt-8 pt-6 border-t border-slate-200">
                  <div className="flex items-center justify-between mb-4 w-full sm:w-[70%] max-w-xl mx-auto">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-lg bg-red-100 text-red-600 flex items-center justify-center text-sm shadow-xs">
                        <i className="fa-solid fa-play"></i>
                      </div>
                      <div>
                        <h4 className="font-bold text-navy-900 text-sm font-heading">Vídeo: Integridade Acadêmica</h4>
                        <p className="text-[11px] text-slate-500">Orientações essenciais para a sua trajetória acadêmica em Gestão Comercial</p>
                      </div>
                    </div>
                    <span className="hidden sm:inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-red-600 bg-red-50 border border-red-200/60 px-2.5 py-1 rounded-full font-heading">
                      <i className="fa-brands fa-youtube"></i> Assista no Portal
                    </span>
                  </div>
                  <div 
                    className="w-full sm:w-[70%] max-w-xl mx-auto rounded-xl overflow-hidden shadow-sm border border-slate-200 bg-black aspect-video relative"
                    style={{ aspectRatio: '16/9' }}
                  >
                    <iframe 
                      src="https://www.youtube-nocookie.com/embed/XvCFnL9hPBU" 
                      title="Integridade Acadêmica" 
                      frameBorder="0" 
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" 
                      referrerPolicy="strict-origin-when-cross-origin" 
                      allowFullScreen 
                      className="w-full h-full absolute inset-0"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* PÁGINA DA EQUIPE */}
            {jornadaStep === 'equipe' && (
              <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm animate-fadeIn">
                <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-200">
                  <div>
                    <span className="text-[10px] font-extrabold text-brand-orange uppercase font-heading flex items-center gap-1.5">
                      <i className="fa-solid fa-users"></i> EQUIPE GESTÃO EM FOCO
                    </span>
                    <h3 className="text-xl font-extrabold text-navy-900 font-heading">Conheça nossa Equipe Organizadora</h3>
                  </div>
                  <button 
                    onClick={() => setJornadaStep(1)} 
                    className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold px-3.5 py-2 rounded-xl font-heading transition-colors cursor-pointer"
                  >
                    ← Voltar para Boas-vindas
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {TEAM_MEMBERS.map((member, i) => (
                    <div key={i} className="bg-slate-50 p-6 rounded-2xl border border-slate-200 text-center card-hover flex flex-col items-center">
                      <div className={`w-24 h-24 rounded-full bg-slate-200 overflow-hidden mb-4 border-2 ${member.borderClass} shadow-md relative`}>
                        <img 
                          src={member.image} 
                          alt={member.name} 
                          className="w-full h-full object-cover object-top" 
                          onError={(e) => {
                            const img = e.target as HTMLImageElement;
                            if (!img.dataset.t1) {
                              img.dataset.t1 = '1';
                              img.src = member.image.startsWith('/') ? member.image.slice(1) : `/${member.image}`;
                            } else if (!img.dataset.t2) {
                              img.dataset.t2 = '1';
                              const altName = member.image.includes('_1c3f06c8_1c3f06c8') 
                                ? member.image.replace('_1c3f06c8_1c3f06c8', '_1c3f06c8')
                                : member.image.includes('_2a3f92f6_2a3f92f6')
                                ? member.image.replace('_2a3f92f6_2a3f92f6', '_2a3f92f6')
                                : member.image.includes('_35eac01e_35eac01e')
                                ? member.image.replace('_35eac01e_35eac01e', '_35eac01e')
                                : member.image;
                              img.src = altName;
                            } else if (!img.dataset.t3) {
                              img.dataset.t3 = '1';
                              img.src = `public${member.image.startsWith('/') ? member.image : `/${member.image}`}`;
                            }
                          }}
                        />
                      </div>
                      <span className={`text-[10px] font-extrabold uppercase tracking-wider mb-1 font-heading ${member.roleColor}`}>
                        {member.role}
                      </span>
                      <h4 className="font-extrabold text-navy-900 text-sm mb-1 font-heading">{member.name}</h4>
                      <p className="text-[11px] text-slate-500">{member.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* FASE 2: ORGANIZAÇÃO DE ESTUDOS */}
            {jornadaStep === 2 && (
              <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm animate-fadeIn">
                <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-200">
                  <div>
                    <span className="text-[10px] font-extrabold text-brand-blue uppercase font-heading flex items-center gap-1.5">
                      <i className="fa-solid fa-calendar-days"></i> RÉGUA DA JORNADA • FASE 2
                    </span>
                    <h3 className="text-xl font-extrabold text-navy-900 font-heading">Organização de Estudos e Gestão de Tempo</h3>
                  </div>
                  <span className="text-xs bg-blue-50 text-brand-blue px-3 py-1 rounded-full font-bold">Desenvolvimento</span>
                </div>
                <p className="text-slate-600 text-xs sm:text-sm leading-relaxed mb-6">
                  O estudante em formato EAD precisa cultivar autonomia. Nesta fase da régua, disponibilizamos ferramentas práticas para estruturar a rotina diária e evitar o acúmulo de disciplinas.
                </p>

                <div className="space-y-4 mb-4">
                  <h4 className="text-sm font-extrabold text-navy-900 uppercase tracking-wider font-heading flex items-center gap-2">
                    <i className="fa-solid fa-compass text-brand-blue"></i> Ferramentas e Guias de Organização de Estudos
                  </h4>

                  {estudosSubpage === 'main' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* Card 1: CENÁRIOS ECONÔMICOS */}
                      <div
                        onClick={() => { setEstudosSubpage('cenarios'); setActiveWeekCenarios(null); }}
                        className="bg-slate-50 hover:bg-blue-50/50 p-6 rounded-2xl border-2 border-slate-200/80 hover:border-brand-blue card-hover cursor-pointer flex flex-col justify-between group transition-all"
                      >
                        <div>
                          <div className="flex items-center justify-between mb-3">
                            <div className="w-12 h-12 rounded-xl bg-brand-blue text-white flex items-center justify-center text-xl shadow-md group-hover:scale-110 transition-transform">
                              <i className="fa-solid fa-building-columns"></i>
                            </div>
                            <span className="text-[10px] font-extrabold text-brand-blue bg-blue-50 border border-blue-200/60 px-2.5 py-1 rounded-full uppercase font-heading">
                              Planejamento Semanal
                            </span>
                          </div>
                          <h4 className="font-bold text-navy-900 text-sm sm:text-base font-heading mb-1.5 group-hover:text-brand-blue transition-colors">
                            CENÁRIOS ECONÔMICOS
                          </h4>
                          <p className="text-xs text-slate-600 leading-relaxed mb-4">
                            Plano de estudos da disciplina com ementa, competências, habilidades, professora formadora e roteiro completo da 1ª à 4ª semana.
                          </p>
                        </div>
                        <span className="inline-flex items-center text-brand-blue text-xs font-bold gap-2 font-heading pt-3 border-t border-slate-200/60">
                          ACESSAR PÁGINA DEDICADA <i className="fa-solid fa-arrow-right group-hover:translate-x-1 transition-transform"></i>
                        </span>
                      </div>

                      {/* Card 2: PLANEJADOR INTELIGENTE E ASSISTENTE DE PRAZOS (IA) */}
                      <div
                        onClick={() => setEstudosSubpage('planejador')}
                        className="bg-slate-50 hover:bg-sky-50/50 p-6 rounded-2xl border-2 border-slate-200/80 hover:border-sky-600 card-hover cursor-pointer flex flex-col justify-between group transition-all"
                      >
                        <div>
                          <div className="flex items-center justify-between mb-3">
                            <div className="w-12 h-12 rounded-xl bg-sky-600 text-white flex items-center justify-center text-xl shadow-md group-hover:scale-110 transition-transform">
                              <i className="fa-solid fa-calendar-check"></i>
                            </div>
                            <span className="text-[10px] font-extrabold text-sky-700 bg-sky-50 border border-sky-200/60 px-2.5 py-1 rounded-full uppercase font-heading">
                              Mentor IA
                            </span>
                          </div>
                          <h4 className="font-bold text-navy-900 text-sm sm:text-base font-heading mb-1.5 group-hover:text-sky-700 transition-colors">
                            PLANEJADOR INTELIGENTE E ASSISTENTE DE PRAZOS (IA)
                          </h4>
                          <p className="text-xs text-slate-600 leading-relaxed mb-4">
                            Informe seus prazos reais do Studeo, calcule o tempo livre da semana e receba orientação humanizada com foco no que está em aberto.
                          </p>
                        </div>
                        <span className="inline-flex items-center text-sky-700 text-xs font-bold gap-2 font-heading pt-3 border-t border-slate-200/60">
                          ACESSAR PÁGINA DEDICADA <i className="fa-solid fa-arrow-right group-hover:translate-x-1 transition-transform"></i>
                        </span>
                      </div>
                    </div>
                  )}

                  {estudosSubpage === 'cenarios' && (
                    <div className="bg-slate-50 p-6 sm:p-8 rounded-2xl border-2 border-brand-blue/30 shadow-sm animate-fadeIn">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-200">
                        <button
                          onClick={() => setEstudosSubpage('main')}
                          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-700 text-xs font-bold font-heading border border-slate-200 transition-all shadow-2xs hover:shadow-xs cursor-pointer self-start"
                        >
                          <i className="fa-solid fa-arrow-left"></i> Voltar para Organização de Estudos
                        </button>
                        <span className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-brand-blue bg-blue-50 border border-blue-200/60 px-3 py-1 rounded-full font-heading self-start sm:self-auto">
                          <i className="fa-solid fa-building-columns"></i> Plano de Estudos • Cenários Econômicos
                        </span>
                      </div>

                      {/* Banner Planejamento Semanal */}
                      <div className="mt-2 mb-6 p-6 bg-gradient-to-r from-blue-50/90 via-white to-slate-50 rounded-2xl border-l-8 border-brand-blue border-y border-r border-slate-200 shadow-sm">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-brand-blue text-white flex items-center justify-center text-xl font-bold shadow-md">
                        <i className="fa-solid fa-calendar-week"></i>
                      </div>
                      <div>
                        <h2 className="text-xl sm:text-2xl font-black text-navy-900 font-heading">Planejamento Semanal de Estudos</h2>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-blue-100/80 text-brand-blue text-xs font-bold font-heading self-start sm:self-auto border border-blue-200">
                      <i className="fa-solid fa-bookmark"></i> Roteiros & Guias
                    </span>
                  </div>
                  <p className="text-slate-600 text-xs sm:text-sm leading-relaxed mt-3 max-w-3xl">
                    Acompanhe a organização por disciplina, e se planeje em relação aos prazos, para garantir a melhor performance na sua rotina acadêmica.
                  </p>
                </div>

                {/* COMPONENTE: CENÁRIOS ECONÔMICOS */}
                <div className="bg-slate-50 text-slate-800 rounded-2xl overflow-hidden shadow-sm border border-slate-200 w-full mt-4">
                  <div className="bg-navy-900 text-white py-8 px-6 relative overflow-hidden">
                    <div className="absolute right-0 top-0 opacity-10 pointer-events-none transform translate-x-4 -translate-y-4">
                      <i className="fa-solid fa-building-columns text-[140px]"></i>
                    </div>
                    <div className="relative z-10">
                      <p className="text-brand-orange font-bold tracking-wider text-[10px] uppercase mb-1 font-heading">Guia de Estudos Disciplinar</p>
                      <h2 className="text-2xl md:text-3xl font-black mb-2 font-heading">Cenários Econômicos</h2>
                      <p className="text-slate-300 font-medium text-sm flex items-center gap-2">
                        <i className="fa-solid fa-book-open text-brand-orange"></i> Planejamento Semanal
                      </p>
                    </div>
                  </div>

                  <div className="p-6 md:p-8">
                    {/* Ementa, Competências, Habilidades, Professora */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
                      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 flex flex-col card-hover">
                        <div className="flex items-center gap-3 mb-3 pb-3 border-b border-slate-100">
                          <div className="w-10 h-10 flex items-center justify-center bg-blue-50 text-brand-blue rounded-lg">
                            <i className="fa-solid fa-book-open text-lg"></i>
                          </div>
                          <h3 className="text-base font-bold text-navy-900 font-heading">Ementa</h3>
                        </div>
                        <ul className="space-y-2 text-xs text-slate-600 flex-grow leading-relaxed">
                          <li className="flex items-start gap-2"><span className="text-brand-blue font-bold">•</span><span>Crescimento e desenvolvimento econômico.</span></li>
                          <li className="flex items-start gap-2"><span className="text-brand-blue font-bold">•</span><span>Política monetária e a questão inflacionária.</span></li>
                          <li className="flex items-start gap-2"><span className="text-brand-blue font-bold">•</span><span>Política Fiscal e a economia.</span></li>
                          <li className="flex items-start gap-2"><span className="text-brand-blue font-bold">•</span><span>Economia internacional e crescimento.</span></li>
                          <li className="flex items-start gap-2"><span className="text-brand-blue font-bold">•</span><span>O papel de regulação do Estado.</span></li>
                        </ul>
                      </div>

                      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 flex flex-col card-hover">
                        <div className="flex items-center gap-3 mb-3 pb-3 border-b border-slate-100">
                          <div className="w-10 h-10 flex items-center justify-center bg-blue-50 text-brand-blue rounded-lg">
                            <i className="fa-solid fa-bullseye text-lg"></i>
                          </div>
                          <h3 className="text-base font-bold text-navy-900 font-heading">Competências</h3>
                        </div>
                        <ul className="space-y-2 text-xs text-slate-600 flex-grow leading-relaxed">
                          <li className="flex items-start gap-2"><span className="text-green-500 font-bold">✓</span><span>Analisar cenários e sua influência no planejamento.</span></li>
                          <li className="flex items-start gap-2"><span className="text-green-500 font-bold">✓</span><span>Diferenciar crescimento de desenvolvimento.</span></li>
                          <li className="flex items-start gap-2"><span className="text-green-500 font-bold">✓</span><span>Compreender a moeda e a inflação.</span></li>
                          <li className="flex items-start gap-2"><span className="text-green-500 font-bold">✓</span><span>Analisar instrumentos de política fiscal.</span></li>
                          <li className="flex items-start gap-2"><span className="text-green-500 font-bold">✓</span><span>Entender o comércio internacional.</span></li>
                        </ul>
                      </div>

                      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 flex flex-col card-hover">
                        <div className="flex items-center gap-3 mb-3 pb-3 border-b border-slate-100">
                          <div className="w-10 h-10 flex items-center justify-center bg-blue-50 text-brand-blue rounded-lg">
                            <i className="fa-solid fa-graduation-cap text-lg"></i>
                          </div>
                          <h3 className="text-base font-bold text-navy-900 font-heading">Habilidades</h3>
                        </div>
                        <ul className="space-y-2 text-xs text-slate-600 flex-grow leading-relaxed">
                          <li className="flex items-start gap-2"><span className="text-brand-blue font-bold">•</span><span>Diferenciar crescimento e desenvolvimento econômico.</span></li>
                          <li className="flex items-start gap-2"><span className="text-brand-blue font-bold">•</span><span>Compreender o papel da moeda, a política monetária e fiscal.</span></li>
                          <li className="flex items-start gap-2"><span className="text-brand-blue font-bold">•</span><span>Compreender as vias de gastos e arrecadação pública.</span></li>
                          <li className="flex items-start gap-2"><span className="text-brand-blue font-bold">•</span><span>Analisar comércio internacional e regulação do Estado.</span></li>
                        </ul>
                      </div>

                      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 flex flex-col card-hover">
                        <div className="flex items-center gap-3 mb-3 pb-3 border-b border-slate-100">
                          <div className="w-10 h-10 flex items-center justify-center bg-blue-50 text-brand-blue rounded-lg">
                            <i className="fa-solid fa-user-tie text-lg"></i>
                          </div>
                          <h3 className="text-base font-bold text-navy-900 font-heading">Professora Formadora</h3>
                        </div>
                        <div className="flex flex-col items-center text-center mt-2 flex-grow">
                          <img 
                            src="https://i.imgur.com/G3tZ7zJ.jpeg" 
                            alt="Profª Daniela Carla Monteiro" 
                            className="w-20 h-20 rounded-full object-cover border-4 border-slate-100 shadow-md mx-auto mb-3" 
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=300&q=80';
                            }}
                          />
                          <h4 className="font-bold text-navy-900 text-xs font-heading">Profª Daniela Carla Monteiro</h4>
                          <p className="text-[10px] mt-1 text-slate-500 italic leading-relaxed text-left">
                            Advogada, graduada em Ciências Econômicas (UEM) e Direito (Unicesumar). Especialista em Direito do Estado e Mestre em Economia Regional (UEL). Professora Formadora EAD Unicesumar.
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Roteiro Semanal (4 Semanas) */}
                    <div>
                      <h3 className="text-xl font-extrabold text-navy-900 mb-6 flex items-center gap-2 font-heading">
                        <i className="fa-solid fa-calendar-days text-brand-orange"></i>
                        Roteiro de Estudos
                      </h3>

                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        {[
                          { id: 1, title: '1ª SEMANA', desc: 'Crescimento e Desenvolvimento', color: 'bg-brand-blue' },
                          { id: 2, title: '2ª SEMANA', desc: 'Política Monetária e Inflação', color: 'bg-indigo-600' },
                          { id: 3, title: '3ª SEMANA', desc: 'Política Fiscal e Economia', color: 'bg-sky-600' },
                          { id: 4, title: '4ª SEMANA', desc: 'Economia Internacional e Regulação', color: 'bg-teal-600' }
                        ].map((sem) => (
                          <button
                            key={sem.id}
                            onClick={() => setActiveWeekCenarios(activeWeekCenarios === sem.id ? null : sem.id)}
                            className={`relative overflow-hidden group rounded-xl p-5 text-left transition-all duration-300 ${sem.color} hover:-translate-y-1 hover:shadow-lg text-white w-full cursor-pointer ${
                              activeWeekCenarios === sem.id ? 'ring-4 ring-offset-2 ring-blue-400 scale-[1.02]' : 'opacity-95'
                            }`}
                          >
                            <span className="text-[10px] font-bold uppercase tracking-wider opacity-80 mb-1 block font-heading">
                              Módulo {sem.id}
                            </span>
                            <h4 className="text-xl font-black mb-1 font-heading">{sem.title}</h4>
                            <p className="text-xs opacity-90 line-clamp-2 h-8 font-medium">{sem.desc}</p>
                            <div className="absolute -right-2 -bottom-2 opacity-20 transform group-hover:scale-110 transition-transform">
                              <i className="fa-solid fa-book-open text-6xl"></i>
                            </div>
                          </button>
                        ))}
                      </div>

                      {/* Detalhe da Semana Aberta */}
                      {activeWeekCenarios && (
                        <div className="mt-8 bg-white rounded-xl shadow-md border border-slate-200 overflow-hidden animate-fadeIn">
                          <div className="bg-blue-50 text-brand-blue p-4 border-b border-blue-100 flex justify-between items-center">
                            <h4 className="font-bold text-base font-heading">
                              <i className="fa-solid fa-map text-brand-orange mr-2"></i> Guia da {activeWeekCenarios}ª Semana de Cenários Econômicos
                            </h4>
                            <button
                              onClick={() => setActiveWeekCenarios(null)}
                              className="text-slate-400 hover:text-slate-700 w-8 h-8 rounded-full hover:bg-slate-200 flex items-center justify-center transition-colors cursor-pointer"
                            >
                              <i className="fa-solid fa-xmark"></i>
                            </button>
                          </div>
                          
                          <div className="p-6 space-y-6">
                            <p className="text-xs text-slate-700 leading-relaxed font-medium">
                              Prepare-se para a {activeWeekCenarios}ª Aula ao Vivo, antecipe seus estudos e participe com conhecimento prévio do conteúdo:
                            </p>
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                              <div>
                                <h5 className="font-bold text-navy-900 mb-4 flex items-center gap-2 font-heading">
                                  <i className="fa-solid fa-circle-check text-green-500"></i> Antes da Aula:
                                </h5>
                                <ul className="space-y-3 text-xs text-slate-600 mb-4">
                                  <li className="flex gap-2"><b>1.</b> Ler o conteúdo da Unidade {activeWeekCenarios} do material didático.</li>
                                  <li className="flex gap-2"><b>2.</b> Assistir às Aulas Conceituais correspondentes no Studeo.</li>
                                  <li className="flex gap-2"><b>3.</b> Anote as dúvidas encontradas e envie-as no chat da transmissão.</li>
                                </ul>

                                <div className="p-4 bg-brand-blueLight rounded-xl border border-blue-200 text-xs text-slate-700 flex items-start gap-3 mt-4">
                                  <i className="fa-solid fa-headset text-brand-blue text-lg mt-0.5"></i>
                                  <div>
                                    <strong className="font-heading text-brand-blue block mb-1">Dúvidas?</strong>
                                    Fale com seu mediador pela ferramenta <strong>Fale com o mediador</strong> no Studeo.
                                  </div>
                                </div>
                              </div>
                              
                              <div className="space-y-4 text-xs">
                                <div className="bg-amber-50 p-4 rounded-xl border border-amber-200 text-amber-900 leading-relaxed">
                                  <strong className="flex items-center gap-2 mb-2 font-heading text-sm text-amber-700">
                                    <i className="fa-solid fa-thumbtack"></i> Lembre-se:
                                  </strong>
                                  As aulas ao vivo acontecem semanalmente às 19h (horário de Brasília). Caso não tenha acompanhado a transmissão ao vivo, a gravação fica disponível para consulta.
                                </div>
                                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-slate-700 leading-relaxed">
                                  <strong className="block mb-2 text-navy-900 font-heading text-sm">
                                    <i className="fa-solid fa-forward-step text-brand-blue mr-2"></i> Prazos de Atividades:
                                  </strong>
                                  <p>
                                    Atente-se aos prazos de entrega da <strong>Atividade MAPA</strong> e das <strong>Atividades de Estudo</strong> liberadas na disciplina.
                                  </p>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                      </div>
                    </div>
                    </div>
                  )}

                  {estudosSubpage === 'planejador' && (
                    <div className="bg-slate-50 p-6 sm:p-8 rounded-2xl border-2 border-sky-500/30 shadow-sm animate-fadeIn">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-200">
                        <button
                          onClick={() => setEstudosSubpage('main')}
                          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-700 text-xs font-bold font-heading border border-slate-200 transition-all shadow-2xs hover:shadow-xs cursor-pointer self-start"
                        >
                          <i className="fa-solid fa-arrow-left"></i> Voltar para Organização de Estudos
                        </button>
                        <span className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-sky-700 bg-sky-50 border border-sky-200/60 px-3 py-1 rounded-full font-heading self-start sm:self-auto">
                          <i className="fa-solid fa-calendar-check"></i> Planejador Inteligente e Assistente de Prazos (IA)
                        </span>
                      </div>
                      <SmartDeadlinePlannerApp onShowToast={showToast} />
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* FASE 3: EXTENSÃO UNIVERSITÁRIA */}
            {jornadaStep === 3 && (
              <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm animate-fadeIn">
                <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-200">
                  <div>
                    <span className="text-[10px] font-extrabold text-brand-orange uppercase font-heading flex items-center gap-1.5">
                      <i className="fa-solid fa-handshake-angle"></i> RÉGUA DA JORNADA • FASE 3
                    </span>
                    <h3 className="text-xl font-extrabold text-navy-900 font-heading">Extensão Universitária</h3>
                  </div>
                  <span className="text-xs bg-orange-50 text-brand-orange px-3 py-1 rounded-full font-bold">Aplicação Prática</span>
                </div>
                <p className="text-slate-600 text-xs sm:text-sm leading-relaxed mb-4">
                  A extensão universitária é uma grande oportunidade para você, acadêmico, viver na prática o que aprende em seus estudos do curso. Ela aproxima a universidade da comunidade, permitindo que você participe de projetos reais, ajudando a resolver problemas do dia a dia.
                </p>
                
                {/* Perguntas Frequentes (FAQ) */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
                  {FAQ_EXTENSAO.map((item, idx) => (
                    <div key={idx} className="p-4 bg-slate-50 rounded-xl border border-slate-200 flex flex-col justify-between">
                      <h4 className="font-bold text-navy-900 text-xs mb-2 font-heading flex items-start gap-1.5">
                        <i className="fa-solid fa-circle-question text-brand-blue mt-0.5"></i>
                        <span>{item.q}</span>
                      </h4>
                      <p className="text-[11px] text-slate-600 leading-relaxed">
                        {item.a}
                        {item.link && (
                          <a href={item.link} target="_blank" rel="noopener noreferrer" className="text-brand-blue hover:underline font-bold ml-1">
                            {item.linkText}
                          </a>
                        )}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Card de Vídeo Explicativo */}
                <div className="mt-8 bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col group">
                  <div className="p-5 bg-slate-50 border-b border-slate-100 flex items-center gap-3">
                    <div className="p-2 bg-blue-100 text-blue-600 rounded-lg group-hover:scale-110 transition-transform">
                      <i className="fa-solid fa-video w-5 h-5 flex items-center justify-center"></i>
                    </div>
                    <h3 className="font-bold text-slate-800 text-sm md:text-base leading-tight font-heading">Vídeo Institucional: Projeto de Extensão</h3>
                  </div>
                  <div className="p-5 text-xs text-slate-600 space-y-3">
                    <p>Assista ao vídeo explicativo para compreender todos os detalhes e orientações sobre a realização das atividades de extensão no seu curso.</p>
                    <div className="pt-2 border-t border-slate-100 text-slate-800 font-semibold">
                      <i className="fa-solid fa-users text-slate-400 mr-1.5"></i> Equipe Pedagógica
                    </div>
                  </div>
                  <div className="p-5 pt-0">
                    <button 
                      onClick={() => playMedia('Projeto de Extensão', 'H_R9Ppq94vI')}
                      className="block w-full text-center py-2.5 bg-slate-50 text-blue-600 font-semibold rounded-lg hover:bg-blue-600 hover:text-white transition-colors border border-blue-100 text-xs font-heading cursor-pointer"
                    >
                      <i className="fa-solid fa-circle-play mr-1.5"></i> Assistir Vídeo Explicativo
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* FASE 4 / SUBSEÇÃO: ENADE (QUIZ INTERATIVO COM AS 35 QUESTÕES) */}
            {jornadaStep === 'enade' && (
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden animate-fadeIn">
                {/* Header ENADE */}
                <div className="bg-gradient-to-r from-navy-950 via-navy-900 to-navy-800 text-white p-6 sm:p-8 relative overflow-hidden border-b-4 border-brand-orange">
                  <div className="absolute -right-6 -bottom-6 opacity-10 pointer-events-none">
                    <i className="fa-solid fa-graduation-cap text-[160px]"></i>
                  </div>
                  <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div>
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-orange/20 text-sky-300 border border-brand-orange/40 text-[10px] font-extrabold uppercase tracking-widest font-heading mb-2">
                        <i className="fa-solid fa-award text-brand-orange"></i> SUBSEÇÃO • ENADE
                      </span>
                      <h2 className="text-2xl sm:text-3xl font-black font-heading tracking-tight text-white uppercase">
                        QUIZ INTERATIVO COM QUESTÕES OFICIAIS DA PROVA ENADE 2022
                      </h2>
                      <p className="text-xs sm:text-sm text-slate-300 mt-2 max-w-2xl leading-relaxed font-semibold">
                        Teste aqui seus conhecimentos em diversas áreas de Gestão Comercial e Formação Geral.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="p-6 sm:p-8">
                  {/* Painel de Pontuação */}
                  <div className="mb-6 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-200">
                      <div>
                        <span className="text-[10px] font-extrabold uppercase tracking-widest text-brand-blue font-heading block">PAINEL DE DESEMPENHO</span>
                        <h4 className="font-extrabold text-navy-900 text-sm font-heading">Progresso Geral do Simulado</h4>
                      </div>
                      <div className="grid grid-cols-4 gap-2 sm:gap-4 items-center">
                        <div className="bg-white px-3 py-2 rounded-xl border border-slate-200 text-center min-w-[70px]">
                          <span className="text-[9px] font-bold text-slate-500 uppercase block font-heading">Respondidas</span>
                          <span className="text-xs sm:text-sm font-extrabold text-navy-900 font-heading">{totalAnswered} / 35</span>
                        </div>
                        <div className="bg-white px-3 py-2 rounded-xl border border-emerald-200 text-center min-w-[70px]">
                          <span className="text-[9px] font-bold text-emerald-600 uppercase block font-heading">Acertos</span>
                          <span className="text-xs sm:text-sm font-extrabold text-green-600 font-heading">{correctCount}</span>
                        </div>
                        <div className="bg-white px-3 py-2 rounded-xl border border-rose-200 text-center min-w-[70px]">
                          <span className="text-[9px] font-bold text-rose-500 uppercase block font-heading">Erros</span>
                          <span className="text-xs sm:text-sm font-extrabold text-red-500 font-heading">{wrongCount}</span>
                        </div>
                        <div className="text-center">
                          <button 
                            onClick={() => { setEnadeAnswers({}); setEnadeCurrentIndex(0); showToast('Simulado reiniciado com sucesso!'); }} 
                            className="px-2.5 py-2 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-[10px] font-bold text-slate-600 hover:text-brand-orange flex items-center justify-center gap-1 font-heading transition-colors w-full cursor-pointer" 
                            title="Limpar respostas e reiniciar"
                          >
                            <i className="fa-solid fa-arrow-rotate-left"></i> Reiniciar
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Filtros por Macro e Áreas */}
                    <div className="p-4 bg-white rounded-2xl border border-slate-200 space-y-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[10px] font-extrabold uppercase text-slate-400 tracking-wider font-heading mr-1 flex items-center gap-1">
                          <i className="fa-solid fa-layer-group text-[10px]"></i> Macro:
                        </span>
                        {[
                          { id: 'todas', label: 'Todas as Questões (35)' },
                          { id: 'Formação Geral', label: 'Formação Geral (1 a 8)' },
                          { id: 'Gestão Comercial', label: 'Gestão Comercial (9 a 35)' },
                        ].map(f => (
                          <button
                            key={f.id}
                            onClick={() => { setEnadeCategory(f.id); setEnadeCurrentIndex(0); }}
                            className={`px-3 py-1.5 rounded-xl text-xs font-bold font-heading transition-all border cursor-pointer ${
                              enadeCategory === f.id
                                ? 'bg-brand-blue text-white shadow-sm ring-2 ring-blue-300 border-blue-600'
                                : 'bg-slate-100 text-slate-700 hover:bg-slate-200 border-slate-200'
                            }`}
                          >
                            {f.label}
                          </button>
                        ))}
                      </div>

                      <div className="flex flex-wrap items-center gap-2 pt-2.5 border-t border-slate-100">
                        <span className="text-[10px] font-extrabold uppercase text-brand-orange tracking-wider font-heading mr-1 flex items-center gap-1">
                          <i className="fa-solid fa-filter text-[10px]"></i> Áreas:
                        </span>
                        {[
                          { id: 'Vendas', label: 'Vendas (5)', icon: 'fa-handshake text-amber-600' },
                          { id: 'Marketing', label: 'Marketing (5)', icon: 'fa-bullhorn text-sky-600' },
                          { id: 'Finanças', label: 'Finanças (6)', icon: 'fa-calculator text-emerald-600' },
                          { id: 'Logística', label: 'Logística (2)', icon: 'fa-truck-fast text-indigo-600' },
                          { id: 'Estratégia e Gestão', label: 'Estratégia e Gestão (9)', icon: 'fa-chess text-purple-600' },
                        ].map(area => (
                          <button
                            key={area.id}
                            onClick={() => { setEnadeCategory(area.id); setEnadeCurrentIndex(0); }}
                            className={`px-3 py-1.5 rounded-xl text-xs font-bold font-heading transition-all border flex items-center gap-1.5 cursor-pointer ${
                              enadeCategory === area.id
                                ? 'bg-brand-blue text-white shadow-sm ring-2 ring-blue-300 border-blue-600'
                                : 'bg-slate-100 text-slate-700 hover:bg-slate-200 border-slate-200'
                            }`}
                          >
                            <i className={`fa-solid ${area.icon} text-[10px]`}></i>
                            <span>{area.label}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Navegador de Questões (Dots) */}
                  <div className="mb-6">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-extrabold uppercase text-slate-500 tracking-wider font-heading flex items-center gap-1.5">
                        <i className="fa-solid fa-list-ol text-brand-blue"></i> Navegador de Questões
                      </span>
                      <span className="text-[11px] text-slate-400">Clique no número para ir direto à questão</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5 p-3 bg-slate-50 rounded-xl border border-slate-200">
                      {filteredEnadeQuestions.map((q, idx) => {
                        const ans = enadeAnswers[q.id];
                        let bgClass = "bg-white border-slate-300 text-slate-700 hover:border-brand-blue";
                        if (ans) {
                          bgClass = ans.isCorrect
                            ? "bg-emerald-600 text-white border-emerald-600 font-bold"
                            : "bg-rose-500 text-white border-rose-500 font-bold";
                        }
                        const activeRing = idx === enadeCurrentIndex ? "ring-2 ring-brand-blue ring-offset-2 scale-105 shadow-sm font-black" : "";

                        return (
                          <button
                            key={q.id}
                            onClick={() => setEnadeCurrentIndex(idx)}
                            className={`w-8 h-8 rounded-lg border text-xs flex items-center justify-center font-heading transition-all cursor-pointer ${bgClass} ${activeRing}`}
                            title={`Questão ${q.num}`}
                          >
                            {q.num}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Card da Questão Ativa */}
                  {currentEnadeQuestion && (
                    <div className="border border-slate-200 rounded-2xl p-6 sm:p-8 bg-slate-50/40">
                      {/* Topo do Card */}
                      <div className="flex flex-wrap items-center justify-between gap-3 mb-4 pb-3 border-b border-slate-200">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="px-2.5 py-1 rounded-lg bg-navy-900 text-white font-extrabold text-xs font-heading">
                            QUESTÃO {currentEnadeQuestion.num}
                          </span>
                          <span className="px-2.5 py-1 rounded-lg bg-blue-100 text-brand-blue font-bold text-[11px] font-heading">
                            {currentEnadeQuestion.category}
                          </span>
                          {currentEnadeQuestion.area && currentEnadeQuestion.area !== currentEnadeQuestion.category && (
                            <span className="px-2.5 py-1 rounded-lg bg-amber-50 text-amber-800 border border-amber-200 font-extrabold text-[11px] font-heading flex items-center gap-1.5">
                              <i className="fa-solid fa-layer-group text-amber-600 text-[10px]"></i> Área: {currentEnadeQuestion.area}
                            </span>
                          )}
                        </div>
                        <span className="text-xs font-extrabold text-slate-500 font-heading">
                          <i className="fa-solid fa-bookmark text-brand-orange mr-1"></i> {currentEnadeQuestion.theme}
                        </span>
                      </div>

                      {/* Enunciado e Contexto */}
                      <div className="mb-6 space-y-4">
                        {currentEnadeQuestion.context && (
                          <div className="space-y-3">
                            {currentEnadeQuestion.context.split('\n\n').filter(Boolean).map((p, pIdx) => (
                              <p key={pIdx} className="text-slate-800 text-xs sm:text-sm leading-relaxed">
                                {p.replace(/\n/g, ' ')}
                              </p>
                            ))}
                          </div>
                        )}

                        {currentEnadeQuestion.reference && (
                          <div className="p-2.5 sm:p-3 bg-slate-100/90 rounded-xl border border-slate-200/90 text-[11px] sm:text-xs text-slate-500 italic flex items-start gap-2.5">
                            <i className="fa-solid fa-book-bookmark text-slate-400 mt-0.5 shrink-0 text-xs"></i>
                            <span className="leading-relaxed">
                              <strong className="not-italic text-slate-600 font-semibold">Fonte / Referência:</strong> {currentEnadeQuestion.reference}
                            </span>
                          </div>
                        )}

                        {/* Suporte visual / Tabela / Figura */}
                        {currentEnadeQuestion.support && (
                          <div 
                            className="my-3" 
                            dangerouslySetInnerHTML={{ __html: currentEnadeQuestion.support }} 
                          />
                        )}

                        {/* Lead / Frase introdutória das afirmações */}
                        {currentEnadeQuestion.lead && (
                          <div className="p-3 sm:p-3.5 bg-blue-50/60 rounded-xl border border-blue-100 text-xs sm:text-sm text-navy-950 font-medium leading-relaxed flex items-start gap-2.5">
                            <i className="fa-solid fa-arrow-right text-brand-blue text-xs mt-1 shrink-0"></i>
                            <span className="whitespace-pre-line">{currentEnadeQuestion.lead}</span>
                          </div>
                        )}

                        {/* Afirmativas I, II, III... */}
                        {currentEnadeQuestion.assertions && currentEnadeQuestion.assertions.length > 0 && (
                          <div className="space-y-2.5 my-4">
                            {currentEnadeQuestion.assertions.map((a, aIdx) => (
                              a.num === 'PORQUE' ? (
                                <div key={`porque-${aIdx}`} className="flex justify-center my-2">
                                  <span className="px-4 py-1 rounded-full bg-amber-100 text-amber-900 border border-amber-300 font-extrabold text-[11px] tracking-widest uppercase font-heading shadow-2xs">
                                    PORQUE
                                  </span>
                                </div>
                              ) : (
                                <div key={a.num} className="p-3.5 bg-white rounded-xl border border-slate-200 shadow-2xs flex items-start gap-3">
                                  <span className="w-6 h-6 rounded-md bg-navy-900 text-white font-extrabold text-xs flex items-center justify-center shrink-0 font-heading">
                                    {a.num}
                                  </span>
                                  <p className="text-xs sm:text-sm text-slate-700 leading-relaxed font-medium pt-0.5">
                                    {a.text}
                                  </p>
                                </div>
                              )
                            ))}
                          </div>
                        )}

                        {/* Comando */}
                        {currentEnadeQuestion.command && (
                          <div className="p-3 rounded-xl bg-blue-50/90 text-navy-900 font-extrabold text-xs sm:text-sm flex items-center gap-2 border border-blue-200/80 font-heading">
                            <i className="fa-solid fa-circle-question text-brand-blue text-sm"></i>
                            <span>{currentEnadeQuestion.command}</span>
                          </div>
                        )}
                      </div>

                      {/* Opções A, B, C, D, E */}
                      <div className="space-y-3">
                        {['A', 'B', 'C', 'D', 'E'].map(letter => {
                          const optText = (currentEnadeQuestion.options as Record<string, string>)[letter];
                          if (!optText) return null;
                          const ans = enadeAnswers[currentEnadeQuestion.id];
                          const hasAnswered = !!ans;
                          const isCorrectLetter = letter === currentEnadeQuestion.answer;
                          const isChosen = ans?.chosen === letter;

                          let optionStyle = "border-slate-200 bg-white hover:border-brand-blue hover:bg-blue-50/40 text-slate-700 cursor-pointer";
                          let statusBadge = null;

                          if (hasAnswered) {
                            if (isCorrectLetter) {
                              optionStyle = "border-emerald-500 bg-emerald-50 text-emerald-950 font-semibold ring-1 ring-emerald-400";
                              statusBadge = (
                                <span className="ml-auto text-[11px] font-bold text-emerald-700 bg-emerald-100 px-2.5 py-0.5 rounded-full flex items-center gap-1 font-heading">
                                  <i className="fa-solid fa-check"></i> Gabarito Oficial
                                </span>
                              );
                            } else if (isChosen && !ans.isCorrect) {
                              optionStyle = "border-rose-400 bg-rose-50 text-rose-950 font-semibold ring-1 ring-rose-400";
                              statusBadge = (
                                <span className="ml-auto text-[11px] font-bold text-rose-700 bg-rose-100 px-2.5 py-0.5 rounded-full flex items-center gap-1 font-heading">
                                  <i className="fa-solid fa-xmark"></i> Sua Escolha
                                </span>
                              );
                            } else {
                              optionStyle = "border-slate-200 bg-slate-50/60 text-slate-400 opacity-70 cursor-default";
                            }
                          }

                          return (
                            <div
                              key={letter}
                              onClick={() => !hasAnswered && handleEnadeAnswer(currentEnadeQuestion.id, letter)}
                              className={`p-3.5 sm:p-4 rounded-xl border-2 ${optionStyle} transition-all flex items-start gap-3 group`}
                            >
                              <span className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 font-heading ${
                                isCorrectLetter && hasAnswered
                                  ? 'bg-emerald-600 text-white'
                                  : isChosen
                                  ? 'bg-rose-500 text-white'
                                  : 'bg-slate-100 text-navy-900 group-hover:bg-brand-blue group-hover:text-white transition-colors'
                              }`}>
                                {letter}
                              </span>
                              <div className="flex-1 text-xs sm:text-sm leading-relaxed pt-0.5">
                                {optText}
                              </div>
                              {statusBadge}
                            </div>
                          );
                        })}
                      </div>

                      {/* Caixa de Justificativa / Comentário quando respondida */}
                      {enadeAnswers[currentEnadeQuestion.id] && (
                        <div className={`mt-6 p-4 sm:p-5 rounded-xl border animate-fadeIn ${
                          enadeAnswers[currentEnadeQuestion.id].isCorrect
                            ? 'bg-emerald-50/80 border-emerald-200 text-emerald-950'
                            : 'bg-amber-50/80 border-amber-200 text-amber-950'
                        }`}>
                          <div className={`flex items-center gap-2 mb-2 font-heading font-extrabold text-xs sm:text-sm ${
                            enadeAnswers[currentEnadeQuestion.id].isCorrect ? 'text-emerald-800' : 'text-amber-800'
                          }`}>
                            <i className={`fa-solid ${enadeAnswers[currentEnadeQuestion.id].isCorrect ? 'fa-circle-check text-emerald-600' : 'fa-circle-info text-amber-600'}`}></i>
                            <span>
                              {enadeAnswers[currentEnadeQuestion.id].isCorrect ? 'Parabéns, você acertou!' : 'Atenção ao Gabarito Oficial:'} Alternativa Correta: {currentEnadeQuestion.answer}
                            </span>
                          </div>
                          <p className="text-xs sm:text-sm leading-relaxed">{currentEnadeQuestion.explanation}</p>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Controles de Navegação Anterior / Próxima */}
                  <div className="flex items-center justify-between mt-6 pt-4 border-t border-slate-200">
                    <button
                      onClick={() => setEnadeCurrentIndex(i => Math.max(0, i - 1))}
                      disabled={enadeCurrentIndex === 0}
                      className="px-5 py-2.5 rounded-xl border border-slate-300 hover:bg-slate-100 disabled:opacity-40 text-slate-700 font-bold text-xs font-heading flex items-center gap-2 transition-all cursor-pointer"
                    >
                      <i className="fa-solid fa-arrow-left"></i> Questão Anterior
                    </button>
                    <span className="text-xs font-bold text-slate-600 font-heading hidden sm:inline">
                      Questão {enadeCurrentIndex + 1} de {filteredEnadeQuestions.length} (Oficial {currentEnadeQuestion?.num})
                    </span>
                    <button
                      onClick={() => setEnadeCurrentIndex(i => Math.min(filteredEnadeQuestions.length - 1, i + 1))}
                      disabled={enadeCurrentIndex === filteredEnadeQuestions.length - 1}
                      className="px-5 py-2.5 rounded-xl bg-brand-blue hover:bg-navy-900 disabled:opacity-40 text-white font-bold text-xs font-heading flex items-center gap-2 transition-all shadow-sm cursor-pointer"
                    >
                      Próxima Questão <i className="fa-solid fa-arrow-right"></i>
                    </button>
                  </div>
                </div>

                {/* DIVISOR DE TRANSIÇÃO PARA ENADE 2025 */}
                <div className="mt-12 pt-8 border-t-2 border-dashed border-slate-300">
                  {/* Header ENADE 2025 */}
                  <div className="bg-gradient-to-r from-navy-950 via-navy-900 to-indigo-950 text-white p-6 sm:p-8 rounded-2xl relative overflow-hidden border-b-4 border-brand-orange shadow-md mb-8">
                    <div className="absolute -right-6 -bottom-6 opacity-10 pointer-events-none">
                      <i className="fa-solid fa-graduation-cap text-[160px]"></i>
                    </div>
                    <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                      <div>
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-orange/20 text-sky-300 border border-brand-orange/40 text-[10px] font-extrabold uppercase tracking-widest font-heading mb-2">
                          <i className="fa-solid fa-award text-brand-orange"></i> SUBSEÇÃO • ENADE 2025
                        </span>
                        <h2 className="text-2xl sm:text-3xl font-black font-heading tracking-tight text-white uppercase">
                          QUIZ INTERATIVO COM QUESTÕES OFICIAIS DA PROVA ENADE 2025
                        </h2>
                        <p className="text-xs sm:text-sm text-slate-300 mt-2 max-w-2xl leading-relaxed font-semibold">
                          Teste aqui seus conhecimentos com a edição mais recente do Enade para o curso de Gestão Comercial (45 questões oficiais).
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Painel de Pontuação 2025 */}
                  <div className="mb-6 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-200">
                      <div>
                        <span className="text-[10px] font-extrabold uppercase tracking-widest text-brand-blue font-heading block">PAINEL DE DESEMPENHO • ENADE 2025</span>
                        <h4 className="font-extrabold text-navy-900 text-sm font-heading">Progresso do Simulado 2025</h4>
                      </div>
                      <div className="grid grid-cols-4 gap-2 sm:gap-4 items-center">
                        <div className="bg-white px-3 py-2 rounded-xl border border-slate-200 text-center min-w-[70px]">
                          <span className="text-[9px] font-bold text-slate-500 uppercase block font-heading">Respondidas</span>
                          <span className="text-xs sm:text-sm font-extrabold text-navy-900 font-heading">{total2025Answered} / 45</span>
                        </div>
                        <div className="bg-white px-3 py-2 rounded-xl border border-emerald-200 text-center min-w-[70px]">
                          <span className="text-[9px] font-bold text-emerald-600 uppercase block font-heading">Acertos</span>
                          <span className="text-xs sm:text-sm font-extrabold text-green-600 font-heading">{correct2025Count}</span>
                        </div>
                        <div className="bg-white px-3 py-2 rounded-xl border border-rose-200 text-center min-w-[70px]">
                          <span className="text-[9px] font-bold text-rose-500 uppercase block font-heading">Erros</span>
                          <span className="text-xs sm:text-sm font-extrabold text-red-500 font-heading">{wrong2025Count}</span>
                        </div>
                        <div className="text-center">
                          <button 
                            onClick={() => { setEnade2025Answers({}); setEnade2025CurrentIndex(0); showToast('Simulado Enade 2025 reiniciado com sucesso!'); }} 
                            className="px-2.5 py-2 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-[10px] font-bold text-slate-600 hover:text-brand-orange flex items-center justify-center gap-1 font-heading transition-colors w-full cursor-pointer" 
                            title="Limpar respostas e reiniciar simulado 2025"
                          >
                            <i className="fa-solid fa-arrow-rotate-left"></i> Reiniciar
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Filtros por Macro e Áreas 2025 */}
                    <div className="p-4 bg-white rounded-2xl border border-slate-200 space-y-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[10px] font-extrabold uppercase text-slate-400 tracking-wider font-heading mr-1 flex items-center gap-1">
                          <i className="fa-solid fa-layer-group text-[10px]"></i> Macro:
                        </span>
                        {[
                          { id: 'todas', label: 'Todas as Questões (45)' },
                          { id: 'Formação Geral', label: 'Formação Geral (1 a 15)' },
                          { id: 'Gestão Comercial', label: 'Gestão Comercial (16 a 45)' },
                        ].map(f => (
                          <button
                            key={f.id}
                            onClick={() => { setEnade2025Category(f.id); setEnade2025CurrentIndex(0); }}
                            className={`px-3 py-1.5 rounded-xl text-xs font-bold font-heading transition-all border cursor-pointer ${
                              enade2025Category === f.id
                                ? 'bg-brand-blue text-white shadow-sm ring-2 ring-blue-300 border-blue-600'
                                : 'bg-slate-100 text-slate-700 hover:bg-slate-200 border-slate-200'
                            }`}
                          >
                            {f.label}
                          </button>
                        ))}
                      </div>

                      <div className="flex flex-wrap items-center gap-2 pt-2.5 border-t border-slate-100">
                        <span className="text-[10px] font-extrabold uppercase text-brand-orange tracking-wider font-heading mr-1 flex items-center gap-1">
                          <i className="fa-solid fa-filter text-[10px]"></i> Áreas:
                        </span>
                        {[
                          { id: 'Vendas', label: 'Vendas (7)', icon: 'fa-handshake text-amber-600' },
                          { id: 'Marketing', label: 'Marketing (6)', icon: 'fa-bullhorn text-sky-600' },
                          { id: 'Finanças', label: 'Finanças (4)', icon: 'fa-calculator text-emerald-600' },
                          { id: 'Logística', label: 'Logística (2)', icon: 'fa-truck-fast text-indigo-600' },
                          { id: 'Estratégia e Gestão', label: 'Estratégia e Gestão (11)', icon: 'fa-chess text-purple-600' },
                        ].map(area => (
                          <button
                            key={area.id}
                            onClick={() => { setEnade2025Category(area.id); setEnade2025CurrentIndex(0); }}
                            className={`px-3 py-1.5 rounded-xl text-xs font-bold font-heading transition-all border flex items-center gap-1.5 cursor-pointer ${
                              enade2025Category === area.id
                                ? 'bg-brand-blue text-white shadow-sm ring-2 ring-blue-300 border-blue-600'
                                : 'bg-slate-100 text-slate-700 hover:bg-slate-200 border-slate-200'
                            }`}
                          >
                            <i className={`fa-solid ${area.icon} text-[10px]`}></i>
                            <span>{area.label}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Navegador de Questões (Dots) 2025 */}
                  <div className="mb-6">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-extrabold uppercase text-slate-500 tracking-wider font-heading flex items-center gap-1.5">
                        <i className="fa-solid fa-list-ol text-brand-blue"></i> Navegador de Questões • ENADE 2025
                      </span>
                      <span className="text-[11px] text-slate-400">Clique no número para ir direto à questão</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5 p-3 bg-slate-50 rounded-xl border border-slate-200">
                      {filteredEnade2025Questions.map((q, idx) => {
                        const ans = enade2025Answers[q.id];
                        let bgClass = "bg-white border-slate-300 text-slate-700 hover:border-brand-blue";
                        if (ans) {
                          bgClass = ans.isCorrect
                            ? "bg-emerald-600 text-white border-emerald-600 font-bold"
                            : "bg-rose-500 text-white border-rose-500 font-bold";
                        }
                        const activeRing = idx === enade2025CurrentIndex ? "ring-2 ring-brand-blue ring-offset-2 scale-105 shadow-sm font-black" : "";

                        return (
                          <button
                            key={q.id}
                            onClick={() => setEnade2025CurrentIndex(idx)}
                            className={`w-8 h-8 rounded-lg border text-xs flex items-center justify-center font-heading transition-all cursor-pointer ${bgClass} ${activeRing}`}
                            title={`Questão ${q.num}`}
                          >
                            {q.num}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Card da Questão Ativa 2025 */}
                  {currentEnade2025Question && (
                    <div className="bg-slate-50/70 p-6 sm:p-7 rounded-2xl border border-slate-200 shadow-sm space-y-6">
                      {/* Topo da Questão */}
                      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200">
                        <div className="flex items-center gap-2">
                          <span className="w-8 h-8 rounded-lg bg-navy-900 text-white font-extrabold text-xs flex items-center justify-center font-heading">
                            {currentEnade2025Question.num}
                          </span>
                          <div>
                            <span className="text-[10px] font-extrabold uppercase tracking-wider text-brand-blue font-heading block">
                              {currentEnade2025Question.category} • {currentEnade2025Question.area}
                            </span>
                            <h3 className="font-extrabold text-navy-900 text-base font-heading">
                              {currentEnade2025Question.theme}
                            </h3>
                          </div>
                        </div>
                        <span className="text-[11px] font-semibold text-slate-500 bg-white px-3 py-1 rounded-full border border-slate-200">
                          Questão {enade2025CurrentIndex + 1} de {filteredEnade2025Questions.length}
                        </span>
                      </div>

                      {/* Texto Contextual */}
                      {currentEnade2025Question.context && (
                        <div className="p-4 bg-white rounded-xl border border-slate-200 text-xs sm:text-sm text-slate-700 leading-relaxed font-sans whitespace-pre-line">
                          {currentEnade2025Question.context}
                        </div>
                      )}

                      {/* Referência */}
                      {currentEnade2025Question.reference && (
                        <p className="text-[11px] text-slate-500 italic">
                          Fonte / Referência: {currentEnade2025Question.reference}
                        </p>
                      )}

                      {/* Suporte visual / imagens / tabelas se houver */}
                      {currentEnade2025Question.support && (
                        <div dangerouslySetInnerHTML={{ __html: currentEnade2025Question.support }} />
                      )}

                      {/* Lead */}
                      {currentEnade2025Question.lead && (
                        <p className="text-xs sm:text-sm font-semibold text-slate-800 whitespace-pre-line">
                          {currentEnade2025Question.lead}
                        </p>
                      )}

                      {/* Asserções I, II, III... se houver */}
                      {currentEnade2025Question.assertions && currentEnade2025Question.assertions.length > 0 && (
                        <div className="space-y-2 p-4 bg-white rounded-xl border border-slate-200">
                          {currentEnade2025Question.assertions.map((a, aIdx) => (
                            <div key={aIdx} className="text-xs sm:text-sm text-slate-700 flex items-start gap-2.5 leading-relaxed">
                              <span className="font-bold text-navy-900 shrink-0 font-heading">{a.num}.</span>
                              <span>{a.text}</span>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Comando da Questão */}
                      {currentEnade2025Question.command && (
                        <div className="p-3.5 bg-blue-50/70 border-l-4 border-brand-blue rounded-r-xl text-xs sm:text-sm font-bold text-navy-950 font-heading">
                          {currentEnade2025Question.command}
                        </div>
                      )}

                      {/* Alternativas de Resposta A, B, C, D */}
                      <div className="space-y-2.5">
                        {Object.entries(currentEnade2025Question.options).map(([letter, optText]) => {
                          const ans = enade2025Answers[currentEnade2025Question.id];
                          const hasAnswered = !!ans;
                          const isCorrectLetter = letter === currentEnade2025Question.answer;
                          const isChosen = ans?.chosen === letter;

                          let optionStyle = "border-slate-200 bg-white hover:border-brand-blue hover:bg-blue-50/40 text-slate-700 cursor-pointer";
                          let statusBadge = null;

                          if (hasAnswered) {
                            if (isCorrectLetter) {
                              optionStyle = "border-emerald-500 bg-emerald-50 text-emerald-950 font-semibold ring-1 ring-emerald-400";
                              statusBadge = (
                                <span className="ml-auto text-[11px] font-bold text-emerald-700 bg-emerald-100 px-2.5 py-0.5 rounded-full flex items-center gap-1 font-heading">
                                  <i className="fa-solid fa-check"></i> Gabarito Oficial
                                </span>
                              );
                            } else if (isChosen && !ans.isCorrect) {
                              optionStyle = "border-rose-400 bg-rose-50 text-rose-950 font-semibold ring-1 ring-rose-400";
                              statusBadge = (
                                <span className="ml-auto text-[11px] font-bold text-rose-700 bg-rose-100 px-2.5 py-0.5 rounded-full flex items-center gap-1 font-heading">
                                  <i className="fa-solid fa-xmark"></i> Sua Escolha
                                </span>
                              );
                            } else {
                              optionStyle = "border-slate-200 bg-slate-50/60 text-slate-400 opacity-70 cursor-default";
                            }
                          }

                          return (
                            <div
                              key={letter}
                              onClick={() => !hasAnswered && handleEnade2025Answer(currentEnade2025Question.id, letter)}
                              className={`p-3.5 sm:p-4 rounded-xl border-2 ${optionStyle} transition-all flex items-start gap-3 group`}
                            >
                              <span className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 font-heading ${
                                isCorrectLetter && hasAnswered
                                  ? 'bg-emerald-600 text-white'
                                  : isChosen
                                  ? 'bg-rose-500 text-white'
                                  : 'bg-slate-100 text-navy-900 group-hover:bg-brand-blue group-hover:text-white transition-colors'
                              }`}>
                                {letter}
                              </span>
                              <div className="flex-1 text-xs sm:text-sm leading-relaxed pt-0.5">
                                {optText}
                              </div>
                              {statusBadge}
                            </div>
                          );
                        })}
                      </div>

                      {/* Caixa de Justificativa / Comentário quando respondida */}
                      {enade2025Answers[currentEnade2025Question.id] && (
                        <div className={`mt-6 p-4 sm:p-5 rounded-xl border animate-fadeIn ${
                          enade2025Answers[currentEnade2025Question.id].isCorrect
                            ? 'bg-emerald-50/80 border-emerald-200 text-emerald-950'
                            : 'bg-amber-50/80 border-amber-200 text-amber-950'
                        }`}>
                          <div className={`flex items-center gap-2 mb-2 font-heading font-extrabold text-xs sm:text-sm ${
                            enade2025Answers[currentEnade2025Question.id].isCorrect ? 'text-emerald-800' : 'text-amber-800'
                          }`}>
                            <i className={`fa-solid ${enade2025Answers[currentEnade2025Question.id].isCorrect ? 'fa-circle-check text-emerald-600' : 'fa-circle-info text-amber-600'}`}></i>
                            <span>
                              {enade2025Answers[currentEnade2025Question.id].isCorrect ? 'Parabéns, você acertou!' : 'Atenção ao Gabarito Oficial:'} Alternativa Correta: {currentEnade2025Question.answer}
                            </span>
                          </div>
                          <p className="text-xs sm:text-sm leading-relaxed">{currentEnade2025Question.explanation}</p>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Controles de Navegação Anterior / Próxima 2025 */}
                  <div className="flex items-center justify-between mt-6 pt-4 border-t border-slate-200">
                    <button
                      onClick={() => setEnade2025CurrentIndex(i => Math.max(0, i - 1))}
                      disabled={enade2025CurrentIndex === 0}
                      className="px-5 py-2.5 rounded-xl border border-slate-300 hover:bg-slate-100 disabled:opacity-40 text-slate-700 font-bold text-xs font-heading flex items-center gap-2 transition-all cursor-pointer"
                    >
                      <i className="fa-solid fa-arrow-left"></i> Questão Anterior
                    </button>
                    <span className="text-xs font-bold text-slate-600 font-heading hidden sm:inline">
                      Questão {enade2025CurrentIndex + 1} de {filteredEnade2025Questions.length} (Oficial {currentEnade2025Question?.num})
                    </span>
                    <button
                      onClick={() => setEnade2025CurrentIndex(i => Math.min(filteredEnade2025Questions.length - 1, i + 1))}
                      disabled={enade2025CurrentIndex === filteredEnade2025Questions.length - 1}
                      className="px-5 py-2.5 rounded-xl bg-brand-blue hover:bg-navy-900 disabled:opacity-40 text-white font-bold text-xs font-heading flex items-center gap-2 transition-all shadow-sm cursor-pointer"
                    >
                      Próxima Questão <i className="fa-solid fa-arrow-right"></i>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* FASE 5: MERCADO DE TRABALHO & CARREIRA */}
            {jornadaStep === 4 && (
              <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm animate-fadeIn">
                <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-200">
                  <div>
                    <span className="text-[10px] font-extrabold text-brand-orange uppercase font-heading flex items-center gap-1.5">
                      <i className="fa-solid fa-graduation-cap"></i> RÉGUA DA JORNADA • FASE 5
                    </span>
                    <h3 className="text-xl font-extrabold text-navy-900 font-heading">Mercado de Trabalho e Carreira</h3>
                  </div>
                  <span className="text-xs bg-orange-50 text-brand-orange px-3 py-1 rounded-full font-bold">Conclusão & Transição</span>
                </div>
                <p className="text-slate-600 text-xs sm:text-sm leading-relaxed mb-6">
                  Chegando ao final da régua acadêmica, o estudante consolida seu portfólio de projetos, aprimora suas competências e prepara-se para posições de destaque e liderança no setor de Gestão Comercial.
                </p>
                
                {/* Orientações complementares de Carreira (Reposicionado na parte superior) */}
                <div className="space-y-4 mb-10">
                  <h4 className="text-sm font-extrabold text-navy-900 uppercase tracking-wider font-heading flex items-center gap-2">
                    <i className="fa-solid fa-compass text-brand-blue"></i> Orientações Complementares de Carreira
                  </h4>

                  {carreiraSubpage === 'main' && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                      {/* Card DEPOIMENTOS */}
                      <div 
                        onClick={() => setCarreiraSubpage('depoimentos')}
                        className="bg-slate-50 hover:bg-blue-50/50 p-6 rounded-2xl border-2 border-slate-200/80 hover:border-brand-blue card-hover cursor-pointer flex flex-col justify-between group transition-all"
                      >
                        <div>
                          <div className="flex items-center justify-between mb-3">
                            <div className="w-12 h-12 rounded-xl bg-brand-blue text-white flex items-center justify-center text-xl shadow-md group-hover:scale-110 transition-transform">
                              <i className="fa-solid fa-comments"></i>
                            </div>
                            <span className="text-[10px] font-extrabold text-brand-blue bg-blue-50 border border-blue-200/60 px-2.5 py-1 rounded-full uppercase font-heading flex items-center gap-1">
                              <i className="fa-solid fa-microphone-lines"></i> 3 Conteúdos
                            </span>
                          </div>
                          <h4 className="font-bold text-navy-900 text-sm sm:text-base font-heading mb-1.5 group-hover:text-brand-blue transition-colors">
                            DEPOIMENTOS
                          </h4>
                          <p className="text-xs text-slate-600 leading-relaxed mb-4">
                            Este espaço reúne entrevistas e histórias de alguns de nossos ex-alunos, destacando o impacto real que a formação acadêmica teve em suas vidas e carreiras profissionais. O objetivo é fortalecer a conexão com a nossa comunidade acadêmica, inspirar os atuais estudantes, mostrando caminhos possíveis após a graduação.
                          </p>
                        </div>
                        <span className="inline-flex items-center text-brand-blue text-xs font-bold gap-2 font-heading pt-3 border-t border-slate-200/60">
                          ACESSAR PÁGINA DEDICADA <i className="fa-solid fa-arrow-right group-hover:translate-x-1 transition-transform"></i>
                        </span>
                      </div>

                      {/* Card REMUNERAÇÃO */}
                      <div 
                        onClick={() => setCarreiraSubpage('remuneracao')}
                        className="bg-slate-50 hover:bg-emerald-50/50 p-6 rounded-2xl border-2 border-slate-200/80 hover:border-emerald-600 card-hover cursor-pointer flex flex-col justify-between group transition-all"
                      >
                        <div>
                          <div className="flex items-center justify-between mb-3">
                            <div className="w-12 h-12 rounded-xl bg-emerald-600 text-white flex items-center justify-center text-xl shadow-md group-hover:scale-110 transition-transform">
                              <i className="fa-solid fa-money-bill-trend-up"></i>
                            </div>
                            <span className="text-[10px] font-extrabold text-emerald-700 bg-emerald-50 border border-emerald-200/60 px-2.5 py-1 rounded-full uppercase font-heading">
                              Panorama
                            </span>
                          </div>
                          <h4 className="font-bold text-navy-900 text-sm sm:text-base font-heading mb-1.5 group-hover:text-emerald-700 transition-colors">
                            REMUNERAÇÃO
                          </h4>
                          <p className="text-xs text-slate-600 leading-relaxed mb-4">
                            Pesquisas salariais atualizadas, média de mercado e projeções de ganhos e comissões no setor comercial.
                          </p>
                        </div>
                        <span className="inline-flex items-center text-emerald-600 text-xs font-bold gap-2 font-heading pt-3 border-t border-slate-200/60">
                          ACESSAR PÁGINA DEDICADA <i className="fa-solid fa-arrow-right group-hover:translate-x-1 transition-transform"></i>
                        </span>
                      </div>

                      {/* Card FORMAÇÃO CONTINUADA */}
                      <div 
                        onClick={() => setCarreiraSubpage('formacao')}
                        className="bg-slate-50 hover:bg-purple-50/50 p-6 rounded-2xl border-2 border-slate-200/80 hover:border-purple-600 card-hover cursor-pointer flex flex-col justify-between group transition-all"
                      >
                        <div>
                          <div className="flex items-center justify-between mb-3">
                            <div className="w-12 h-12 rounded-xl bg-purple-600 text-white flex items-center justify-center text-xl shadow-md group-hover:scale-110 transition-transform">
                              <i className="fa-solid fa-graduation-cap"></i>
                            </div>
                            <span className="text-[10px] font-extrabold text-purple-700 bg-purple-50 border border-purple-200/60 px-2.5 py-1 rounded-full uppercase font-heading">
                              Especialização
                            </span>
                          </div>
                          <h4 className="font-bold text-navy-900 text-sm sm:text-base font-heading mb-1.5 group-hover:text-purple-700 transition-colors">
                            FORMAÇÃO CONTINUADA
                          </h4>
                          <p className="text-xs text-slate-600 leading-relaxed mb-4">
                            Recomendações de cursos de MBA, especialização, pós-graduação e certificações executivas.
                          </p>
                        </div>
                        <span className="inline-flex items-center text-purple-600 text-xs font-bold gap-2 font-heading pt-3 border-t border-slate-200/60">
                          ACESSAR PÁGINA DEDICADA <i className="fa-solid fa-arrow-right group-hover:translate-x-1 transition-transform"></i>
                        </span>
                      </div>

                      {/* Card DESENVOLVIMENTO & CARREIRA */}
                      <div 
                        onClick={() => setCarreiraSubpage('desenvolvimento')}
                        className="bg-slate-50 hover:bg-orange-50/50 p-6 rounded-2xl border-2 border-slate-200/80 hover:border-brand-orange card-hover cursor-pointer flex flex-col justify-between group transition-all"
                      >
                        <div>
                          <div className="flex items-center justify-between mb-3">
                            <div className="w-12 h-12 rounded-xl bg-brand-orange text-white flex items-center justify-center text-xl shadow-md group-hover:scale-110 transition-transform">
                              <i className="fa-solid fa-briefcase"></i>
                            </div>
                            <span className="text-[10px] font-extrabold text-brand-orange bg-orange-50 border border-orange-200/60 px-2.5 py-1 rounded-full uppercase font-heading">
                              VI Emagecon
                            </span>
                          </div>
                          <h4 className="font-bold text-navy-900 text-sm sm:text-base font-heading mb-1.5 group-hover:text-brand-orange transition-colors">
                            DESENVOLVIMENTO & CARREIRA
                          </h4>
                          <p className="text-xs text-slate-600 leading-relaxed mb-4">
                            Palestra magna com Isabela Dias Neves sobre processos seletivos e E-book oficial de apoio para folhear e baixar em PDF.
                          </p>
                        </div>
                        <span className="inline-flex items-center text-brand-orange text-xs font-bold gap-2 font-heading pt-3 border-t border-slate-200/60">
                          ACESSAR PÁGINA DEDICADA <i className="fa-solid fa-arrow-right group-hover:translate-x-1 transition-transform"></i>
                        </span>
                      </div>
                    </div>
                  )}

                  {/* PÁGINA DEDICADA: DEPOIMENTOS (3 CONTEÚDOS LADO A LADO) */}
                  {carreiraSubpage === 'depoimentos' && (
                    <div className="bg-slate-50 p-6 sm:p-8 rounded-2xl border-2 border-brand-blue/30 shadow-sm animate-fadeIn">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-200">
                        <button
                          onClick={() => setCarreiraSubpage('main')}
                          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-700 text-xs font-bold font-heading border border-slate-200 transition-all shadow-2xs hover:shadow-xs cursor-pointer self-start"
                        >
                          <i className="fa-solid fa-arrow-left"></i> Voltar para Orientações de Carreira
                        </button>
                        <span className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-brand-blue bg-blue-50 border border-blue-200/60 px-3 py-1 rounded-full font-heading self-start sm:self-auto">
                          <i className="fa-solid fa-users"></i> Egressos UniCesumar
                        </span>
                      </div>

                      <div className="mb-6">
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-brand-orange font-heading flex items-center gap-1.5 mb-1">
                          <i className="fa-solid fa-comments"></i> PÁGINA DEDICADA • JORNADA ACADÊMICA
                        </span>
                        <h3 className="text-2xl font-black text-navy-900 font-heading">
                          DEPOIMENTOS
                        </h3>
                        <p className="text-xs sm:text-sm text-slate-600 mt-2 font-medium leading-relaxed max-w-4xl">
                          Este espaço reúne entrevistas e histórias de alguns de nossos ex-alunos, destacando o impacto real que a formação acadêmica teve em suas vidas e carreiras profissionais. O objetivo é fortalecer a conexão com a nossa comunidade acadêmica, inspirar os atuais estudantes, mostrando caminhos possíveis após a graduação.
                        </p>
                      </div>

                      {/* Grade dos 3 conteúdos alinhados lado a lado */}
                      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
                        
                        {/* Conteúdo 1: Camila Emile (Vídeo) */}
                        <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-2xs flex flex-col justify-between">
                          <div>
                            <div className="flex items-center justify-between gap-2 mb-3">
                              <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-red-50 text-red-600 border border-red-200/60 font-heading flex items-center gap-1.5">
                                <i className="fa-brands fa-youtube"></i> Entrevista em Vídeo
                              </span>
                              <span className="text-[10px] text-slate-400 font-semibold">Ex-aluna EAD</span>
                            </div>
                            <h4 className="font-black text-navy-900 text-base font-heading mb-0.5">
                              Camila Emile
                            </h4>
                            <p className="text-[11px] font-semibold text-brand-blue mb-4">
                              Tecnologia em Marketing • Egressa
                            </p>

                            <div className="w-full rounded-xl overflow-hidden shadow-sm border border-slate-200 bg-black aspect-video relative mb-4">
                              <iframe 
                                src="https://www.youtube-nocookie.com/embed/WZFONijCBF4" 
                                title="Depoimento: Entrevista com Camila Emile" 
                                frameBorder="0" 
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" 
                                referrerPolicy="strict-origin-when-cross-origin" 
                                allowFullScreen 
                                className="w-full h-full absolute inset-0"
                              />
                            </div>

                            <div className="text-xs text-slate-700 leading-relaxed space-y-3 bg-slate-50 p-4 rounded-xl border border-slate-100">
                              <p>
                                Nesse projeto, faremos entrevistas com nossos ex-alunos, para destacar o impacto que a formação acadêmica teve em suas vidas e carreiras profissionais. Buscamos com isso fortalecer a conexão com a nossa comunidade acadêmica e inspirar os atuais estudantes ao demonstrar os caminhos possíveis após a graduação.
                              </p>
                              <p className="font-semibold text-navy-900">
                                No episódio de hoje, batemos um papo muito enriquecedor com Camila Emile, egressa do curso de Tecnologia em Marketing.
                              </p>
                            </div>
                          </div>
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-heading block mt-4 pt-3 border-t border-slate-100">
                            Episódio 01 • Vídeo EAD
                          </span>
                        </div>

                        {/* Conteúdo 2: Antonio Vermecha Lopes Junior (Spotify Podcast) */}
                        <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-2xs flex flex-col justify-between">
                          <div>
                            <div className="flex items-center justify-between gap-2 mb-3">
                              <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-emerald-50 text-emerald-700 border border-emerald-200/60 font-heading flex items-center gap-1.5">
                                <i className="fa-brands fa-spotify text-green-600"></i> Podcast • Spotify
                              </span>
                              <span className="text-[10px] text-slate-400 font-semibold">Logística no Ar</span>
                            </div>
                            <h4 className="font-black text-navy-900 text-base font-heading mb-0.5">
                              Antonio Vermecha Lopes Junior
                            </h4>
                            <p className="text-[11px] font-semibold text-emerald-700 mb-4">
                              Egresso em Foco | Logística no Ar
                            </p>

                            <div className="w-full rounded-xl overflow-hidden shadow-sm mb-4">
                              <iframe 
                                data-testid="embed-iframe" 
                                style={{ borderRadius: '12px' }} 
                                src="https://open.spotify.com/embed/episode/47CKwxChG9zXXXBxg7lvAh?utm_source=generator&si=0f73914d546f4eb2" 
                                width="100%" 
                                height="352" 
                                frameBorder="0" 
                                allowFullScreen 
                                allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" 
                                loading="lazy"
                                className="w-full"
                              />
                            </div>

                            <div className="text-xs text-slate-700 leading-relaxed space-y-2.5 bg-slate-50 p-4 rounded-xl border border-slate-100">
                              <h5 className="font-bold text-navy-900 text-xs font-heading">Egresso em Foco | Logística no Ar</h5>
                              <p>
                                No episódio de hoje, temos a honra de receber um convidado muito especial: Antonio Vermecha Lopes Junior, egresso do curso de Logística da UniCesumar.
                              </p>
                              <p>
                                Neste episódio, Antonio compartilha um pouco de sua trajetória acadêmica e profissional, mostrando como a formação em Logística contribui para o desenvolvimento de competências, a construção de novas oportunidades e o crescimento no mercado de trabalho.
                              </p>
                              <p>
                                Ao longo da conversa, vamos conhecer um pouco mais sobre sua experiência, os desafios da área, os aprendizados construídos durante sua trajetória e como os conhecimentos adquiridos na graduação se conectam com a realidade profissional.
                              </p>
                              <p className="font-semibold text-navy-900">
                                Uma conversa que valoriza a experiência dos nossos egressos e mostra como a educação pode abrir caminhos e transformar trajetórias!
                              </p>
                            </div>
                          </div>
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-heading block mt-4 pt-3 border-t border-slate-100">
                            Episódio 02 • Podcast Spotify
                          </span>
                        </div>

                        {/* Conteúdo 3: Charles Pereira de Assis (Spotify Podcast) */}
                        <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-2xs flex flex-col justify-between">
                          <div>
                            <div className="flex items-center justify-between gap-2 mb-3">
                              <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-emerald-50 text-emerald-700 border border-emerald-200/60 font-heading flex items-center gap-1.5">
                                <i className="fa-brands fa-spotify text-green-600"></i> Podcast • Spotify
                              </span>
                              <span className="text-[10px] text-slate-400 font-semibold">Fiscal de Perdas</span>
                            </div>
                            <h4 className="font-black text-navy-900 text-base font-heading mb-0.5">
                              Charles Pereira de Assis
                            </h4>
                            <p className="text-[11px] font-semibold text-emerald-700 mb-4">
                              Egresso do curso de Logística EAD
                            </p>

                            <div className="w-full rounded-xl overflow-hidden shadow-sm mb-4">
                              <iframe 
                                data-testid="embed-iframe" 
                                style={{ borderRadius: '12px' }} 
                                src="https://open.spotify.com/embed/episode/3Ptc9KgbY3wHu1fuvZjrct?utm_source=generator&si=c582e2d7db90481c" 
                                width="100%" 
                                height="352" 
                                frameBorder="0" 
                                allowFullScreen 
                                allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" 
                                loading="lazy"
                                className="w-full"
                              />
                            </div>

                            <div className="text-xs text-slate-700 leading-relaxed space-y-2.5 bg-slate-50 p-4 rounded-xl border border-slate-100">
                              <p>
                                No episódio de hoje, temos a honra de receber um convidado muito especial: Charles Pereira de Assis, egresso do curso de Logística EAD da UniCesumar.
                              </p>
                              <p>
                                Neste episódio, Charles compartilha um pouco de sua trajetória acadêmica e profissional, mostrando como a formação em Logística pode contribuir para a construção de novos caminhos, oportunidades e experiências no mercado de trabalho.
                              </p>
                              <p>
                                Atualmente, Charles atua como Fiscal de Perdas em uma empresa de grande porte do setor de comércio atacadista de medicamentos, localizada em Duque de Caxias/RJ.
                              </p>
                              <p className="font-semibold text-navy-900">
                                Ao longo da conversa, vamos conhecer mais sobre sua trajetória, sua experiência profissional, os desafios da área e os aprendizados construídos desde a graduação até sua atuação no mercado de trabalho.
                              </p>
                            </div>
                          </div>
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-heading block mt-4 pt-3 border-t border-slate-100">
                            Episódio 03 • Podcast Spotify
                          </span>
                        </div>

                      </div>

                      {/* Chamada para Egressos dos Cursos & Projeto Egresso em Foco */}
                      <div className="mt-8 p-5 sm:p-6 bg-white rounded-2xl border border-blue-200/80 shadow-2xs">
                        <div className="flex flex-col md:flex-row items-center md:items-start gap-6">
                          {/* Imagens empilhadas: Azul em cima, Preta logo abaixo */}
                          <div className="flex flex-col gap-3 w-48 sm:w-52 shrink-0">
                            {/* Imagem Azul (clicável -> Portal Egresso em Foco) */}
                            <a 
                              href="https://sites.google.com/view/egressoemfoco/in%C3%ADcio?authuser=1" 
                              target="_blank" 
                              rel="noopener noreferrer" 
                              className="block rounded-xl overflow-hidden border border-sky-300 shadow-2xs hover:shadow-md transition-all hover:scale-[1.02] group"
                              title="Clique para saber mais sobre o projeto Egresso em Foco"
                            >
                              <img 
                                src="/assets/aistudio/image_e7b80b3b.png" 
                                alt="Egresso em Foco - UniCesumar" 
                                className="w-full h-auto object-cover group-hover:opacity-90 transition-opacity"
                              />
                            </a>

                            {/* Imagem Preta (clicável -> Spotify Podcast) */}
                            <a 
                              href="https://open.spotify.com/episode/47CKwxChG9zXXXBxg7lvAh?si=0F3mJFYsS0C2nyi62cR30A" 
                              target="_blank" 
                              rel="noopener noreferrer" 
                              className="block rounded-xl overflow-hidden border border-slate-700 shadow-2xs hover:shadow-md transition-all hover:scale-[1.02] group"
                              title="Clique para ouvir o Podcast Logística no Ar no Spotify"
                            >
                              <img 
                                src="/assets/aistudio/image_dfe94e5c.png" 
                                alt="Podcast Logística no Ar - UniCesumar" 
                                className="w-full h-auto object-cover group-hover:opacity-90 transition-opacity"
                              />
                            </a>
                          </div>

                          {/* Lado Direito das duas imagens */}
                          <div className="flex-1 flex flex-col justify-center space-y-4">
                            {/* Mensagem informativa solicitada */}
                            <div className="flex items-center gap-2.5 text-brand-blue font-bold text-xs sm:text-sm font-heading bg-blue-50/80 px-4 py-3 rounded-xl border border-blue-100">
                              <i className="fa-solid fa-arrow-left text-brand-orange hidden md:inline"></i>
                              <i className="fa-solid fa-hand-pointer text-brand-orange md:hidden"></i>
                              <span>Clique nas imagens ao lado, e saiba mais sobre o projeto Egresso em Foco</span>
                            </div>

                            {/* Texto mantido integralmente */}
                            <div className="flex items-start gap-3.5 pt-1">
                              <div className="w-10 h-10 rounded-xl bg-blue-50 text-brand-blue flex items-center justify-center shrink-0 text-lg border border-blue-100 mt-0.5">
                                <i className="fa-solid fa-envelope-open-text"></i>
                              </div>
                              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed font-medium">
                                Se você é egresso dos cursos de Marketing, Mídias Sociais Digitais, Logística, Gestão Comercial, Negócios e Customer Experience, Negócios Sustentáveis, Gestão de Lojas e Pontos de Venda ou Gestão de E-commerce e quer participar? Entre em contato conosco pelo e-mail:{' '}
                                <a 
                                  href="mailto:negocios.eadunicesumar@gmail.com" 
                                  className="font-bold text-brand-blue hover:text-navy-900 underline transition-colors"
                                >
                                  negocios.eadunicesumar@gmail.com
                                </a>
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* PÁGINA DEDICADA: REMUNERAÇÃO */}
                  {carreiraSubpage === 'remuneracao' && (
                    <div className="bg-slate-50 p-6 sm:p-8 rounded-2xl border-2 border-emerald-500/30 shadow-sm animate-fadeIn">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-200">
                        <button
                          onClick={() => setCarreiraSubpage('main')}
                          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-700 text-xs font-bold font-heading border border-slate-200 transition-all shadow-2xs hover:shadow-xs cursor-pointer self-start"
                        >
                          <i className="fa-solid fa-arrow-left"></i> Voltar para Orientações de Carreira
                        </button>
                        <span className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full font-heading self-start sm:self-auto">
                          <i className="fa-solid fa-clock"></i> Em Estruturação
                        </span>
                      </div>

                      <div className="mb-6">
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-600 font-heading flex items-center gap-1.5 mb-1">
                          <i className="fa-solid fa-money-bill-trend-up"></i> PÁGINA DEDICADA • JORNADA ACADÊMICA
                        </span>
                        <h3 className="text-2xl font-black text-navy-900 font-heading">
                          REMUNERAÇÃO
                        </h3>
                        <p className="text-xs sm:text-sm text-slate-500 mt-1 font-medium">
                          Pesquisas salariais atualizadas, média de mercado e projeções de ganhos e comissões no setor comercial.
                        </p>
                      </div>

                      <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center max-w-2xl mx-auto shadow-2xs">
                        <div className="w-16 h-16 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center text-2xl mx-auto mb-4 border border-emerald-100">
                          <i className="fa-solid fa-money-bill-trend-up"></i>
                        </div>
                        <h4 className="text-lg font-bold text-navy-900 font-heading mb-2">
                          Conteúdo em Preparação
                        </h4>
                        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-6">
                          Nesta página dedicada, você terá acesso a levantamentos salariais atualizados, métricas de remuneração fixa e variável, tabelas de comissão por segmento e projeções financeiras para diferentes níveis de atuação em Gestão Comercial.
                        </p>
                        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-50 text-slate-500 text-xs font-semibold border border-slate-200">
                          <i className="fa-solid fa-info-circle text-emerald-600"></i> Em breve os materiais e relatórios estarão disponíveis aqui.
                        </div>
                      </div>
                    </div>
                  )}

                  {/* PÁGINA DEDICADA: FORMAÇÃO CONTINUADA */}
                  {carreiraSubpage === 'formacao' && (
                    <div className="bg-slate-50 p-6 sm:p-8 rounded-2xl border-2 border-purple-500/30 shadow-sm animate-fadeIn">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-200">
                        <button
                          onClick={() => setCarreiraSubpage('main')}
                          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-700 text-xs font-bold font-heading border border-slate-200 transition-all shadow-2xs hover:shadow-xs cursor-pointer self-start"
                        >
                          <i className="fa-solid fa-arrow-left"></i> Voltar para Orientações de Carreira
                        </button>
                        <span className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-purple-700 bg-purple-50 border border-purple-200 px-3 py-1 rounded-full font-heading self-start sm:self-auto">
                          <i className="fa-solid fa-clock"></i> Em Estruturação
                        </span>
                      </div>

                      <div className="mb-6">
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-purple-600 font-heading flex items-center gap-1.5 mb-1">
                          <i className="fa-solid fa-graduation-cap"></i> PÁGINA DEDICADA • JORNADA ACADÊMICA
                        </span>
                        <h3 className="text-2xl font-black text-navy-900 font-heading">
                          FORMAÇÃO CONTINUADA
                        </h3>
                        <p className="text-xs sm:text-sm text-slate-500 mt-1 font-medium">
                          Recomendações de cursos de MBA, especialização, pós-graduação e certificações executivas.
                        </p>
                      </div>

                      <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center max-w-2xl mx-auto shadow-2xs">
                        <div className="w-16 h-16 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center text-2xl mx-auto mb-4 border border-purple-100">
                          <i className="fa-solid fa-graduation-cap"></i>
                        </div>
                        <h4 className="text-lg font-bold text-navy-900 font-heading mb-2">
                          Conteúdo em Preparação
                        </h4>
                        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-6">
                          Nesta página dedicada, você encontrará recomendações de trilhas acadêmicas, programas de pós-graduação e MBA Executivo, além das certificações profissionais mais valorizadas pelo mercado de gestão e vendas.
                        </p>
                        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-50 text-slate-500 text-xs font-semibold border border-slate-200">
                          <i className="fa-solid fa-info-circle text-purple-600"></i> Em breve os materiais e guias de especialização estarão disponíveis aqui.
                        </div>
                      </div>
                    </div>
                  )}

                  {/* PÁGINA DEDICADA: DESENVOLVIMENTO & CARREIRA (VI EMAGECON) */}
                  {carreiraSubpage === 'desenvolvimento' && (
                    <div className="bg-slate-50 p-6 sm:p-8 rounded-2xl border-2 border-brand-orange/30 shadow-sm animate-fadeIn">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-200">
                        <button
                          onClick={() => setCarreiraSubpage('main')}
                          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-700 text-xs font-bold font-heading border border-slate-200 transition-all shadow-2xs hover:shadow-xs cursor-pointer self-start"
                        >
                          <i className="fa-solid fa-arrow-left"></i> Voltar para Orientações de Carreira
                        </button>
                        <span className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-brand-orange bg-orange-50 border border-orange-200/60 px-3 py-1 rounded-full font-heading self-start sm:self-auto">
                          <i className="fa-solid fa-star"></i> VI Emagecon Oficial
                        </span>
                      </div>

                      <div className="mb-6">
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-brand-orange font-heading flex items-center gap-1.5 mb-1">
                          <i className="fa-solid fa-briefcase"></i> PÁGINA DEDICADA • JORNADA ACADÊMICA
                        </span>
                        <h3 className="text-2xl font-black text-navy-900 font-heading">
                          DESENVOLVIMENTO & CARREIRA
                        </h3>
                        <p className="text-xs sm:text-sm text-slate-500 mt-1 font-medium">
                          VI Emagecon: Encontro de Marketing, Gestão e Contemporaneidades
                        </p>
                      </div>

                      {/* Banner Contextual: VI EMAGECON */}
                      <div className="mb-8 p-6 sm:p-7 bg-gradient-to-r from-navy-950 via-navy-900 to-slate-900 text-white rounded-2xl shadow-xl border-l-8 border-brand-orange border-y border-r border-slate-800 relative overflow-hidden">
                        <div className="absolute right-0 top-0 opacity-10 pointer-events-none transform translate-x-4 -translate-y-4">
                          <i className="fa-solid fa-microphone-lines text-[160px]"></i>
                        </div>
                        <div className="relative z-10">
                          <div className="flex flex-wrap items-center gap-2 mb-2">
                            <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-brand-orange text-white font-heading shadow-sm flex items-center gap-1.5">
                              <i className="fa-solid fa-calendar-check text-[9px]"></i> Evento Acadêmico • 29 de Outubro
                            </span>
                            <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-blue-500/20 text-sky-300 border border-sky-400/30 font-heading flex items-center gap-1.5">
                              <i className="fa-solid fa-video text-[9px]"></i> Palestra Magna + E-book Oficial
                            </span>
                          </div>
                          <h2 className="text-xl sm:text-2xl font-black text-white font-heading leading-tight mb-2">
                            VI Emagecon: Encontro de Marketing, Gestão e Contemporaneidades
                          </h2>
                          <p className="text-slate-300 text-xs sm:text-sm leading-relaxed max-w-4xl">
                            Realizado no dia <strong>29/10</strong>, o VI Emagecon promoveu debates essenciais sobre mercado, inovação e empregabilidade. A palestra de destaque com a especialista em Recursos Humanos <strong>Isabela Dias Neves</strong> trouxe orientações estratégicas sobre processos seletivos e serviu como base para a criação do <strong>E-book Oficial</strong>:
                          </p>
                        </div>
                      </div>

                      {/* Grid com Vídeo incorporado (60%) e E-book lado a lado */}
                      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                        
                        {/* Lado Esquerdo: Vídeo da Palestra incorporado a 60% e texto mantido */}
                        <div className="lg:col-span-7 bg-white rounded-2xl border-2 border-slate-200 shadow-sm p-6 flex flex-col justify-between">
                          <div>
                            {/* Vídeo incorporado aumentado em 20% com aspect-ratio 16/9 */}
                            <div 
                              className="w-full sm:w-[72%] max-w-lg mx-auto rounded-xl overflow-hidden shadow-sm border border-slate-200 bg-black aspect-video relative mb-5"
                              style={{ aspectRatio: '16/9' }}
                            >
                              <iframe 
                                src="https://www.youtube-nocookie.com/embed/HUjyK6Djbqw" 
                                title="Palestra: Do Currículo à Contratação — VI Emagecon" 
                                frameBorder="0" 
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" 
                                referrerPolicy="strict-origin-when-cross-origin" 
                                allowFullScreen 
                                className="w-full h-full absolute inset-0"
                              />
                            </div>

                            {/* Informações da Palestra mantidas exatamente como estavam */}
                            <div>
                              <div className="flex items-center gap-2 mb-2">
                                <span className="text-[10px] font-extrabold uppercase tracking-wider text-brand-orange font-heading">
                                  <i className="fa-solid fa-chalkboard-user mr-1"></i> Palestra de Carreira
                                </span>
                                <span className="text-slate-300">•</span>
                                <span className="text-[10px] font-bold text-slate-500 uppercase font-heading">Recursos Humanos</span>
                              </div>
                              <h3 className="text-lg font-black text-navy-900 font-heading leading-tight mb-2">
                                Palestra: Do Currículo à Contratação — Os Bastidores dos Processos Seletivos
                              </h3>
                              <p className="text-xs text-slate-600 leading-relaxed mb-4">
                                Assista à palestra completa ministrada pela especialista em RH <strong>Isabela Dias Neves</strong> durante o <em>VI Emagecon</em>. Compreenda como os recrutadores avaliam perfis profissionais, quais atitudes se destacam e como transformar entrevistas em aprovações.
                              </p>
                              <div className="space-y-1.5 text-[11px] text-slate-700 bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                                <div className="flex items-center gap-2">
                                  <i className="fa-solid fa-circle-check text-green-500 text-xs"></i>
                                  <span>O que os recrutadores observam nos primeiros 10 segundos</span>
                                </div>
                                <div className="flex items-center gap-2">
                                  <i className="fa-solid fa-circle-check text-green-500 text-xs"></i>
                                  <span>Como formular respostas de alto impacto com a Metodologia STAR</span>
                                </div>
                                <div className="flex items-center gap-2">
                                  <i className="fa-solid fa-circle-check text-green-500 text-xs"></i>
                                  <span>O diferencial do perfil comercial e a atitude profissional</span>
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Mantém na mesma posição o ícone 'Ver no YouTube', retirando ASSISTIR NO PORTAL */}
                          <div className="p-0 pt-4 border-t border-slate-100 flex items-center justify-end mt-4">
                            <a 
                              href="https://www.youtube.com/watch?v=HUjyK6Djbqw" 
                              target="_blank" 
                              rel="noopener noreferrer" 
                              className="py-2.5 px-4 rounded-xl bg-slate-100 hover:bg-red-50 hover:text-red-600 text-slate-700 border border-slate-200 font-bold text-xs font-heading transition-colors flex items-center gap-1.5 cursor-pointer"
                            >
                              <i className="fa-brands fa-youtube text-red-500"></i>
                              <span>Ver no YouTube</span>
                            </a>
                          </div>
                        </div>

                        {/* Lado Direito: Retângulo azul (E-book Oficial) na horizontal, compacto, com todos os recursos */}
                        <div className="lg:col-span-5 bg-gradient-to-br from-navy-950 via-navy-900 to-slate-900 text-white rounded-2xl border-2 border-brand-orange/50 shadow-xl flex flex-col justify-between overflow-hidden relative group p-5 sm:p-6">
                          <div className="relative z-10">
                            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                              <div className="flex items-center gap-1.5">
                                <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-brand-orange text-white font-heading shadow-sm">
                                  <i className="fa-solid fa-star text-[9px] mr-1"></i> E-book Exclusivo
                                </span>
                                <span className="px-2 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-blue-500/20 text-sky-300 border border-sky-400/30 font-heading">
                                  Material Oficial
                                </span>
                              </div>
                              <span className="text-[10px] text-slate-400 font-medium">6 Páginas • Ilustrado</span>
                            </div>

                            <div className="flex flex-col sm:flex-row gap-4 items-center sm:items-start mb-4">
                              {/* Capa */}
                              <div className="flex flex-col items-center shrink-0">
                                <div 
                                  className="relative cursor-pointer group/cover"
                                  onClick={() => { setEbookPage(1); setEbookModalOpen(true); }}
                                  title="Clique para folhear o E-book no leitor do portal"
                                >
                                  <div className="w-28 sm:w-32 aspect-[3/4] rounded-xl shadow-xl border-2 border-sky-400/40 overflow-hidden transform transition-all duration-300 group-hover/cover:scale-105 group-hover/cover:border-brand-orange">
                                    <img 
                                      src="/assets/aistudio/ebook_page_1.png" 
                                      alt="Capa E-book Do Currículo à Contratação" 
                                      className="w-full h-full object-cover"
                                    />
                                  </div>
                                </div>
                                <button 
                                  onClick={() => { setEbookPage(1); setEbookModalOpen(true); }}
                                  className="mt-1.5 text-[10px] text-sky-300 hover:text-white font-bold flex items-center justify-center gap-1 font-heading transition-colors cursor-pointer"
                                >
                                  <i className="fa-regular fa-eye"></i> Folhear
                                </button>
                              </div>

                              {/* Textos */}
                              <div className="space-y-2 flex-1">
                                <div>
                                  <h3 className="text-base sm:text-lg font-black text-white font-heading leading-tight">
                                    Do Currículo à Contratação
                                  </h3>
                                  <p className="text-sky-300 text-xs font-semibold">
                                    Guia de estudo e checklist prático
                                  </p>
                                  <p className="text-slate-400 text-[11px] mt-0.5">
                                    <i className="fa-solid fa-user-tie text-brand-orange mr-1"></i> Autora: <strong>Isabela Dias Neves</strong>
                                  </p>
                                </div>
                                <p className="text-slate-200 text-xs leading-relaxed font-normal">
                                  Material didático estruturado a partir da palestra do <strong>VI Emagecon (29/10)</strong>. Funciona como guia permanente com orientações sobre currículo, LinkedIn, inteligência emocional e entrevistas.
                                </p>
                              </div>
                            </div>

                            {/* Tópicos compactos */}
                            <div className="space-y-1 text-[11px] text-slate-300 bg-white/5 p-3 rounded-xl border border-white/10 mb-4">
                              <div className="flex items-center gap-2">
                                <i className="fa-solid fa-check text-green-400 text-xs"></i>
                                <span>O Modelo CHÁ & Atitude Comercial</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <i className="fa-solid fa-check text-green-400 text-xs"></i>
                                <span>Regra dos 10 Segundos no Currículo</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <i className="fa-solid fa-check text-green-400 text-xs"></i>
                                <span>LinkedIn como Vitrine e Técnica Hunting</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <i className="fa-solid fa-check text-green-400 text-xs"></i>
                                <span>Metodologia STAR para Entrevistas</span>
                              </div>
                            </div>
                          </div>

                          {/* Botões do E-book */}
                          <div className="pt-3 border-t border-slate-800 flex flex-wrap items-center gap-2 relative z-10">
                            <button 
                              onClick={() => { setEbookPage(1); setEbookModalOpen(true); }}
                              className="flex-1 min-w-[140px] py-2 px-3 rounded-xl bg-brand-orange hover:bg-orange-600 text-white font-bold text-xs font-heading transition-all shadow-md flex items-center justify-center gap-2 group cursor-pointer"
                            >
                              <i className="fa-solid fa-book-open group-hover:scale-110 transition-transform"></i>
                              <span>LER NO PORTAL</span>
                            </button>

                            <a 
                              href="/assets/aistudio/ebook-do-curriculo-a-contratacao-v3_12b8fc6c.pdf" 
                              target="_blank" 
                              download="Ebook-Do-Curriculo-a-Contratacao-Isabela-Neves.pdf" 
                              className="py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-600 font-bold text-xs font-heading transition-all flex items-center gap-1.5 cursor-pointer"
                            >
                              <i className="fa-solid fa-download text-sky-400"></i>
                              <span>PDF</span>
                            </a>

                            <a 
                              href="/assets/aistudio/ebook-do-curriculo-a-contratacao-v3_12b8fc6c.pdf" 
                              target="_blank" 
                              rel="noopener noreferrer" 
                              className="py-2 px-2.5 rounded-xl text-sky-300 hover:text-white hover:bg-white/5 font-semibold text-xs font-heading transition-colors flex items-center gap-1 cursor-pointer"
                              title="Abrir PDF em nova aba"
                            >
                              <i className="fa-solid fa-arrow-up-right-from-square text-[11px]"></i>
                            </a>
                          </div>
                        </div>

                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

          </div>
        </main>
      )}

      {/* ========================================================= */}
      {/* PÁGINA: OFICINAS */}
      {/* ========================================================= */}
      {currentPage === 'oficinas' && (
        <main className="animate-fadeIn">
          <div className="bg-navy-900 text-white py-12 px-4 sm:px-6 lg:px-8 border-b-4 border-brand-orange">
            <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div>
                <span className="text-xs font-extrabold uppercase tracking-widest text-brand-orange font-heading flex items-center gap-2">
                  <i className="fa-solid fa-laptop-code"></i> SEÇÃO EXCLUSIVA
                </span>
                <h1 className="text-3xl font-black font-heading mt-1">Oficinas</h1>
                <p className="text-slate-300 text-sm mt-1 max-w-xl">
                  <strong>Objetivo:</strong> Aprofunde seus conhecimentos com oficinas práticas voltadas para ferramentas digitais, marketing verde, empreendedorismo e redação científica.
                </p>
              </div>
              <button 
                onClick={() => switchPage('inicio')}
                className="bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl font-heading flex items-center gap-2 transition-colors cursor-pointer"
              >
                <i className="fa-solid fa-arrow-left"></i> Voltar ao Início
              </button>
            </div>
          </div>

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {OFICINAS.map(oficina => (
                <div key={oficina.id} className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden hover:shadow-md transition-all flex flex-col h-full group">
                  <div className="p-5 bg-slate-50 border-b border-slate-100 flex items-center gap-3">
                    <div className={`p-2.5 ${oficina.badgeBg} ${oficina.badgeText} rounded-lg group-hover:scale-110 transition-transform`}>
                      <i className={`fa-solid ${oficina.icon} w-5 h-5 flex items-center justify-center text-base`}></i>
                    </div>
                    <h3 className="font-bold text-slate-800 text-sm md:text-base leading-tight font-heading">{oficina.title}</h3>
                  </div>
                  
                  <div className="p-5 flex-grow text-xs text-slate-600 space-y-3">
                    {oficina.description && <p>{oficina.description}</p>}
                    
                    {oficina.instructorName && (
                      <div className="pt-2">
                        <span className="font-bold text-slate-800 block font-heading">
                          <i className="fa-solid fa-user text-slate-400 mr-1.5"></i> {oficina.instructorName}
                        </span>
                        {oficina.instructorBio && (
                          <p className="text-[11px] italic mt-1 leading-relaxed text-slate-500">{oficina.instructorBio}</p>
                        )}
                      </div>
                    )}

                    {oficina.instructors && (
                      <div className="space-y-3">
                        {oficina.instructors.map((inst, iIdx) => (
                          <div key={iIdx} className={iIdx > 0 ? "pt-2 border-t border-slate-100" : ""}>
                            <span className="font-bold text-slate-800 block font-heading">
                              <i className="fa-solid fa-user text-slate-400 mr-1.5"></i> {inst.name}
                            </span>
                            <p className="text-[11px] italic mt-1 leading-relaxed text-slate-500">{inst.bio}</p>
                          </div>
                        ))}
                      </div>
                    )}

                    {oficina.team && (
                      <div className="pt-3 border-t border-slate-100">
                        <span className="font-semibold text-slate-800">
                          <i className="fa-solid fa-users text-slate-400 mr-1.5"></i> {oficina.team}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="p-5 pt-0 mt-auto">
                    <button 
                      onClick={() => playMedia(oficina.title, oficina.videoUrl)}
                      className="block w-full text-center py-2.5 bg-slate-50 text-blue-600 font-semibold rounded-lg hover:bg-blue-600 hover:text-white transition-colors border border-blue-100 text-xs font-heading cursor-pointer"
                    >
                      <i className="fa-solid fa-circle-play mr-1.5"></i> Assistir Oficina
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </main>
      )}

      {/* ========================================================= */}
      {/* PÁGINA: BLOG GESTÃO EM FOCO (MESTRE-DETALHES) */}
      {/* ========================================================= */}
      {currentPage === 'blog' && (
        <main className="animate-fadeIn">
          <div className="bg-navy-900 text-white py-12 px-4 sm:px-6 lg:px-8 border-b-4 border-brand-orange">
            <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div>
                <span className="text-xs font-extrabold uppercase tracking-widest text-brand-orange font-heading flex items-center gap-2">
                  <i className="fa-solid fa-comments"></i> SEÇÃO DEDICADA
                </span>
                <h1 className="text-3xl font-black font-heading mt-1">Blog Gestão em Foco</h1>
                <p className="text-slate-300 text-sm mt-1 max-w-xl">
                  <strong>Objetivo:</strong> Proporcionar um espaço de debates ativos com alunos e professores, abordando temas atuais e essenciais de Gestão Comercial.
                </p>
              </div>
              <button 
                onClick={() => switchPage('inicio')}
                className="bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl font-heading flex items-center gap-2 transition-colors cursor-pointer"
              >
                <i className="fa-solid fa-arrow-left"></i> Voltar ao Início
              </button>
            </div>
          </div>

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              
              {/* COLUNA ESQUERDA: LISTA DE ARTIGOS */}
              <div className="lg:col-span-4 flex flex-col gap-3 lg:sticky lg:top-28 max-h-[calc(100vh-8rem)] overflow-y-auto pr-2">
                {[9, 8, 7, 6, 5, 4, 2, 3].map(artId => {
                  const art = BLOG_ARTICLES[artId];
                  if (!art) return null;
                  const isActive = activeBlogId === artId;

                  return (
                    <div 
                      key={art.id}
                      onClick={() => { setActiveBlogId(art.id); }}
                      className={`bg-white rounded-xl border shadow-sm overflow-hidden flex flex-row cursor-pointer h-28 group transition-all ${
                        isActive ? 'ring-2 ring-brand-blue bg-blue-50/40 border-brand-blue scale-[1.01]' : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="w-28 bg-slate-200 relative shrink-0 overflow-hidden">
                        <img 
                          src={art.image} 
                          alt={art.title} 
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform" 
                        />
                      </div>
                      <div className="p-3.5 flex-1 flex flex-col justify-center">
                        <span className={`text-[9px] font-bold uppercase tracking-wider mb-1 font-heading ${art.tagColor}`}>
                          {art.tag}
                        </span>
                        <h3 className="font-extrabold text-navy-900 text-xs sm:text-sm leading-snug line-clamp-2 font-heading group-hover:text-brand-blue transition-colors">
                          {art.title}
                        </h3>
                        <p className="text-[10px] text-slate-400 mt-1.5 flex items-center">
                          <i className="fa-regular fa-user mr-1 text-slate-400"></i> {art.author}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* COLUNA DIREITA: LEITOR DE ARTIGO */}
              <div className="lg:col-span-8">
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col animate-fadeIn">
                  
                  {/* Capa */}
                  <div 
                    className="w-full h-48 sm:h-72 bg-slate-200 bg-cover bg-center relative"
                    style={{ backgroundImage: `url('${currentBlog.image}')` }}
                  >
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                  </div>

                  {/* Corpo do Artigo */}
                  <div className="p-6 sm:p-10 -mt-10 relative z-10">
                    <div className="bg-white/90 backdrop-blur inline-block px-3 py-1.5 rounded-lg shadow-sm mb-4 border border-slate-100">
                      <span className={`text-[10px] font-extrabold uppercase tracking-widest font-heading ${currentBlog.tagColor}`}>
                        {currentBlog.tag}
                      </span>
                    </div>
                    
                    <h2 className="text-2xl sm:text-3xl font-black text-navy-900 mb-4 font-heading leading-tight">
                      {currentBlog.title}
                    </h2>
                    
                    <div className="flex items-center gap-4 text-xs text-slate-500 mb-8 pb-6 border-b border-slate-100">
                      <span className="font-semibold text-slate-700 flex items-center">
                        <i className="fa-regular fa-user mr-1.5 text-brand-orange"></i> {currentBlog.author}
                      </span>
                      <span className="w-1 h-1 rounded-full bg-slate-300"></span>
                      <span><i className="fa-regular fa-calendar mr-1"></i> {currentBlog.date}</span>
                    </div>
                    
                    {/* Texto Formatado */}
                    <div 
                      className="text-sm text-slate-700 space-y-4 leading-relaxed bg-slate-50 p-6 rounded-xl border border-slate-100"
                      dangerouslySetInnerHTML={{ __html: currentBlog.body }}
                    />
                    
                    {/* Seção Padlet ou Comentários Normais */}
                    {currentBlog.usePadlet ? (
                      <div className="mt-12 pt-8 border-t border-slate-200">
                        <div className="mb-6 text-center">
                          <span className="text-xs font-extrabold uppercase tracking-widest text-brand-orange font-heading">
                            <i className="fa-solid fa-users-viewfinder mr-1"></i> ESPAÇO COLABORATIVO
                          </span>
                          <h3 className="text-xl sm:text-2xl font-extrabold text-navy-900 mt-1 font-heading">Deixe sua opinião sobre a IA</h3>
                          <p className="text-slate-500 text-sm mt-2 max-w-2xl mx-auto">
                            Participe do debate: como você vê o avanço da Inteligência Artificial no nosso dia a dia?
                          </p>
                        </div>
                        <div className="w-full max-w-3xl mx-auto bg-slate-50 rounded-2xl border border-slate-200 shadow-inner overflow-hidden p-2 relative group">
                          <iframe 
                            src="https://padlet.com/embed/s960i1pcg2e309uv" 
                            title="Mural Colaborativo Padlet"
                            className="w-full rounded-xl bg-white border border-slate-200" 
                            style={{ height: '380px' }}
                          />
                        </div>
                      </div>
                    ) : (
                      <div className="mt-12 pt-8 border-t border-slate-200">
                        <h4 className="font-bold text-navy-900 text-lg mb-6 font-heading flex items-center">
                          <i className="fa-regular fa-comments text-brand-blue mr-2"></i> Debates e Comentários ({blogComments[activeBlogId]?.length || 0})
                        </h4>
                        
                        {/* Lista de Comentários */}
                        <div className="space-y-4 mb-8">
                          {(blogComments[activeBlogId] || []).map(comm => (
                            <div 
                              key={comm.id} 
                              className={`p-4 rounded-xl border text-sm animate-fadeIn ${
                                comm.role === 'voce'
                                  ? 'bg-orange-50/70 border-orange-200'
                                  : comm.role === 'professor'
                                  ? 'bg-blue-50/60 border-blue-100'
                                  : 'bg-slate-50 border-slate-200'
                              }`}
                            >
                              <div className="flex items-center justify-between mb-2 border-b border-slate-200/60 pb-2">
                                <strong className="text-navy-900 font-heading text-xs flex items-center gap-1.5">
                                  <i className={`fa-solid ${comm.role === 'professor' ? 'fa-chalkboard-user text-brand-blue' : 'fa-user-graduate text-slate-500'}`}></i>
                                  {comm.author}
                                </strong>
                                <span className="text-[10px] text-slate-500">{comm.date}</span>
                              </div>
                              <p className="text-slate-700 text-xs sm:text-sm leading-relaxed">{comm.text}</p>
                            </div>
                          ))}
                        </div>

                        {/* Formulário para novo comentário */}
                        <div className="flex flex-col sm:flex-row gap-3">
                          <input 
                            type="text" 
                            value={newCommentText}
                            onChange={(e) => setNewCommentText(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handlePostComment()}
                            placeholder="Escreva seu comentário ou dúvida para o debate acadêmico..." 
                            className="flex-1 border border-slate-300 rounded-xl px-4 py-3 text-xs sm:text-sm outline-none focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/20 transition-all bg-white"
                          />
                          <button 
                            onClick={handlePostComment}
                            className="bg-brand-blue hover:bg-navy-900 text-white font-bold text-xs sm:text-sm px-6 py-3 rounded-xl transition-colors font-heading shadow-md whitespace-nowrap cursor-pointer"
                          >
                            Enviar Comentário
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

            </div>
          </div>
        </main>
      )}

      {/* ========================================================= */}
      {/* PÁGINA: PÍLULAS DE APRENDIZAGEM */}
      {/* ========================================================= */}
      {currentPage === 'pilulas' && (
        <main className="animate-fadeIn">
          <div className="bg-navy-900 text-white py-12 px-4 sm:px-6 lg:px-8 border-b-4 border-brand-orange">
            <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div>
                <span className="text-xs font-extrabold uppercase tracking-widest text-brand-orange font-heading flex items-center gap-2">
                  <i className="fa-solid fa-bolt"></i> SEÇÃO DEDICADA
                </span>
                <h1 className="text-3xl font-black font-heading mt-1">Pílulas de Aprendizagem</h1>
                <p className="text-slate-300 text-sm mt-1 max-w-xl">
                  <strong>Objetivo:</strong> Reforçar, de forma simplificada e objetiva, conteúdos das disciplinas através de vídeos, áudios e resumos em PDF.
                </p>
              </div>
              <button 
                onClick={() => switchPage('inicio')}
                className="bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl font-heading flex items-center gap-2 transition-colors cursor-pointer"
              >
                <i className="fa-solid fa-arrow-left"></i> Voltar ao Início
              </button>
            </div>
          </div>

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            {/* Filtros de Pílulas */}
            <div className="flex items-center gap-3 mb-8 overflow-x-auto pb-2">
              {[
                { id: 'todas', label: 'Todas as Pílulas', icon: null },
                { id: 'video', label: 'Vídeos Curtos', icon: 'fa-circle-play text-red-500' },
                { id: 'audio', label: 'Podcasts (Áudio)', icon: 'fa-headphones text-purple-600' },
                { id: 'pdf', label: 'Resumos em PDF', icon: 'fa-file-pdf text-brand-orange' },
              ].map(f => (
                <button
                  key={f.id}
                  onClick={() => setPilulaFilter(f.id as any)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold font-heading transition-all whitespace-nowrap cursor-pointer ${
                    pilulaFilter === f.id
                      ? 'bg-brand-blue text-white shadow-sm'
                      : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
                  }`}
                >
                  {f.icon && <i className={`fa-solid ${f.icon} mr-1.5`}></i>}
                  <span>{f.label}</span>
                </button>
              ))}
            </div>

            {/* Grid de Pílulas */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {PILULAS.filter(p => pilulaFilter === 'todas' || p.type === pilulaFilter).map(pilula => (
                <div 
                  key={pilula.id}
                  className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:border-brand-blue card-hover flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className={`text-[10px] font-extrabold ${pilula.typeColor} ${pilula.typeBg} px-2.5 py-1 rounded-full uppercase font-heading flex items-center gap-1`}>
                        <i className={`fa-solid ${pilula.type === 'video' ? 'fa-video' : pilula.type === 'audio' ? 'fa-headphones' : 'fa-file-pdf'}`}></i>
                        <span>{pilula.typeLabel}</span>
                      </span>
                      <span className="text-xs font-semibold text-slate-400">{pilula.category}</span>
                    </div>
                    <h3 className="font-extrabold text-navy-900 text-base mb-2 font-heading">{pilula.title}</h3>
                    <p className="text-slate-600 text-xs leading-relaxed mb-4">{pilula.description}</p>
                  </div>

                  {pilula.type === 'video' && (
                    <button 
                      onClick={() => playMedia(pilula.title, pilula.videoUrl)}
                      className="w-full bg-slate-100 hover:bg-brand-blue hover:text-white text-slate-800 font-bold text-xs py-2.5 rounded-xl transition-colors flex items-center justify-center gap-2 font-heading cursor-pointer"
                    >
                      <i className="fa-solid fa-play"></i> ASSISTIR VÍDEO
                    </button>
                  )}

                  {pilula.type === 'audio' && (
                    <button 
                      onClick={() => playMedia(pilula.title, undefined, pilula.audioDriveUrl)}
                      className="w-full bg-slate-100 hover:bg-brand-blue hover:text-white text-slate-800 font-bold text-xs py-2.5 rounded-xl transition-colors flex items-center justify-center gap-2 font-heading cursor-pointer"
                    >
                      <i className="fa-solid fa-volume-high"></i> OUVIR PODCAST
                    </button>
                  )}

                  {pilula.type === 'pdf' && (
                    <a 
                      href={pilula.pdfUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full bg-slate-100 hover:bg-brand-blue hover:text-white text-slate-800 font-bold text-xs py-2.5 rounded-xl transition-colors flex items-center justify-center gap-2 font-heading"
                    >
                      <i className="fa-solid fa-external-link-alt"></i> ACESSAR MATERIAL NO DRIVE
                    </a>
                  )}
                </div>
              ))}
            </div>
          </div>
        </main>
      )}

      {/* ========================================================= */}
      {/* PÁGINA: EVENTOS */}
      {/* ========================================================= */}
      {currentPage === 'eventos' && (
        <main className="animate-fadeIn">
          <div className="bg-navy-900 text-white py-12 px-4 sm:px-6 lg:px-8 border-b-4 border-brand-orange">
            <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div>
                <span className="text-xs font-extrabold uppercase tracking-widest text-brand-orange font-heading flex items-center gap-2">
                  <i className="fa-solid fa-calendar-days"></i> AGENDA ACADÊMICA
                </span>
                <h1 className="text-3xl font-black font-heading mt-1">Próximos Eventos e Lives</h1>
                <p className="text-slate-300 text-sm mt-1 max-w-xl">
                  Participe dos encontros ao vivo, palestras e workshops para enriquecer sua formação profissional.
                </p>
              </div>
              <button 
                onClick={() => switchPage('inicio')}
                className="bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl font-heading flex items-center gap-2 transition-colors cursor-pointer"
              >
                <i className="fa-solid fa-arrow-left"></i> Voltar ao Início
              </button>
            </div>
          </div>

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {EVENTOS.map(ev => (
                <div key={ev.id} className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 flex flex-col justify-between card-hover">
                  <div>
                    <div className="flex items-center gap-3 mb-4">
                      <div className="bg-blue-50 text-brand-blue rounded-xl p-3 text-center min-w-[60px] border border-blue-100 font-heading">
                        <span className="block text-xl font-extrabold leading-none">{ev.day}</span>
                        <span className="block text-[10px] font-bold uppercase tracking-wider mt-1">{ev.month}</span>
                      </div>
                      <div className="text-xs font-semibold text-slate-500">
                        <i className="fa-regular fa-clock text-brand-orange mr-1"></i> {ev.time}
                      </div>
                    </div>
                    <h3 className="font-bold text-base text-navy-900 leading-snug mb-3 font-heading">
                      {ev.title}
                    </h3>
                    <p className="text-xs text-slate-500 mb-4 flex items-center gap-1.5">
                      <i className="fa-solid fa-video text-slate-400"></i> {ev.format}
                    </p>
                  </div>
                  <button 
                    onClick={() => showToast(`Inscrição solicitada com sucesso para: ${ev.title}!`)}
                    className="text-brand-blue text-xs font-bold inline-flex items-center justify-between border-t border-slate-100 pt-3 hover:text-brand-orange transition-colors font-heading cursor-pointer"
                  >
                    INSCREVER-SE <i className="fa-solid fa-arrow-right"></i>
                  </button>
                </div>
              ))}
            </div>
          </div>
        </main>
      )}

      {/* ========================================================= */}
      {/* FOOTER */}
      {/* ========================================================= */}
      <footer className="bg-slate-900 text-slate-300 py-6 sm:py-7 mt-auto w-full">
        <div className="max-w-7xl mx-auto px-6 flex flex-col items-center justify-center">
          
          {/* Top row: UNICESUMAR e QRCode à direita de forma simétrica */}
          <div className="flex flex-row items-center justify-center gap-4 sm:gap-8 max-w-full px-2">
            <div className="opacity-95 hover:opacity-100 transition-opacity flex items-center justify-center shrink-0">
              <img 
                src="/assets/aistudio/Logo_-_UniCesumar_-_Branca_89a5c681.png" 
                alt="UniCesumar - EAD, Semipresencial e Presencial" 
                className="h-10 sm:h-12 w-auto max-w-[220px] sm:max-w-[270px] object-contain block"
              />
            </div>

            {/* Bloco QRCode à direita de UNICESUMAR */}
            <div className="flex flex-col items-center justify-center text-center shrink-0">
              <div className="p-1 sm:p-1.5 bg-white rounded-xl shadow-md border border-slate-700/60 flex items-center justify-center">
                <img 
                  src="/assets/aistudio/QRCode_214cb8c3.png" 
                  alt="QR Code para acesso mobile" 
                  className="w-14 h-14 sm:w-16 sm:h-16 object-contain block" 
                  style={{ width: '68px', height: '68px' }}
                />
              </div>
              <span className="text-[10px] sm:text-[11px] text-slate-400 font-medium mt-1 tracking-wide whitespace-nowrap">
                Acesse também pelo seu celular
              </span>
            </div>
          </div>

        </div>
      </footer>

      {/* ========================================================= */}
      {/* MODAL: PLAYER MULTIMÍDIA */}
      {/* ========================================================= */}
      {playerModal.open && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white rounded-2xl max-w-3xl w-full p-6 sm:p-8 relative shadow-2xl overflow-hidden">
            <button 
              onClick={() => setPlayerModal({ open: false, title: '' })}
              className="absolute top-4 right-4 w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center font-bold cursor-pointer"
            >
              <i className="fa-solid fa-xmark"></i>
            </button>

            <div className="flex items-center gap-3 text-brand-orange mb-4">
              <div className="w-10 h-10 rounded-xl bg-orange-50 flex items-center justify-center text-xl font-bold">
                <i className="fa-solid fa-bolt"></i>
              </div>
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase font-heading">Recurso Multimídia</span>
                <h3 className="text-base sm:text-lg font-bold text-navy-900 font-heading">{playerModal.title}</h3>
              </div>
            </div>

            <div className="bg-slate-900 text-white rounded-xl h-64 sm:h-96 flex flex-col items-center justify-center relative overflow-hidden shadow-inner mb-4">
              {playerModal.videoUrl ? (
                <iframe 
                  src={playerModal.videoUrl} 
                  title={playerModal.title}
                  className="w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                />
              ) : playerModal.driveUrl ? (
                <iframe 
                  src={playerModal.driveUrl} 
                  title={playerModal.title}
                  className="w-full h-full"
                  allow="autoplay"
                  allowFullScreen
                />
              ) : (
                <div className="text-center p-6">
                  <div className="w-16 h-16 rounded-full bg-brand-orange text-white flex items-center justify-center text-2xl mx-auto mb-3 shadow-lg">
                    <i className="fa-solid fa-play ml-1"></i>
                  </div>
                  <p className="text-xs text-slate-300">Reproduzindo conteúdo multimídia de apoio</p>
                </div>
              )}
            </div>

            <button 
              onClick={() => { setPlayerModal({ open: false, title: '' }); showToast('Concluído! Marcado como visto.'); }}
              className="w-full bg-brand-blue hover:bg-navy-900 text-white font-bold text-xs py-3 rounded-xl transition-colors font-heading cursor-pointer"
            >
              FECHAR E CONTINUAR
            </button>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL: LEITOR DE E-BOOK INTEGRADO (6 PÁGINAS COM ZOOM) */}
      {/* ========================================================= */}
      {ebookModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 animate-fadeIn">
          <div className="bg-slate-900 rounded-2xl max-w-6xl w-full h-[94vh] flex flex-col shadow-2xl overflow-hidden border border-slate-700">
            {/* Header */}
            <div className="bg-navy-900 text-white px-4 sm:px-6 py-3 flex items-center justify-between border-b border-slate-800 shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-brand-orange text-white flex items-center justify-center text-base shadow-md font-heading font-black shrink-0">
                  <i className="fa-solid fa-book-open"></i>
                </div>
                <div className="min-w-0">
                  <span className="text-[9px] font-bold text-sky-400 uppercase tracking-wider block font-heading truncate">
                    E-BOOK EXCLUSIVO • GUIA PRÁTICO DE CARREIRA
                  </span>
                  <h3 className="text-xs sm:text-sm font-bold text-white font-heading truncate">
                    Do Currículo à Contratação — Isabela Dias Neves
                  </h3>
                </div>
              </div>

              {/* Controles de Navegação */}
              <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                {/* Paginação */}
                <div className="flex items-center bg-slate-800 rounded-lg p-1 border border-slate-700 text-xs">
                  <button 
                    onClick={() => setEbookPage(p => Math.max(1, p - 1))}
                    disabled={ebookPage === 1}
                    className="w-7 h-7 rounded hover:bg-slate-700 disabled:opacity-40 text-slate-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                    title="Página Anterior"
                  >
                    <i className="fa-solid fa-chevron-left text-[11px]"></i>
                  </button>
                  <span className="px-2.5 font-bold font-heading text-slate-200 text-xs whitespace-nowrap">
                    {ebookPage} / 6
                  </span>
                  <button 
                    onClick={() => setEbookPage(p => Math.min(6, p + 1))}
                    disabled={ebookPage === 6}
                    className="w-7 h-7 rounded hover:bg-slate-700 disabled:opacity-40 text-slate-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                    title="Próxima Página"
                  >
                    <i className="fa-solid fa-chevron-right text-[11px]"></i>
                  </button>
                </div>

                {/* Zoom */}
                <div className="hidden md:flex items-center bg-slate-800 rounded-lg p-1 border border-slate-700 text-xs">
                  <button 
                    onClick={() => setEbookZoomIndex(z => Math.max(0, z - 1))}
                    className="w-7 h-7 rounded hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                    title="Diminuir Zoom"
                  >
                    <i className="fa-solid fa-magnifying-glass-minus text-[11px]"></i>
                  </button>
                  <span className="px-2 h-7 font-bold text-[11px] font-heading text-slate-300 flex items-center">
                    {ebookZoomLabels[ebookZoomIndex]}
                  </span>
                  <button 
                    onClick={() => setEbookZoomIndex(z => Math.min(3, z + 1))}
                    className="w-7 h-7 rounded hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                    title="Aumentar Zoom"
                  >
                    <i className="fa-solid fa-magnifying-glass-plus text-[11px]"></i>
                  </button>
                </div>

                {/* Toggle Sidebar */}
                <button 
                  onClick={() => setEbookSidebarOpen(!ebookSidebarOpen)}
                  className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-300 hover:text-white border border-slate-700 font-heading transition-colors cursor-pointer"
                  title="Alternar Miniaturas"
                >
                  <i className="fa-solid fa-table-cells-large text-sky-400 text-xs"></i>
                  <span className="hidden lg:inline">Páginas</span>
                </button>

                {/* Baixar PDF */}
                <a 
                  href="/assets/aistudio/ebook-do-curriculo-a-contratacao-v3_12b8fc6c.pdf" 
                  download="Ebook-Do-Curriculo-a-Contratacao-Isabela-Neves.pdf" 
                  className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-brand-orange hover:bg-orange-600 text-xs font-bold text-white shadow-md font-heading transition-colors"
                >
                  <i className="fa-solid fa-download text-xs"></i>
                  <span>Baixar PDF</span>
                </a>

                {/* Fechar */}
                <button 
                  onClick={() => setEbookModalOpen(false)}
                  className="w-8 h-8 rounded-full bg-slate-800 hover:bg-rose-600 text-white flex items-center justify-center transition-colors cursor-pointer ml-1"
                >
                  <i className="fa-solid fa-xmark text-sm"></i>
                </button>
              </div>
            </div>

            {/* Corpo: Miniaturas + Imagem da Página Ativa */}
            <div className="flex-1 flex overflow-hidden relative">
              {ebookSidebarOpen && (
                <div className="w-44 bg-slate-950/90 border-r border-slate-800 p-3 overflow-y-auto space-y-3 shrink-0 hidden md:block">
                  <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400 block mb-2 font-heading">
                    MINIATURAS (6)
                  </span>
                  {[1, 2, 3, 4, 5, 6].map(pageIdx => (
                    <div 
                      key={pageIdx}
                      onClick={() => setEbookPage(pageIdx)}
                      className={`cursor-pointer rounded-lg p-1.5 transition-all group ${
                        ebookPage === pageIdx
                          ? 'border-2 border-brand-orange bg-slate-900 ring-2 ring-orange-500/30'
                          : 'border border-slate-700 bg-slate-900 hover:border-brand-orange'
                      }`}
                    >
                      <img 
                        src={`/assets/aistudio/ebook_page_${pageIdx}.png`} 
                        alt={`Página ${pageIdx}`} 
                        className="w-full rounded shadow-sm"
                      />
                      <span className={`block text-center text-[10px] font-bold mt-1 font-heading ${
                        ebookPage === pageIdx ? 'text-white' : 'text-slate-400 group-hover:text-white'
                      }`}>
                        Pág. {pageIdx} {pageIdx === 1 ? '(Capa)' : pageIdx === 6 ? '(Fim)' : ''}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {/* Viewport de Leitura com a página ativa */}
              <div className="flex-1 bg-slate-900 overflow-y-auto p-4 sm:p-8 flex flex-col items-center">
                <div className={`w-full ${ebookZoomLevels[ebookZoomIndex]} bg-white rounded-xl shadow-2xl overflow-hidden border border-slate-200 transition-all duration-200`}>
                  <div className="bg-slate-100 px-4 py-2 text-[10px] font-extrabold text-slate-500 font-heading flex justify-between items-center border-b border-slate-200">
                    <span><i className="fa-solid fa-book text-brand-orange mr-1"></i> E-book: Do Currículo à Contratação</span>
                    <span>Página {ebookPage} de 6 {ebookPage === 1 ? '(Capa)' : ebookPage === 6 ? '(Conclusão)' : ''}</span>
                  </div>
                  <img 
                    src={`/assets/aistudio/ebook_page_${ebookPage}.png`} 
                    alt={`Página ${ebookPage} do E-book`}
                    className="w-full h-auto object-contain block"
                  />
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="bg-slate-950 px-4 sm:px-6 py-2.5 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400 shrink-0">
              <span className="flex items-center gap-2">
                <i className="fa-solid fa-graduation-cap text-brand-orange"></i>
                <strong className="text-slate-200 font-heading">Gestão Comercial • Portal Gestão em Foco</strong>
                <span className="hidden sm:inline text-slate-500">• Palestra e Guia por Isabela Dias Neves</span>
              </span>
              <button 
                onClick={() => setEbookModalOpen(false)}
                className="text-xs font-bold text-sky-400 hover:text-white font-heading cursor-pointer"
              >
                Fechar Leitor
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL: SOBRE O PORTAL */}
      {/* ========================================================= */}
      {sobreModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 sm:p-8 relative shadow-2xl">
            <button 
              onClick={() => setSobreModalOpen(false)}
              className="absolute top-4 right-4 w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center font-bold cursor-pointer"
            >
              <i className="fa-solid fa-xmark"></i>
            </button>

            <div className="flex items-center gap-3 text-brand-blue mb-4">
              <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-xl font-bold">
                <i className="fa-solid fa-compass"></i>
              </div>
              <h3 className="text-xl font-extrabold text-navy-900 font-heading">Sobre o Portal Gestão em Foco</h3>
            </div>

            <div className="space-y-4 text-xs sm:text-sm text-slate-600 leading-relaxed">
              <p>
                O <strong>GESTÃO EM FOCO</strong> é um Portal Integrado de Gestão Comercial desenvolvido para reunir conteúdos, ferramentas práticas e orientações estratégicas para sua trajetória acadêmica em um só lugar.
              </p>
              <p>
                Nossa estrutura acadêmica oferece suporte integral por meio de recursos especializados:
              </p>
              <ul className="list-disc pl-5 space-y-2 font-medium text-slate-700">
                <li><strong>Jornada Acadêmica:</strong> Régua do estudante da fase inicial até a conclusão, incluindo ementas disciplinares, extensão e transição executiva.</li>
                <li><strong>Simulado ENADE 2022:</strong> 35 questões oficiais comentadas da prova de Gestão Comercial e Formação Geral com gabarito definitivo.</li>
                <li><strong>Oficinas Práticas:</strong> Vídeos e tutoriais sobre marketing verde, MEI, Minha Biblioteca e inovação tecnológica.</li>
                <li><strong>Blog Gestão em Foco:</strong> Debates ativos com professores e alunos sobre cenários atuais de mercado.</li>
                <li><strong>Pílulas de Aprendizagem:</strong> Reforço prático com podcasts em áudio, vídeos objetivos e resumos em PDF.</li>
              </ul>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => {
                  setSobreModalOpen(false);
                  setAvaliacaoModalOpen(true);
                }}
                className="bg-brand-blue hover:bg-navy-900 text-white font-bold text-xs px-5 py-2.5 rounded-xl font-heading cursor-pointer transition-colors inline-flex items-center gap-2 shadow-sm"
              >
                <i className="fa-solid fa-clipboard-check"></i>
                <span>Avaliar o Portal</span>
              </button>
              <button 
                onClick={() => setSobreModalOpen(false)}
                className="bg-navy-900 text-white font-bold text-xs px-6 py-2.5 rounded-xl font-heading cursor-pointer hover:bg-slate-800 transition-colors"
              >
                Entendi
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL: AVALIAÇÃO DO PORTAL */}
      {/* ========================================================= */}
      {avaliacaoModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn"
          onClick={(e) => {
            if (e.target === e.currentTarget) setAvaliacaoModalOpen(false);
          }}
        >
          <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 relative shadow-2xl border border-slate-200">
            <button
              type="button"
              onClick={() => setAvaliacaoModalOpen(false)}
              aria-label="Fechar formulário de avaliação"
              className="sticky top-0 float-right w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center font-bold cursor-pointer z-10"
            >
              <i className="fa-solid fa-xmark"></i>
            </button>
            <PortalEvaluationForm
              instanceId="modal"
              onShowToast={showToast}
              onClose={() => setAvaliacaoModalOpen(false)}
            />
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL: BUSCA RÁPIDA NO PORTAL */}
      {/* ========================================================= */}
      {searchModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-start justify-center pt-20 p-4 animate-fadeIn">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 relative shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div className="flex items-center gap-3 w-full">
                <i className="fa-solid fa-magnifying-glass text-slate-400"></i>
                <input 
                  type="text" 
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar conteúdos (ex: ENADE, Oficinas, Blog, E-book, Curva ABC)..." 
                  className="w-full text-sm font-medium outline-none text-slate-800 bg-transparent"
                />
              </div>
              <button 
                onClick={() => { setSearchModalOpen(false); setSearchQuery(''); }}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <i className="fa-solid fa-xmark text-lg"></i>
              </button>
            </div>

            <div className="text-xs text-slate-500 space-y-2 max-h-72 overflow-y-auto">
              {searchQuery.trim().length <= 1 ? (
                <p className="text-slate-400 py-2">
                  Digite termos como <em>"ENADE", "Oficinas", "Estratégias", "E-book", "Curva ABC", "Extensão"</em>.
                </p>
              ) : filteredSearchResults.length === 0 ? (
                <p className="text-red-500 py-2">Nenhum resultado encontrado para "{searchQuery}".</p>
              ) : (
                filteredSearchResults.map((res, rIdx) => (
                  <div 
                    key={rIdx}
                    onClick={() => {
                      res.action();
                      setSearchModalOpen(false);
                      setSearchQuery('');
                    }}
                    className="p-3 hover:bg-blue-50/70 rounded-xl cursor-pointer border border-transparent hover:border-blue-100 transition-colors"
                  >
                    <strong className="text-navy-900 block text-xs font-heading">{res.title}</strong>
                    <span className="text-[11px] text-slate-500">{res.desc}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* NOTIFICAÇÃO TOAST */}
      {/* ========================================================= */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-navy-950 text-white px-5 py-3.5 rounded-2xl shadow-2xl border border-slate-700 flex items-center gap-3 text-xs font-semibold animate-fadeIn">
          <i className="fa-solid fa-circle-check text-sky-400 text-base"></i>
          <span>{toastMessage}</span>
        </div>
      )}

    </div>
  );
}
