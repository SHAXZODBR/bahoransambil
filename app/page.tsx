"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { siteData } from "@/lib/data";
import {
  getGalleryImages,
  getTeamMembers,
  getNewsArticles,
  getAllSiteConfig,
  isSupabaseConfigured,
  GalleryImage,
  TeamMember,
  NewsArticle
} from "@/lib/supabase";

// Instagram SVG Icon component
const InstagramIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
  </svg>
);

// Telegram SVG Icon component
const TelegramIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z" />
  </svg>
);

// Calendar Icon component
const CalendarIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
    <line x1="16" y1="2" x2="16" y2="6" />
    <line x1="8" y1="2" x2="8" y2="6" />
    <line x1="3" y1="10" x2="21" y2="10" />
  </svg>
);

// Types
interface SiteConfigData {
  site: typeof siteData.site & { instagram?: string; telegram?: string };
  hero: typeof siteData.hero;
  history: typeof siteData.history;
  about: typeof siteData.about & { image?: string };
  repertoire: typeof siteData.repertoire;
  contact: typeof siteData.contact;
  navigation: typeof siteData.navigation;
}

interface TeamMemberDisplay {
  id?: string;
  name: string;
  position: string;
  image?: string;
  image_url?: string | null;
  bio?: string | null;
}

// News Modal
function NewsModal({ article, onClose }: { article: NewsArticle | null; onClose: () => void }) {
  if (!article) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fadeIn overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto my-8 animate-scaleIn"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="aspect-video bg-gradient-to-br from-pink-200 to-rose-300 flex items-center justify-center">
          {article.image_url?.startsWith('http') ? (
            <img src={article.image_url} alt={article.title} className="w-full h-full object-cover" />
          ) : (
            <span className="text-9xl">📰</span>
          )}
        </div>
        <div className="p-6 md:p-8">
          <div className="flex items-center gap-2 text-pink-500 text-sm mb-4">
            <CalendarIcon className="w-4 h-4" />
            <span>{article.date}</span>
          </div>
          <h2 className="text-2xl md:text-3xl font-bold text-gray-800 mb-6">
            {article.title}
          </h2>
          <p className="text-gray-600 leading-relaxed whitespace-pre-wrap">
            {article.content || article.excerpt}
          </p>
          <button
            onClick={onClose}
            className="mt-8 px-6 py-3 bg-gradient-to-r from-pink-500 to-rose-500 text-white font-semibold rounded-xl hover:opacity-90 transition"
          >
            Yopish
          </button>
        </div>
      </div>
    </div>
  );
}

// Team Member Modal
function TeamMemberModal({ member, onClose }: { member: TeamMemberDisplay | null; onClose: () => void }) {
  if (!member) return null;

  const imageUrl = member.image_url || member.image;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fadeIn"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl border-4 border-violet-500 animate-scaleIn"
        onClick={(e) => e.stopPropagation()}
      >
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        <div className="w-32 h-32 mx-auto mb-6 rounded-full bg-gradient-to-br from-pink-100 to-rose-100 flex items-center justify-center overflow-hidden ring-4 ring-pink-400 ring-offset-4">
          {imageUrl?.startsWith('http') ? (
            <img src={imageUrl} alt={member.name} className="w-full h-full object-cover" />
          ) : (
            <span className="text-5xl">👤</span>
          )}
        </div>

        <h3 className="text-xl font-bold text-gray-800 text-center mb-2">{member.name}</h3>
        <p className="text-green-600 text-center mb-6">{member.position}</p>
        <p className="text-gray-600 text-center leading-relaxed">
          {member.bio || "Ma'lumot tez orada qo'shiladi."}
        </p>
      </div>
    </div>
  );
}

// Mobile Menu Component
function MobileMenu({ isOpen, onClose, navigation, instagram, telegram }: {
  isOpen: boolean;
  onClose: () => void;
  navigation: { name: string; href: string }[];
  instagram?: string;
  telegram?: string;
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 md:hidden animate-fadeIn">
      <div className="fixed inset-0 bg-black/50" onClick={onClose}></div>
      <div className="fixed right-0 top-0 h-full w-64 bg-white shadow-xl animate-slideIn">
        <div className="p-4 border-b flex justify-between items-center">
          <span className="text-lg font-bold text-pink-600">Menu</span>
          <button onClick={onClose} className="p-2 text-gray-500 hover:text-gray-700">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <nav className="p-4 space-y-2">
          {navigation.map((item, index) => (
            <Link key={`mobile-nav-${index}`} href={item.href} onClick={onClose}
              className="block py-3 px-4 text-gray-700 hover:bg-pink-50 hover:text-pink-600 rounded-lg">
              {item.name}
            </Link>
          ))}
        </nav>
        <div className="p-4 border-t flex gap-4">
          <Link href={instagram || "https://instagram.com/bahor_ensemble"} target="_blank" className="text-pink-600 hover:text-pink-700">
            <InstagramIcon className="w-6 h-6" />
          </Link>
          <Link href={telegram || "https://t.me/bahor_ensemble"} target="_blank" className="text-pink-600 hover:text-pink-700">
            <TelegramIcon className="w-6 h-6" />
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedMember, setSelectedMember] = useState<TeamMemberDisplay | null>(null);
  const [selectedNews, setSelectedNews] = useState<NewsArticle | null>(null);
  const [loading, setLoading] = useState(true);

  // Site config from Supabase
  const [config, setConfig] = useState<SiteConfigData>({
    site: siteData.site,
    hero: siteData.hero,
    history: siteData.history,
    about: siteData.about,
    repertoire: siteData.repertoire,
    contact: siteData.contact,
    navigation: siteData.navigation
  });

  // Data from separate tables
  const [galleryImages, setGalleryImages] = useState<GalleryImage[]>([]);
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [newsArticles, setNewsArticles] = useState<NewsArticle[]>([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);

    if (isSupabaseConfigured()) {
      const [siteConfig, gallery, team, news] = await Promise.all([
        getAllSiteConfig(),
        getGalleryImages(),
        getTeamMembers(),
        getNewsArticles()
      ]);

      if (siteConfig && Object.keys(siteConfig).length > 0) {
        setConfig({
          site: (siteConfig.site as typeof siteData.site) || siteData.site,
          hero: (siteConfig.hero as typeof siteData.hero) || siteData.hero,
          history: (siteConfig.history as typeof siteData.history) || siteData.history,
          about: (siteConfig.about as typeof siteData.about & { image?: string }) || siteData.about,
          repertoire: (siteConfig.repertoire as typeof siteData.repertoire) || siteData.repertoire,
          contact: (siteConfig.contact as typeof siteData.contact) || siteData.contact,
          navigation: (siteConfig.navigation as typeof siteData.navigation) || siteData.navigation
        });
      }

      setGalleryImages(gallery);
      setTeamMembers(team);
      setNewsArticles(news);
    }

    setLoading(false);
  };

  // Convert team members for display
  const displayTeam: TeamMemberDisplay[] = teamMembers.length > 0
    ? teamMembers.map(m => ({
      id: m.id,
      name: m.name,
      position: m.position,
      image_url: m.image_url,
      bio: m.bio
    }))
    : siteData.team.members.map(m => ({
      name: m.name,
      position: m.position,
      image: m.image,
      bio: m.bio
    }));

  const navigation = config.navigation;

  return (
    <main className="min-h-screen">
      <MobileMenu isOpen={mobileMenuOpen} onClose={() => setMobileMenuOpen(false)} navigation={navigation} instagram={config.site.instagram} telegram={config.site.telegram} />
      <TeamMemberModal member={selectedMember} onClose={() => setSelectedMember(null)} />
      <NewsModal article={selectedNews} onClose={() => setSelectedNews(null)} />

      {/* Navigation */}
      <nav className="fixed top-0 w-full bg-white/95 backdrop-blur-md shadow-lg z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link href="#hero" className="text-lg sm:text-xl font-bold text-pink-600 hover:text-pink-700">
              {config.site.logo}
            </Link>
            <div className="hidden md:flex space-x-4 lg:space-x-6">
              {navigation.map((item, index) => (
                <Link key={`nav-${index}`} href={item.href}
                  className="text-gray-700 hover:text-pink-600 font-medium transition-all duration-300 hover:-translate-y-0.5">
                  {item.name}
                </Link>
              ))}
            </div>
            <div className="flex items-center gap-3">
              <Link href={config.site.instagram || "https://instagram.com/bahor_ensemble"} target="_blank" className="text-pink-600 hover:text-pink-700 hidden sm:block">
                <InstagramIcon className="w-5 h-5" />
              </Link>
              <Link href={config.site.telegram || "https://t.me/bahor_ensemble"} target="_blank" className="text-pink-600 hover:text-pink-700 hidden sm:block">
                <TelegramIcon className="w-5 h-5" />
              </Link>
              <button onClick={() => setMobileMenuOpen(true)} className="md:hidden p-2 text-gray-700 hover:text-pink-600">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section id="hero" className="min-h-screen flex items-center justify-center relative">
        {/* Background Image */}
        {config.hero.backgroundImage?.startsWith('http') ? (
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `url(${config.hero.backgroundImage})` }}
          >
            <div className="absolute inset-0 bg-gradient-to-b from-pink-100/80 via-rose-50/70 to-pink-50/80"></div>
          </div>
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-pink-100 via-rose-50 to-pink-50"></div>
        )}

        <div className="relative z-10 text-center max-w-4xl mx-auto px-4 py-20 mt-16">
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-pink-600 to-rose-500 mb-6 leading-tight animate-fadeInUp">
            {config.hero.title}
          </h1>
          <p className="text-base sm:text-lg md:text-xl text-gray-700 mb-8 leading-relaxed px-4 animate-fadeInUp animation-delay-200 max-w-3xl mx-auto">
            {config.hero.subtitle}
          </p>
          <Link href="#tarix"
            className="inline-flex items-center gap-2 px-6 sm:px-8 py-3 sm:py-4 bg-gradient-to-r from-pink-500 to-rose-500 text-white font-semibold rounded-full shadow-lg hover:shadow-2xl hover:shadow-pink-500/30 transform hover:-translate-y-1 hover:scale-105 transition-all duration-300 animate-fadeInUp animation-delay-400">
            {config.hero.buttonText}
            <svg className="w-5 h-5 animate-bounce" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </Link>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 animate-bounce">
          <svg className="w-6 h-6 text-pink-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
          </svg>
        </div>
      </section>

      {/* History Section */}
      <section id="tarix" className="py-16 sm:py-20 bg-rose-50">
        <div className="max-w-6xl mx-auto px-4">
          <h2 className="text-3xl sm:text-4xl font-bold text-center text-pink-600 mb-4 underline decoration-pink-400 decoration-4 underline-offset-8">
            {config.history.title}
          </h2>
          <p className="text-gray-600 text-center max-w-4xl mx-auto mb-12 leading-relaxed text-sm sm:text-base">
            {config.history.description}
          </p>

          <div className="bg-gradient-to-r from-pink-500 to-rose-500 rounded-2xl p-4 sm:p-6 text-white mb-12 shadow-xl hover:shadow-2xl hover:shadow-pink-500/20 transition-all duration-500 hover:-translate-y-1">
            <h3 className="text-lg sm:text-xl font-bold mb-4 text-yellow-300">Yangi davr va qayta tiklanish</h3>
            <p className="leading-relaxed mb-4 text-sm sm:text-base">
              O&apos;zbekiston Respublikasi Prezidentining 2020-yil 4-fevralda PQ-4584-son qaroriga asosan &ldquo;Bahor&rdquo; davlat raqs ansambli faoliyati qayta tiklangan mamlakatimiz madaniy hayotida muhim voqea bo&apos;ldi.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
            {config.history.timeline.map((item, index) => (
              <div key={index}
                className="group bg-white rounded-xl p-4 sm:p-6 text-center shadow-lg hover:shadow-2xl transition-all duration-500 border-t-4 border-pink-500 hover:-translate-y-2 hover:scale-105">
                <div className="text-2xl sm:text-3xl font-bold text-pink-600 mb-2 group-hover:scale-110 transition-transform duration-300">{item.year}</div>
                <p className="text-gray-700 text-xs sm:text-sm font-medium">{item.title}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About Mukarrama Section */}
      <section id="mukarrama" className="py-16 sm:py-20 bg-white">
        <div className="max-w-6xl mx-auto px-4">
          <h2 className="text-3xl sm:text-4xl font-bold text-center text-pink-600 mb-12 underline decoration-pink-400 decoration-4 underline-offset-8">
            {config.about.title}
          </h2>
          <div className="grid md:grid-cols-2 gap-8 md:gap-12 items-center">
            <div className="relative order-2 md:order-1 group">
              <div className="aspect-[3/4] bg-gray-200 rounded-2xl overflow-hidden shadow-2xl">
                {config.about.image?.startsWith('http') ? (
                  <img src={config.about.image} alt={config.about.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-gray-300 to-gray-400 flex items-center justify-center group-hover:scale-110 transition-transform duration-700">
                    <span className="text-6xl">👩‍🎨</span>
                  </div>
                )}
              </div>
            </div>
            <div className="order-1 md:order-2">
              <p className="text-gray-600 mb-4 leading-relaxed text-sm sm:text-base">{config.about.subtitle}</p>
              <p className="text-gray-600 mb-4 leading-relaxed text-sm sm:text-base">{config.about.bio1}</p>
              <p className="text-gray-600 mb-6 leading-relaxed text-sm sm:text-base">{config.about.bio2}</p>
              <div className="bg-gradient-to-r from-pink-50 to-rose-50 border-l-4 border-pink-500 p-4 rounded-r-lg shadow-lg">
                <p className="italic text-pink-700 font-medium text-sm sm:text-base">&ldquo;{config.about.quote}&rdquo;</p>
                <p className="text-pink-600 mt-2 text-sm">— {config.about.quoteAuthor}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Repertoire Section */}
      <section id="repertuar" className="py-16 sm:py-20 bg-rose-50">
        <div className="max-w-6xl mx-auto px-4">
          <h2 className="text-3xl sm:text-4xl font-bold text-center text-pink-600 mb-4 underline decoration-pink-400 decoration-4 underline-offset-8">
            {config.repertoire.title}
          </h2>
          <p className="text-gray-600 text-center mb-12 text-sm sm:text-base">{config.repertoire.description}</p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
            {config.repertoire.categories.map((category, index) => (
              <div key={index}
                className="group bg-white rounded-xl p-4 sm:p-6 text-center shadow-lg hover:shadow-2xl transform hover:-translate-y-3 hover:scale-105 transition-all duration-500 cursor-pointer">
                <span className="text-3xl sm:text-4xl mb-4 block group-hover:scale-125 group-hover:rotate-12 transition-transform duration-500">{category.icon}</span>
                <h3 className="text-sm sm:text-lg font-bold text-pink-600 mb-2">{category.title}</h3>
                <p className="text-gray-600 text-xs sm:text-sm">{category.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Gallery Section */}
      <section id="galereya" className="py-16 sm:py-20 bg-white">
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex justify-between items-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-pink-600 underline decoration-pink-400 decoration-4 underline-offset-8">
              Galereya
            </h2>
            <Link href="/gallery"
              className="px-4 py-2 bg-gradient-to-r from-pink-500 to-rose-500 text-white font-semibold rounded-full hover:shadow-lg hover:scale-105 transition-all duration-300 text-sm">
              Hammasini ko&apos;rish →
            </Link>
          </div>

          {galleryImages.length === 0 && !loading ? (
            <div className="text-center py-12 text-gray-500">
              <p className="text-5xl mb-4">🖼️</p>
              <p>Rasmlar admin paneldan qo&apos;shiladi</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-4">
              {galleryImages.slice(0, 8).map((image) => (
                <div key={image.id}
                  className="group aspect-square bg-gradient-to-br from-pink-200 to-rose-300 rounded-xl overflow-hidden shadow-lg hover:shadow-2xl transform hover:scale-110 transition-all duration-500 cursor-pointer relative">
                  <img src={image.url} alt={image.alt} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                  <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-3 opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-2 group-hover:translate-y-0">
                    <p className="text-white text-xs font-medium">{image.alt}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* News Section */}
      <section id="yangiliklar" className="py-16 sm:py-20 bg-white">
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex justify-between items-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-pink-600 underline decoration-green-500 decoration-4 underline-offset-8">
              Yangiliklar
            </h2>
            <Link href="/news"
              className="px-4 py-2 bg-gradient-to-r from-pink-500 to-rose-500 text-white font-semibold rounded-full hover:shadow-lg hover:scale-105 transition-all duration-300 text-sm">
              Hammasini ko&apos;rish →
            </Link>
          </div>

          {newsArticles.length === 0 && !loading ? (
            <div className="text-center py-12 text-gray-500">
              <p className="text-5xl mb-4">📰</p>
              <p>Yangiliklar admin paneldan qo&apos;shiladi</p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-6 sm:gap-8">
              {newsArticles.slice(0, 3).map((article) => (
                <div key={article.id} onClick={() => setSelectedNews(article)}
                  className="group bg-white rounded-2xl p-6 shadow-lg hover:shadow-2xl transition-all duration-500 border border-gray-100 hover:border-pink-200 hover:-translate-y-2 cursor-pointer">
                  <div className="flex items-center gap-2 text-green-600 text-sm mb-3">
                    <CalendarIcon className="w-4 h-4 group-hover:scale-110 transition-transform duration-300" />
                    <span className="text-pink-500">{article.date}</span>
                  </div>
                  <h3 className="text-lg sm:text-xl font-bold text-green-600 mb-3 leading-tight group-hover:text-pink-600 transition-colors duration-300">
                    {article.title}
                  </h3>
                  <p className="text-gray-600 text-sm leading-relaxed">{article.excerpt}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Team Section */}
      <section id="rahbariyat" className="py-16 sm:py-20 bg-rose-100">
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-3xl sm:text-4xl font-bold text-pink-600 underline decoration-green-500 decoration-4 underline-offset-8">
              Rahbariyat
            </h2>
            <Link href="/team"
              className="px-4 py-2 bg-gradient-to-r from-pink-500 to-rose-500 text-white font-semibold rounded-full hover:shadow-lg hover:scale-105 transition-all duration-300 text-sm">
              Hammasini ko&apos;rish →
            </Link>
          </div>
          <p className="text-gray-600 mb-12 text-sm sm:text-base">&quot;Bahor&quot; ansambli professional jamoasi</p>

          {displayTeam.length === 0 && !loading ? (
            <div className="text-center py-12 text-gray-500">
              <p className="text-5xl mb-4">👥</p>
              <p>Jamoa a&apos;zolari admin paneldan qo&apos;shiladi</p>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-6">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 w-full max-w-4xl">
                {displayTeam.slice(0, 3).map((member, index) => (
                  <div key={member.id || index} onClick={() => setSelectedMember(member)}
                    className="group bg-white rounded-2xl p-6 text-center shadow-lg hover:shadow-2xl transition-all duration-500 cursor-pointer hover:-translate-y-3 hover:scale-105 hover:border-2 hover:border-violet-400">
                    <div className="w-24 h-24 sm:w-28 sm:h-28 mx-auto mb-4 rounded-full bg-gradient-to-br from-pink-100 to-rose-100 flex items-center justify-center overflow-hidden ring-4 ring-pink-400 ring-offset-2 group-hover:ring-violet-500 transition-all duration-500 group-hover:scale-110">
                      {(member.image_url || member.image)?.startsWith('http') ? (
                        <img src={member.image_url || member.image} alt={member.name} className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-4xl">👤</span>
                      )}
                    </div>
                    <h3 className="font-bold text-gray-800 mb-2 text-sm sm:text-base group-hover:text-violet-600">{member.name}</h3>
                    <p className="text-green-600 text-xs sm:text-sm leading-relaxed">{member.position}</p>
                  </div>
                ))}
              </div>
              {displayTeam.length > 3 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 w-full max-w-2xl">
                  {displayTeam.slice(3, 5).map((member, index) => (
                    <div key={member.id || (index + 3)} onClick={() => setSelectedMember(member)}
                      className="group bg-white rounded-2xl p-6 text-center shadow-lg hover:shadow-2xl transition-all duration-500 cursor-pointer hover:-translate-y-3 hover:scale-105 hover:border-2 hover:border-violet-400">
                      <div className="w-24 h-24 sm:w-28 sm:h-28 mx-auto mb-4 rounded-full bg-gradient-to-br from-pink-100 to-rose-100 flex items-center justify-center overflow-hidden ring-4 ring-pink-400 ring-offset-2 group-hover:ring-violet-500 transition-all duration-500 group-hover:scale-110">
                        {(member.image_url || member.image)?.startsWith('http') ? (
                          <img src={member.image_url || member.image} alt={member.name} className="w-full h-full object-cover" />
                        ) : (
                          <span className="text-4xl">👤</span>
                        )}
                      </div>
                      <h3 className="font-bold text-gray-800 mb-2 text-sm sm:text-base group-hover:text-violet-600">{member.name}</h3>
                      <p className="text-green-600 text-xs sm:text-sm leading-relaxed">{member.position}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Contact Section */}
      <section id="aloqa" className="py-16 sm:py-20 bg-rose-50">
        <div className="max-w-4xl mx-auto px-4">
          <h2 className="text-3xl sm:text-4xl font-bold text-center text-pink-600 mb-4 underline decoration-pink-400 decoration-4 underline-offset-8">
            {config.contact.title}
          </h2>
          <h3 className="text-xl sm:text-2xl text-center text-gray-700 mb-4">{config.contact.sectionTitle}</h3>
          <p className="text-gray-600 text-center mb-12 text-sm sm:text-base">{config.contact.description}</p>
          <div className="grid sm:grid-cols-3 gap-4 sm:gap-6">
            <div className="group bg-white rounded-xl p-6 text-center shadow-lg hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 hover:scale-105">
              <span className="text-3xl sm:text-4xl mb-4 block text-pink-500 group-hover:scale-125 transition-transform duration-500">{config.contact.address.icon}</span>
              <h4 className="text-lg font-bold text-pink-600 mb-2">{config.contact.address.title}</h4>
              <p className="text-gray-600 text-sm">{config.contact.address.content}</p>
            </div>
            <div className="group bg-white rounded-xl p-6 text-center shadow-lg hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 hover:scale-105">
              <span className="text-3xl sm:text-4xl mb-4 block text-pink-500 group-hover:scale-125 transition-transform duration-500">{config.contact.phone.icon}</span>
              <h4 className="text-lg font-bold text-pink-600 mb-2">{config.contact.phone.title}</h4>
              <p className="text-gray-600 text-sm">{config.contact.phone.content}</p>
            </div>
            <div className="group bg-white rounded-xl p-6 text-center shadow-lg hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 hover:scale-105">
              <span className="text-3xl sm:text-4xl mb-4 block text-pink-500 group-hover:scale-125 transition-transform duration-500">{config.contact.email.icon}</span>
              <h4 className="text-lg font-bold text-pink-600 mb-2">{config.contact.email.title}</h4>
              <p className="text-gray-600 text-sm">{config.contact.email.content}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gradient-to-r from-pink-500 to-rose-500 text-white py-8">
        <div className="max-w-6xl mx-auto px-4 text-center">
          <p className="mb-4 text-sm sm:text-base">{config.site.footer}</p>
          <div className="flex justify-center gap-4">
            <Link href={config.site.instagram || "https://instagram.com/bahor_ensemble"} target="_blank" className="hover:scale-125 transition-all duration-300 hover:rotate-12">
              <InstagramIcon className="w-6 h-6" />
            </Link>
            <Link href={config.site.telegram || "https://t.me/bahor_ensemble"} target="_blank" className="hover:scale-125 transition-all duration-300 hover:-rotate-12">
              <TelegramIcon className="w-6 h-6" />
            </Link>
          </div>
        </div>
      </footer>

      <style jsx global>{`
                @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
                @keyframes fadeInUp { from { opacity: 0; transform: translateY(30px); } to { opacity: 1; transform: translateY(0); } }
                @keyframes scaleIn { from { opacity: 0; transform: scale(0.8); } to { opacity: 1; transform: scale(1); } }
                @keyframes slideIn { from { transform: translateX(100%); } to { transform: translateX(0); } }
                .animate-fadeIn { animation: fadeIn 0.3s ease-out; }
                .animate-fadeInUp { animation: fadeInUp 0.8s ease-out forwards; }
                .animate-scaleIn { animation: scaleIn 0.3s ease-out; }
                .animate-slideIn { animation: slideIn 0.3s ease-out; }
                .animation-delay-200 { animation-delay: 0.2s; opacity: 0; }
                .animation-delay-400 { animation-delay: 0.4s; opacity: 0; }
            `}</style>
    </main>
  );
}
