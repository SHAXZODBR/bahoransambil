"use client";

import { siteData } from "@/lib/data";
import Link from "next/link";
import { useState } from "react";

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

// Team Member Modal
interface TeamMember {
  name: string;
  position: string;
  image: string;
  bio?: string;
}

function TeamMemberModal({ member, onClose }: { member: TeamMember | null; onClose: () => void }) {
  if (!member) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fadeIn"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl border-4 border-violet-500 animate-scaleIn"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        {/* Profile Image */}
        <div className="w-32 h-32 mx-auto mb-6 rounded-full bg-gradient-to-br from-pink-100 to-rose-100 flex items-center justify-center text-5xl overflow-hidden ring-4 ring-pink-400 ring-offset-4 transition-transform hover:scale-105">
          <div className="w-full h-full bg-gradient-to-br from-pink-200 to-rose-200 flex items-center justify-center">
            👤
          </div>
        </div>

        {/* Name */}
        <h3 className="text-xl font-bold text-gray-800 text-center mb-2">{member.name}</h3>

        {/* Position */}
        <p className="text-green-600 text-center mb-6">{member.position}</p>

        {/* Bio/Description */}
        <p className="text-gray-600 text-center leading-relaxed">
          {member.bio || "Ma'lumot tez orada qo'shiladi."}
        </p>
      </div>
    </div>
  );
}

// Mobile Menu Component
function MobileMenu({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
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
          {siteData.navigation.map((item) => (
            <Link
              key={item.name}
              href={item.href}
              onClick={onClose}
              className="block py-3 px-4 text-gray-700 hover:bg-pink-50 hover:text-pink-600 rounded-lg transition-colors"
            >
              {item.name}
            </Link>
          ))}
        </nav>
        <div className="p-4 border-t flex gap-4">
          <Link href="https://instagram.com/bahor_ensemble" target="_blank" className="text-pink-600 hover:text-pink-700">
            <InstagramIcon className="w-6 h-6" />
          </Link>
          <Link href="https://t.me/bahor_ensemble" target="_blank" className="text-pink-600 hover:text-pink-700">
            <TelegramIcon className="w-6 h-6" />
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedMember, setSelectedMember] = useState<TeamMember | null>(null);

  return (
    <main className="min-h-screen">
      {/* Mobile Menu */}
      <MobileMenu isOpen={mobileMenuOpen} onClose={() => setMobileMenuOpen(false)} />

      {/* Team Member Modal */}
      <TeamMemberModal member={selectedMember} onClose={() => setSelectedMember(null)} />

      {/* Navigation */}
      <nav className="fixed top-0 w-full bg-white/95 backdrop-blur-md shadow-lg z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link href="#hero" className="text-lg sm:text-xl font-bold text-pink-600 hover:text-pink-700 transition-colors">
              {siteData.site.logo}
            </Link>
            <div className="hidden md:flex space-x-4 lg:space-x-6">
              {siteData.navigation.map((item) => (
                <Link
                  key={item.name}
                  href={item.href}
                  className="text-gray-700 hover:text-pink-600 font-medium transition-all duration-300 hover:-translate-y-0.5"
                >
                  {item.name}
                </Link>
              ))}
            </div>
            <div className="flex items-center gap-3">
              <Link href="https://instagram.com/bahor_ensemble" target="_blank" className="text-pink-600 hover:text-pink-700 hover:scale-110 transition-all duration-300 hidden sm:block">
                <InstagramIcon className="w-5 h-5" />
              </Link>
              <Link href="https://t.me/bahor_ensemble" target="_blank" className="text-pink-600 hover:text-pink-700 hover:scale-110 transition-all duration-300 hidden sm:block">
                <TelegramIcon className="w-5 h-5" />
              </Link>
              {/* Mobile menu button */}
              <button
                onClick={() => setMobileMenuOpen(true)}
                className="md:hidden p-2 text-gray-700 hover:text-pink-600 transition-colors"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section
        id="hero"
        className="min-h-screen flex items-center justify-center relative bg-gradient-to-br from-pink-100 via-rose-50 to-pink-50"
      >
        <div className="absolute inset-0 bg-[url('/images/hero-bg.jpg')] bg-cover bg-center opacity-20"></div>
        <div className="relative z-10 text-center max-w-4xl mx-auto px-4 py-20 mt-16">
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-pink-600 to-rose-500 mb-6 leading-tight animate-fadeInUp">
            {siteData.hero.title}
          </h1>
          <p className="text-base sm:text-lg md:text-xl text-gray-600 mb-8 leading-relaxed px-4 animate-fadeInUp animation-delay-200">
            {siteData.hero.subtitle}
          </p>
          <Link
            href="#tarix"
            className="inline-flex items-center gap-2 px-6 sm:px-8 py-3 sm:py-4 bg-gradient-to-r from-pink-500 to-rose-500 text-white font-semibold rounded-full shadow-lg hover:shadow-2xl hover:shadow-pink-500/30 transform hover:-translate-y-1 hover:scale-105 transition-all duration-300 animate-fadeInUp animation-delay-400"
          >
            {siteData.hero.buttonText}
            <svg className="w-5 h-5 animate-bounce" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </Link>
        </div>
      </section>

      {/* History Section */}
      <section id="tarix" className="py-16 sm:py-20 bg-rose-50">
        <div className="max-w-6xl mx-auto px-4">
          <h2 className="text-3xl sm:text-4xl font-bold text-center text-pink-600 mb-4 underline decoration-pink-400 decoration-4 underline-offset-8">
            {siteData.history.title}
          </h2>
          <p className="text-gray-600 text-center max-w-4xl mx-auto mb-12 leading-relaxed text-sm sm:text-base">
            {siteData.history.description}
          </p>

          {/* History Box */}
          <div className="bg-gradient-to-r from-pink-500 to-rose-500 rounded-2xl p-4 sm:p-6 text-white mb-12 shadow-xl hover:shadow-2xl hover:shadow-pink-500/20 transition-all duration-500 hover:-translate-y-1">
            <h3 className="text-lg sm:text-xl font-bold mb-4 text-yellow-300">Yangi davr va qayta tiklanish</h3>
            <p className="leading-relaxed mb-4 text-sm sm:text-base">
              O&apos;zbekiston Respublikasi Prezidentining 2020-yil 4-fevralda PQ-4584-son qaroriga asosan &ldquo;Bahor&rdquo; davlat raqs ansambli faoliyati qayta tiklangan mamlakatimiz madaniy hayotida muhim voqea bo&apos;ldi. Mazkur qaronga muvofiq xalqimiz ma&apos;naviyati va badiiy-estetik qarashlarini yuksaltiruvchida ko&apos;p asrlik boy va o&apos;ziga xos madaniyatimizning ajralmas qismi bo&apos;lgan milliy raqs san&apos;atining o&apos;rni va ahamiyati tobora ortib bormoqda.
            </p>
            <p className="leading-relaxed text-sm sm:text-base">
              Ansambl 2022-yilning dekabt oyida multisatr uchun ilk marotaba konsert dasturini ommaga havola etdi. 2023-yiling may oyida esa Mukarrama Turg&apos;unboyevaning 110 yilligi kengishlonlandi shu munosabat bilan xalqaro anjuman ham tashkil etildi.
            </p>
          </div>

          {/* Timeline */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
            {siteData.history.timeline.map((item, index) => (
              <div
                key={index}
                className="group bg-white rounded-xl p-4 sm:p-6 text-center shadow-lg hover:shadow-2xl transition-all duration-500 border-t-4 border-pink-500 hover:-translate-y-2 hover:scale-105"
              >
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
            {siteData.about.title}
          </h2>
          <div className="grid md:grid-cols-2 gap-8 md:gap-12 items-center">
            <div className="relative order-2 md:order-1 group">
              <div className="aspect-[3/4] bg-gray-200 rounded-2xl overflow-hidden shadow-2xl group-hover:shadow-3xl transition-all duration-500">
                <div className="w-full h-full bg-gradient-to-br from-gray-300 to-gray-400 flex items-center justify-center group-hover:scale-110 transition-transform duration-700">
                  <span className="text-6xl">👩‍🎨</span>
                </div>
              </div>
            </div>
            <div className="order-1 md:order-2">
              <p className="text-gray-600 mb-4 leading-relaxed text-sm sm:text-base">{siteData.about.subtitle}</p>
              <p className="text-gray-600 mb-4 leading-relaxed text-sm sm:text-base">{siteData.about.bio1}</p>
              <p className="text-gray-600 mb-6 leading-relaxed text-sm sm:text-base">{siteData.about.bio2}</p>
              <div className="bg-gradient-to-r from-pink-50 to-rose-50 border-l-4 border-pink-500 p-4 rounded-r-lg shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-x-1">
                <p className="italic text-pink-700 font-medium text-sm sm:text-base">&ldquo;{siteData.about.quote}&rdquo;</p>
                <p className="text-pink-600 mt-2 text-sm">— {siteData.about.quoteAuthor}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Repertoire Section */}
      <section id="repertuar" className="py-16 sm:py-20 bg-rose-50">
        <div className="max-w-6xl mx-auto px-4">
          <h2 className="text-3xl sm:text-4xl font-bold text-center text-pink-600 mb-4 underline decoration-pink-400 decoration-4 underline-offset-8">
            {siteData.repertoire.title}
          </h2>
          <p className="text-gray-600 text-center mb-12 text-sm sm:text-base">{siteData.repertoire.description}</p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
            {siteData.repertoire.categories.map((category, index) => (
              <div
                key={index}
                className="group bg-white rounded-xl p-4 sm:p-6 text-center shadow-lg hover:shadow-2xl transform hover:-translate-y-3 hover:scale-105 transition-all duration-500 cursor-pointer"
              >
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
          <h2 className="text-3xl sm:text-4xl font-bold text-center text-pink-600 mb-12 underline decoration-pink-400 decoration-4 underline-offset-8">
            {siteData.gallery.title}
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-4">
            {siteData.gallery.images.map((image, index) => (
              <div
                key={index}
                className="group aspect-square bg-gradient-to-br from-pink-200 to-rose-300 rounded-xl overflow-hidden shadow-lg hover:shadow-2xl transform hover:scale-110 transition-all duration-500 cursor-pointer relative"
              >
                <div className="absolute inset-0 flex items-center justify-center text-3xl sm:text-4xl opacity-50 group-hover:opacity-100 group-hover:scale-125 transition-all duration-500">
                  🎭
                </div>
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-3 opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-2 group-hover:translate-y-0">
                  <p className="text-white text-xs font-medium">{image.alt}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* News Section */}
      <section id="yangiliklar" className="py-16 sm:py-20 bg-white">
        <div className="max-w-6xl mx-auto px-4">
          <h2 className="text-3xl sm:text-4xl font-bold text-center text-pink-600 mb-12 underline decoration-green-500 decoration-4 underline-offset-8">
            {siteData.news.title}
          </h2>
          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-6 sm:gap-8">
            {siteData.news.articles.map((article, index) => (
              <div
                key={index}
                className="group bg-white rounded-2xl p-6 shadow-lg hover:shadow-2xl transition-all duration-500 border border-gray-100 hover:border-pink-200 hover:-translate-y-2"
              >
                {/* Date with calendar icon */}
                <div className="flex items-center gap-2 text-green-600 text-sm mb-3">
                  <CalendarIcon className="w-4 h-4 group-hover:scale-110 transition-transform duration-300" />
                  <span className="text-pink-500">{article.date}</span>
                </div>
                {/* Title */}
                <h3 className="text-lg sm:text-xl font-bold text-green-600 mb-3 leading-tight group-hover:text-pink-600 transition-colors duration-300">
                  {article.title}
                </h3>
                {/* Excerpt */}
                <p className="text-gray-600 text-sm leading-relaxed">
                  {article.excerpt}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section id="rahbariyat" className="py-16 sm:py-20 bg-rose-100">
        <div className="max-w-6xl mx-auto px-4">
          <h2 className="text-3xl sm:text-4xl font-bold text-center text-pink-600 mb-4 underline decoration-green-500 decoration-4 underline-offset-8">
            {siteData.team.title}
          </h2>
          <p className="text-gray-600 text-center mb-12 text-sm sm:text-base">{siteData.team.description}</p>

          {/* Team grid - 3 on top, 2 on bottom centered */}
          <div className="flex flex-col items-center gap-6">
            {/* Top row - 3 members */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 w-full max-w-4xl">
              {siteData.team.members.slice(0, 3).map((member, index) => (
                <div
                  key={index}
                  onClick={() => setSelectedMember(member)}
                  className="group bg-white rounded-2xl p-6 text-center shadow-lg hover:shadow-2xl transition-all duration-500 cursor-pointer hover:-translate-y-3 hover:scale-105 hover:border-2 hover:border-violet-400"
                >
                  {/* Circular image with pink ring */}
                  <div className="w-24 h-24 sm:w-28 sm:h-28 mx-auto mb-4 rounded-full bg-gradient-to-br from-pink-100 to-rose-100 flex items-center justify-center text-3xl overflow-hidden ring-4 ring-pink-400 ring-offset-2 group-hover:ring-violet-500 transition-all duration-500 group-hover:scale-110">
                    <div className="w-full h-full bg-gradient-to-br from-pink-200 to-rose-200 flex items-center justify-center group-hover:scale-110 transition-transform duration-500">
                      👤
                    </div>
                  </div>
                  <h3 className="font-bold text-gray-800 mb-2 text-sm sm:text-base group-hover:text-violet-600 transition-colors duration-300">{member.name}</h3>
                  <p className="text-green-600 text-xs sm:text-sm leading-relaxed">{member.position}</p>
                </div>
              ))}
            </div>

            {/* Bottom row - 2 members centered */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 w-full max-w-2xl">
              {siteData.team.members.slice(3, 5).map((member, index) => (
                <div
                  key={index + 3}
                  onClick={() => setSelectedMember(member)}
                  className="group bg-white rounded-2xl p-6 text-center shadow-lg hover:shadow-2xl transition-all duration-500 cursor-pointer hover:-translate-y-3 hover:scale-105 hover:border-2 hover:border-violet-400"
                >
                  {/* Circular image with pink ring */}
                  <div className="w-24 h-24 sm:w-28 sm:h-28 mx-auto mb-4 rounded-full bg-gradient-to-br from-pink-100 to-rose-100 flex items-center justify-center text-3xl overflow-hidden ring-4 ring-pink-400 ring-offset-2 group-hover:ring-violet-500 transition-all duration-500 group-hover:scale-110">
                    <div className="w-full h-full bg-gradient-to-br from-pink-200 to-rose-200 flex items-center justify-center group-hover:scale-110 transition-transform duration-500">
                      👤
                    </div>
                  </div>
                  <h3 className="font-bold text-gray-800 mb-2 text-sm sm:text-base group-hover:text-violet-600 transition-colors duration-300">{member.name}</h3>
                  <p className="text-green-600 text-xs sm:text-sm leading-relaxed">{member.position}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="aloqa" className="py-16 sm:py-20 bg-rose-50">
        <div className="max-w-4xl mx-auto px-4">
          <h2 className="text-3xl sm:text-4xl font-bold text-center text-pink-600 mb-4 underline decoration-pink-400 decoration-4 underline-offset-8">
            {siteData.contact.title}
          </h2>
          <h3 className="text-xl sm:text-2xl text-center text-gray-700 mb-4">{siteData.contact.sectionTitle}</h3>
          <p className="text-gray-600 text-center mb-12 text-sm sm:text-base">{siteData.contact.description}</p>
          <div className="grid sm:grid-cols-3 gap-4 sm:gap-6">
            {/* Address */}
            <div className="group bg-white rounded-xl p-6 text-center shadow-lg hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 hover:scale-105">
              <span className="text-3xl sm:text-4xl mb-4 block text-pink-500 group-hover:scale-125 transition-transform duration-500">{siteData.contact.address.icon}</span>
              <h4 className="text-lg font-bold text-pink-600 mb-2">{siteData.contact.address.title}</h4>
              <p className="text-gray-600 text-sm">{siteData.contact.address.content}</p>
            </div>
            {/* Phone */}
            <div className="group bg-white rounded-xl p-6 text-center shadow-lg hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 hover:scale-105">
              <span className="text-3xl sm:text-4xl mb-4 block text-pink-500 group-hover:scale-125 transition-transform duration-500">{siteData.contact.phone.icon}</span>
              <h4 className="text-lg font-bold text-pink-600 mb-2">{siteData.contact.phone.title}</h4>
              <p className="text-gray-600 text-sm">{siteData.contact.phone.content}</p>
            </div>
            {/* Email */}
            <div className="group bg-white rounded-xl p-6 text-center shadow-lg hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 hover:scale-105">
              <span className="text-3xl sm:text-4xl mb-4 block text-pink-500 group-hover:scale-125 transition-transform duration-500">{siteData.contact.email.icon}</span>
              <h4 className="text-lg font-bold text-pink-600 mb-2">{siteData.contact.email.title}</h4>
              <p className="text-gray-600 text-sm">{siteData.contact.email.content}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gradient-to-r from-pink-500 to-rose-500 text-white py-8">
        <div className="max-w-6xl mx-auto px-4 text-center">
          <p className="mb-4 text-sm sm:text-base">{siteData.site.footer}</p>
          <div className="flex justify-center gap-4">
            <Link href="https://instagram.com/bahor_ensemble" target="_blank" className="hover:scale-125 transition-all duration-300 hover:rotate-12">
              <InstagramIcon className="w-6 h-6" />
            </Link>
            <Link href="https://t.me/bahor_ensemble" target="_blank" className="hover:scale-125 transition-all duration-300 hover:-rotate-12">
              <TelegramIcon className="w-6 h-6" />
            </Link>
          </div>
        </div>
      </footer>

      {/* Custom CSS for animations */}
      <style jsx global>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        
        @keyframes fadeInUp {
          from { 
            opacity: 0; 
            transform: translateY(30px);
          }
          to { 
            opacity: 1; 
            transform: translateY(0);
          }
        }
        
        @keyframes scaleIn {
          from { 
            opacity: 0; 
            transform: scale(0.8);
          }
          to { 
            opacity: 1; 
            transform: scale(1);
          }
        }
        
        @keyframes slideIn {
          from { 
            transform: translateX(100%);
          }
          to { 
            transform: translateX(0);
          }
        }
        
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out;
        }
        
        .animate-fadeInUp {
          animation: fadeInUp 0.8s ease-out forwards;
        }
        
        .animate-scaleIn {
          animation: scaleIn 0.3s ease-out;
        }
        
        .animate-slideIn {
          animation: slideIn 0.3s ease-out;
        }
        
        .animation-delay-200 {
          animation-delay: 0.2s;
          opacity: 0;
        }
        
        .animation-delay-400 {
          animation-delay: 0.4s;
          opacity: 0;
        }
      `}</style>
    </main>
  );
}
