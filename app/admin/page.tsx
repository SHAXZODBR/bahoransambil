"use client";

import { useState, useEffect } from "react";
import { siteData } from "@/lib/data";
import { supabase, updateSiteConfig, getAllSiteConfig } from "@/lib/supabase";
import Link from "next/link";

type SiteDataType = typeof siteData;

export default function AdminPage() {
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [activeSection, setActiveSection] = useState("hero");
    const [data, setData] = useState<SiteDataType>(siteData);
    const [saved, setSaved] = useState(false);
    const [loading, setLoading] = useState(false);
    const [supabaseConnected, setSupabaseConnected] = useState(false);

    // Load data from Supabase on mount
    useEffect(() => {
        const auth = localStorage.getItem("bahor_admin_auth");
        if (auth === "true") {
            setIsLoggedIn(true);
        }

        loadDataFromSupabase();
    }, []);

    const loadDataFromSupabase = async () => {
        setLoading(true);
        try {
            const config = await getAllSiteConfig();
            if (config) {
                setSupabaseConnected(true);
                // Merge with default data to ensure all fields exist
                setData(prev => ({
                    ...prev,
                    site: config.site as typeof siteData.site || prev.site,
                    navigation: config.navigation as typeof siteData.navigation || prev.navigation,
                    hero: config.hero as typeof siteData.hero || prev.hero,
                    history: config.history as typeof siteData.history || prev.history,
                    about: config.about as typeof siteData.about || prev.about,
                    repertoire: config.repertoire as typeof siteData.repertoire || prev.repertoire,
                    gallery: config.gallery as typeof siteData.gallery || prev.gallery,
                    team: config.team as typeof siteData.team || prev.team,
                    news: config.news as typeof siteData.news || prev.news,
                    contact: config.contact as typeof siteData.contact || prev.contact,
                }));
            } else {
                // Fallback to localStorage if Supabase not configured
                const savedData = localStorage.getItem("bahor_website_data");
                if (savedData) {
                    setData(JSON.parse(savedData));
                }
            }
        } catch (e) {
            console.error("Error loading data:", e);
            // Fallback to localStorage
            const savedData = localStorage.getItem("bahor_website_data");
            if (savedData) {
                setData(JSON.parse(savedData));
            }
        }
        setLoading(false);
    };

    const handleLogin = (e: React.FormEvent) => {
        e.preventDefault();
        if (username === "admin" && password === "bahor2025") {
            localStorage.setItem("bahor_admin_auth", "true");
            setIsLoggedIn(true);
            setError("");
        } else {
            setError("Noto'g'ri login yoki parol");
        }
    };

    const handleLogout = () => {
        localStorage.removeItem("bahor_admin_auth");
        setIsLoggedIn(false);
    };

    const saveChanges = async () => {
        setLoading(true);
        try {
            if (supabaseConnected) {
                // Save each section to Supabase
                const sections = ['site', 'navigation', 'hero', 'history', 'about', 'repertoire', 'gallery', 'team', 'news', 'contact'] as const;

                for (const section of sections) {
                    await updateSiteConfig(section, data[section] as Record<string, unknown>);
                }
            }

            // Also save to localStorage as backup
            localStorage.setItem("bahor_website_data", JSON.stringify(data));

            setSaved(true);
            setTimeout(() => setSaved(false), 3000);
        } catch (e) {
            console.error("Error saving data:", e);
            setError("Saqlashda xatolik yuz berdi");
        }
        setLoading(false);
    };

    const updateHero = (field: keyof typeof data.hero, value: string) => {
        setData(prev => ({
            ...prev,
            hero: { ...prev.hero, [field]: value }
        }));
    };

    const updateAbout = (field: keyof typeof data.about, value: string) => {
        setData(prev => ({
            ...prev,
            about: { ...prev.about, [field]: value }
        }));
    };

    const updateContact = (section: "address" | "phone" | "email", value: string) => {
        setData(prev => ({
            ...prev,
            contact: {
                ...prev.contact,
                [section]: { ...prev.contact[section], content: value }
            }
        }));
    };

    const updateTeamMember = (index: number, field: string, value: string) => {
        setData(prev => ({
            ...prev,
            team: {
                ...prev.team,
                members: prev.team.members.map((m, i) =>
                    i === index ? { ...m, [field]: value } : m
                )
            }
        }));
    };

    const updateNewsArticle = (index: number, field: string, value: string) => {
        setData(prev => ({
            ...prev,
            news: {
                ...prev.news,
                articles: prev.news.articles.map((a, i) =>
                    i === index ? { ...a, [field]: value } : a
                )
            }
        }));
    };

    const addNewsArticle = () => {
        setData(prev => ({
            ...prev,
            news: {
                ...prev.news,
                articles: [
                    ...prev.news.articles,
                    {
                        date: new Date().toLocaleDateString('uz-UZ', { day: 'numeric', month: 'long', year: 'numeric' }),
                        title: "Yangi yangilik",
                        excerpt: "Yangilik matni...",
                        image: "/images/news-new.jpg"
                    }
                ]
            }
        }));
    };

    const removeNewsArticle = (index: number) => {
        setData(prev => ({
            ...prev,
            news: {
                ...prev.news,
                articles: prev.news.articles.filter((_, i) => i !== index)
            }
        }));
    };

    const addTeamMember = () => {
        setData(prev => ({
            ...prev,
            team: {
                ...prev.team,
                members: [
                    ...prev.team.members,
                    {
                        name: "Yangi a'zo",
                        position: "Lavozim",
                        image: "/images/team-new.jpg",
                        bio: "A'zo haqida ma'lumot..."
                    }
                ]
            }
        }));
    };

    const removeTeamMember = (index: number) => {
        setData(prev => ({
            ...prev,
            team: {
                ...prev.team,
                members: prev.team.members.filter((_, i) => i !== index)
            }
        }));
    };

    if (!isLoggedIn) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-pink-500 to-rose-500 flex items-center justify-center p-4">
                <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md">
                    <h1 className="text-3xl font-bold text-center mb-2">🎭 Admin Panel</h1>
                    <h2 className="text-xl text-pink-600 text-center mb-8">Bahor Ensemble</h2>

                    <form onSubmit={handleLogin} className="space-y-6">
                        <div>
                            <label className="block text-gray-700 font-medium mb-2">Login</label>
                            <input
                                type="text"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-pink-500 focus:outline-none"
                                placeholder="admin"
                            />
                        </div>
                        <div>
                            <label className="block text-gray-700 font-medium mb-2">Parol</label>
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-pink-500 focus:outline-none"
                                placeholder="••••••••"
                            />
                        </div>
                        {error && <p className="text-red-500 text-center">{error}</p>}
                        <button
                            type="submit"
                            className="w-full py-3 bg-gradient-to-r from-pink-500 to-rose-500 text-white font-semibold rounded-xl hover:opacity-90 transition"
                        >
                            Kirish
                        </button>
                    </form>
                    <p className="text-gray-500 text-center mt-4 text-sm">
                        Default: admin / bahor2025
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen flex flex-col md:flex-row">
            {/* Sidebar */}
            <aside className="w-full md:w-64 bg-white shadow-lg md:fixed md:h-full">
                <div className="p-6 border-b flex justify-between items-center">
                    <h2 className="text-xl font-bold text-pink-600">🎭 Bahor Admin</h2>
                    {/* Connection status */}
                    <div className={`w-3 h-3 rounded-full ${supabaseConnected ? 'bg-green-500' : 'bg-yellow-500'}`}
                        title={supabaseConnected ? 'Supabase connected' : 'Using localStorage'}></div>
                </div>
                <nav className="p-4 space-y-1 flex flex-wrap md:flex-col gap-1">
                    {[
                        { id: "hero", name: "🏠 Hero", },
                        { id: "history", name: "📅 Tarix", },
                        { id: "about", name: "👤 Mukarrama", },
                        { id: "repertoire", name: "🎭 Repertuar", },
                        { id: "gallery", name: "🖼️ Galereya", },
                        { id: "news", name: "📰 Yangiliklar", },
                        { id: "team", name: "👥 Rahbariyat", },
                        { id: "contact", name: "📞 Aloqa", },
                    ].map(item => (
                        <button
                            key={item.id}
                            onClick={() => setActiveSection(item.id)}
                            className={`w-auto md:w-full text-left px-3 py-2 md:px-4 md:py-3 rounded-lg transition text-sm md:text-base ${activeSection === item.id
                                ? "bg-pink-50 text-pink-600 font-medium"
                                : "text-gray-600 hover:bg-gray-50"
                                }`}
                        >
                            {item.name}
                        </button>
                    ))}
                    <hr className="my-2 md:my-4 hidden md:block" />
                    <Link
                        href="/"
                        target="_blank"
                        className="block px-3 py-2 md:px-4 md:py-3 text-gray-600 hover:bg-gray-50 rounded-lg text-sm md:text-base"
                    >
                        👁️ Saytni ko&apos;rish
                    </Link>
                    <button
                        onClick={handleLogout}
                        className="w-auto md:w-full text-left px-3 py-2 md:px-4 md:py-3 text-gray-600 hover:bg-gray-50 rounded-lg text-sm md:text-base"
                    >
                        🚪 Chiqish
                    </button>
                </nav>
            </aside>

            {/* Main Content */}
            <main className="md:ml-64 flex-1 p-4 md:p-8 bg-gray-50">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
                    <div>
                        <h1 className="text-2xl md:text-3xl font-bold text-gray-800">
                            {activeSection === "hero" && "Hero Section"}
                            {activeSection === "history" && "Tarix"}
                            {activeSection === "about" && "Mukarrama Turg'unboyeva"}
                            {activeSection === "repertoire" && "Repertuar"}
                            {activeSection === "gallery" && "Galereya"}
                            {activeSection === "team" && "Rahbariyat"}
                            {activeSection === "news" && "Yangiliklar"}
                            {activeSection === "contact" && "Aloqa"}
                        </h1>
                        {!supabaseConnected && (
                            <p className="text-yellow-600 text-sm mt-1">
                                ⚠️ Supabase ulanmagan. Ma&apos;lumotlar localStorage da saqlanadi.
                            </p>
                        )}
                    </div>
                    <div className="flex gap-2 sm:gap-4 w-full sm:w-auto">
                        <button
                            onClick={() => setData(siteData)}
                            className="flex-1 sm:flex-none px-4 sm:px-6 py-2 border-2 border-pink-500 text-pink-500 rounded-lg hover:bg-pink-50 text-sm"
                        >
                            Qayta tiklash
                        </button>
                        <button
                            onClick={saveChanges}
                            disabled={loading}
                            className="flex-1 sm:flex-none px-4 sm:px-6 py-2 bg-gradient-to-r from-pink-500 to-rose-500 text-white rounded-lg hover:opacity-90 disabled:opacity-50 text-sm"
                        >
                            {loading ? "Saqlanmoqda..." : "Saqlash"}
                        </button>
                    </div>
                </div>

                {saved && (
                    <div className="fixed top-4 right-4 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg z-50">
                        ✓ Muvaffaqiyatli saqlandi!
                    </div>
                )}

                <div className="bg-white rounded-2xl shadow-lg p-4 md:p-8">
                    {/* Hero Editor */}
                    {activeSection === "hero" && (
                        <div className="space-y-6">
                            <div>
                                <label className="block text-gray-700 font-medium mb-2">Sarlavha</label>
                                <input
                                    type="text"
                                    value={data.hero.title}
                                    onChange={(e) => updateHero("title", e.target.value)}
                                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-pink-500 focus:outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-gray-700 font-medium mb-2">Tavsif</label>
                                <textarea
                                    value={data.hero.subtitle}
                                    onChange={(e) => updateHero("subtitle", e.target.value)}
                                    rows={4}
                                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-pink-500 focus:outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-gray-700 font-medium mb-2">Tugma matni</label>
                                <input
                                    type="text"
                                    value={data.hero.buttonText}
                                    onChange={(e) => updateHero("buttonText", e.target.value)}
                                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-pink-500 focus:outline-none"
                                />
                            </div>
                        </div>
                    )}

                    {/* About Editor */}
                    {activeSection === "about" && (
                        <div className="space-y-6">
                            <div>
                                <label className="block text-gray-700 font-medium mb-2">Sarlavha</label>
                                <input
                                    type="text"
                                    value={data.about.title}
                                    onChange={(e) => updateAbout("title", e.target.value)}
                                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-pink-500 focus:outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-gray-700 font-medium mb-2">Subtitle</label>
                                <textarea
                                    value={data.about.subtitle}
                                    onChange={(e) => updateAbout("subtitle", e.target.value)}
                                    rows={3}
                                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-pink-500 focus:outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-gray-700 font-medium mb-2">Biografiya 1</label>
                                <textarea
                                    value={data.about.bio1}
                                    onChange={(e) => updateAbout("bio1", e.target.value)}
                                    rows={3}
                                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-pink-500 focus:outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-gray-700 font-medium mb-2">Biografiya 2</label>
                                <textarea
                                    value={data.about.bio2}
                                    onChange={(e) => updateAbout("bio2", e.target.value)}
                                    rows={3}
                                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-pink-500 focus:outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-gray-700 font-medium mb-2">Iqtibos</label>
                                <textarea
                                    value={data.about.quote}
                                    onChange={(e) => updateAbout("quote", e.target.value)}
                                    rows={2}
                                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-pink-500 focus:outline-none"
                                />
                            </div>
                        </div>
                    )}

                    {/* Team Editor */}
                    {activeSection === "team" && (
                        <div className="space-y-6">
                            <div className="flex justify-between items-center">
                                <h3 className="text-lg font-medium text-gray-700">Jamoa a&apos;zolari</h3>
                                <button
                                    onClick={addTeamMember}
                                    className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 text-sm"
                                >
                                    + Yangi a&apos;zo
                                </button>
                            </div>
                            {data.team.members.map((member, index) => (
                                <div key={index} className="bg-gray-50 p-4 md:p-6 rounded-xl">
                                    <div className="flex justify-between items-center mb-4">
                                        <h3 className="font-medium text-pink-600">A&apos;zo #{index + 1}</h3>
                                        <button
                                            onClick={() => removeTeamMember(index)}
                                            className="px-3 py-1 bg-red-500 text-white rounded text-sm hover:bg-red-600"
                                        >
                                            O&apos;chirish
                                        </button>
                                    </div>
                                    <div className="grid md:grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-gray-700 text-sm mb-1">Ism</label>
                                            <input
                                                type="text"
                                                value={member.name}
                                                onChange={(e) => updateTeamMember(index, "name", e.target.value)}
                                                className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-pink-500 focus:outline-none"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-gray-700 text-sm mb-1">Lavozim</label>
                                            <input
                                                type="text"
                                                value={member.position}
                                                onChange={(e) => updateTeamMember(index, "position", e.target.value)}
                                                className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-pink-500 focus:outline-none"
                                            />
                                        </div>
                                    </div>
                                    <div className="mt-4">
                                        <label className="block text-gray-700 text-sm mb-1">Biografiya</label>
                                        <textarea
                                            value={member.bio || ""}
                                            onChange={(e) => updateTeamMember(index, "bio", e.target.value)}
                                            rows={3}
                                            className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-pink-500 focus:outline-none"
                                            placeholder="A'zo haqida qisqacha ma'lumot..."
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* News Editor */}
                    {activeSection === "news" && (
                        <div className="space-y-6">
                            <div className="flex justify-between items-center">
                                <h3 className="text-lg font-medium text-gray-700">Yangiliklar</h3>
                                <button
                                    onClick={addNewsArticle}
                                    className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 text-sm"
                                >
                                    + Yangi yangilik
                                </button>
                            </div>
                            {data.news.articles.map((article, index) => (
                                <div key={index} className="bg-gray-50 p-4 md:p-6 rounded-xl">
                                    <div className="flex justify-between items-center mb-4">
                                        <h3 className="font-medium text-pink-600">Yangilik #{index + 1}</h3>
                                        <button
                                            onClick={() => removeNewsArticle(index)}
                                            className="px-3 py-1 bg-red-500 text-white rounded text-sm hover:bg-red-600"
                                        >
                                            O&apos;chirish
                                        </button>
                                    </div>
                                    <div className="space-y-4">
                                        <div className="grid md:grid-cols-2 gap-4">
                                            <div>
                                                <label className="block text-gray-700 text-sm mb-1">Sana</label>
                                                <input
                                                    type="text"
                                                    value={article.date}
                                                    onChange={(e) => updateNewsArticle(index, "date", e.target.value)}
                                                    className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-pink-500 focus:outline-none"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-gray-700 text-sm mb-1">Sarlavha</label>
                                                <input
                                                    type="text"
                                                    value={article.title}
                                                    onChange={(e) => updateNewsArticle(index, "title", e.target.value)}
                                                    className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-pink-500 focus:outline-none"
                                                />
                                            </div>
                                        </div>
                                        <div>
                                            <label className="block text-gray-700 text-sm mb-1">Matn</label>
                                            <textarea
                                                value={article.excerpt}
                                                onChange={(e) => updateNewsArticle(index, "excerpt", e.target.value)}
                                                rows={3}
                                                className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-pink-500 focus:outline-none"
                                            />
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Contact Editor */}
                    {activeSection === "contact" && (
                        <div className="space-y-6">
                            <div>
                                <label className="block text-gray-700 font-medium mb-2">Manzil</label>
                                <textarea
                                    value={data.contact.address.content}
                                    onChange={(e) => updateContact("address", e.target.value)}
                                    rows={2}
                                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-pink-500 focus:outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-gray-700 font-medium mb-2">Telefon</label>
                                <input
                                    type="text"
                                    value={data.contact.phone.content}
                                    onChange={(e) => updateContact("phone", e.target.value)}
                                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-pink-500 focus:outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-gray-700 font-medium mb-2">Email</label>
                                <input
                                    type="email"
                                    value={data.contact.email.content}
                                    onChange={(e) => updateContact("email", e.target.value)}
                                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-pink-500 focus:outline-none"
                                />
                            </div>
                        </div>
                    )}

                    {/* History Info */}
                    {activeSection === "history" && (
                        <div className="space-y-6">
                            <p className="text-gray-600">
                                Tarix bo&apos;limini tahrirlash uchun <code className="bg-gray-100 px-2 py-1 rounded">lib/data.ts</code> faylini ochib, <code>history</code> ob&apos;yektini o&apos;zgartiring.
                            </p>
                            <div className="bg-pink-50 p-4 rounded-xl">
                                <h4 className="font-medium text-pink-600 mb-2">Mavjud hodisalar:</h4>
                                <ul className="space-y-2">
                                    {data.history.timeline.map((item, i) => (
                                        <li key={i} className="text-gray-700">
                                            <strong>{item.year}</strong> — {item.title}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                    )}

                    {/* Repertoire Info */}
                    {activeSection === "repertoire" && (
                        <div className="space-y-6">
                            <p className="text-gray-600">
                                Repertuar bo&apos;limini tahrirlash uchun <code className="bg-gray-100 px-2 py-1 rounded">lib/data.ts</code> faylini oching.
                            </p>
                            <div className="grid md:grid-cols-2 gap-4">
                                {data.repertoire.categories.map((cat, i) => (
                                    <div key={i} className="bg-pink-50 p-4 rounded-xl">
                                        <span className="text-2xl">{cat.icon}</span>
                                        <h4 className="font-medium text-pink-600">{cat.title}</h4>
                                        <p className="text-gray-600 text-sm">{cat.description}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Gallery Info */}
                    {activeSection === "gallery" && (
                        <div className="space-y-6">
                            <p className="text-gray-600">
                                Galereya uchun rasmlarni <code className="bg-gray-100 px-2 py-1 rounded">public/images/</code> papkasiga qo&apos;shing va <code>lib/data.ts</code> faylida yo&apos;llarini ko&apos;rsating.
                            </p>
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                {data.gallery.images.map((img, i) => (
                                    <div key={i} className="bg-pink-100 p-4 rounded-xl text-center">
                                        <span className="text-3xl">🖼️</span>
                                        <p className="text-xs text-gray-600 mt-2">{img.alt}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                {/* Supabase Setup Instructions */}
                {!supabaseConnected && (
                    <div className="mt-8 bg-yellow-50 border border-yellow-200 rounded-2xl p-4 md:p-6">
                        <h3 className="text-lg font-bold text-yellow-800 mb-4">📋 Supabase ni sozlash</h3>
                        <ol className="list-decimal list-inside space-y-2 text-yellow-700 text-sm">
                            <li>supabase.com da loyiha yarating</li>
                            <li>SQL Editor da quyidagi komandani ishga tushiring:</li>
                        </ol>
                        <pre className="bg-gray-900 text-green-400 p-4 rounded-lg mt-4 overflow-x-auto text-xs">
                            {`CREATE TABLE site_config (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  key TEXT UNIQUE NOT NULL,
  value JSONB NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE site_config ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read" ON site_config
  FOR SELECT USING (true);

CREATE POLICY "Allow public write" ON site_config
  FOR ALL USING (true);`}
                        </pre>
                        <ol className="list-decimal list-inside space-y-2 text-yellow-700 text-sm mt-4" start={3}>
                            <li>Loyiha sozlamalaridan URL va anon key ni oling</li>
                            <li><code className="bg-yellow-100 px-1 rounded">.env.local</code> faylini yarating va quyidagilarni qo&apos;shing:</li>
                        </ol>
                        <pre className="bg-gray-900 text-green-400 p-4 rounded-lg mt-2 text-xs">
                            {`NEXT_PUBLIC_SUPABASE_URL=your-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-key`}
                        </pre>
                        <ol className="list-decimal list-inside space-y-2 text-yellow-700 text-sm mt-4" start={5}>
                            <li>Serverni qayta ishga tushiring: <code className="bg-yellow-100 px-1 rounded">npm run dev</code></li>
                        </ol>
                    </div>
                )}
            </main>
        </div>
    );
}
