"use client";

import { useState, useEffect, useRef } from "react";
import { siteData } from "@/lib/data";
import {
    supabase,
    updateSiteConfig,
    getAllSiteConfig,
    getGalleryImages,
    addGalleryImage,
    updateGalleryImage,
    deleteGalleryImage,
    getTeamMembers,
    addTeamMember,
    updateTeamMember,
    deleteTeamMember,
    getNewsArticles,
    addNewsArticle,
    updateNewsArticle,
    deleteNewsArticle,
    uploadImage,
    GalleryImage,
    TeamMember,
    NewsArticle
} from "@/lib/supabase";
import Link from "next/link";

// Types for editable sections
interface HistoryEvent {
    year: string;
    title: string;
    description: string;
}

interface RepertoireCategory {
    icon: string;
    title: string;
    description: string;
}

interface NavigationItem {
    name: string;
    href: string;
}

interface SiteConfigData {
    site: typeof siteData.site & { instagram?: string; telegram?: string };
    hero: typeof siteData.hero;
    history: {
        title: string;
        description: string;
        timeline: HistoryEvent[];
    };
    about: typeof siteData.about & { image?: string };
    repertoire: {
        title: string;
        description: string;
        categories: RepertoireCategory[];
    };
    contact: typeof siteData.contact;
    navigation: NavigationItem[];
}

export default function AdminPage() {
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [activeSection, setActiveSection] = useState("hero");
    const [saved, setSaved] = useState(false);
    const [loading, setLoading] = useState(false);
    const [supabaseConnected, setSupabaseConnected] = useState(false);
    const [initialized, setInitialized] = useState(false);

    // Site config data (stored in site_config table)
    const [siteConfig, setSiteConfig] = useState<SiteConfigData>({
        site: siteData.site,
        hero: siteData.hero,
        history: siteData.history,
        about: siteData.about,
        repertoire: siteData.repertoire,
        contact: siteData.contact,
        navigation: siteData.navigation
    });

    // Separate table data
    const [galleryImages, setGalleryImages] = useState<GalleryImage[]>([]);
    const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
    const [newsArticles, setNewsArticles] = useState<NewsArticle[]>([]);

    // File upload refs
    const galleryFileRef = useRef<HTMLInputElement>(null);
    const teamFileRefs = useRef<{ [key: string]: HTMLInputElement | null }>({});

    useEffect(() => {
        const checkAuth = async () => {
            // First check Supabase session
            if (supabase) {
                const { data: { session } } = await supabase.auth.getSession();
                if (session) {
                    setIsLoggedIn(true);
                    return;
                }
            }
            // Fallback to localStorage
            const auth = localStorage.getItem("bahor_admin_auth");
            if (auth === "true") {
                setIsLoggedIn(true);
            }
        };

        checkAuth();
        loadAllData();
    }, []);

    const loadAllData = async () => {
        setLoading(true);
        try {
            if (supabase) {
                setSupabaseConnected(true);

                // Load site config
                const config = await getAllSiteConfig();
                if (config && Object.keys(config).length > 0) {
                    setSiteConfig({
                        site: (config.site as typeof siteData.site) || siteData.site,
                        hero: (config.hero as typeof siteData.hero) || siteData.hero,
                        history: (config.history as typeof siteData.history) || siteData.history,
                        about: (config.about as typeof siteData.about & { image?: string }) || siteData.about,
                        repertoire: (config.repertoire as typeof siteData.repertoire) || siteData.repertoire,
                        contact: (config.contact as typeof siteData.contact) || siteData.contact,
                        navigation: (config.navigation as NavigationItem[]) || siteData.navigation
                    });
                    setInitialized(true);
                } else {
                    // Initialize with default data
                    await initializeDefaultData();
                }

                // Load from separate tables
                const [gallery, team, news] = await Promise.all([
                    getGalleryImages(),
                    getTeamMembers(),
                    getNewsArticles()
                ]);

                setGalleryImages(gallery);
                setTeamMembers(team);
                setNewsArticles(news);

                // If tables are empty, initialize with default data
                if (team.length === 0) {
                    await initializeTeamMembers();
                }
                if (news.length === 0) {
                    await initializeNews();
                }
            }
        } catch (e) {
            console.error("Error loading data:", e);
            setError("Ma'lumotlarni yuklashda xatolik");
        }
        setLoading(false);
    };

    const initializeDefaultData = async () => {
        const sections = ['site', 'hero', 'history', 'about', 'repertoire', 'contact'] as const;
        for (const section of sections) {
            await updateSiteConfig(section, siteData[section] as Record<string, unknown>);
        }
        setInitialized(true);
    };

    const initializeTeamMembers = async () => {
        const members = [];
        for (let i = 0; i < siteData.team.members.length; i++) {
            const member = siteData.team.members[i];
            const newMember = await addTeamMember({
                name: member.name,
                position: member.position,
                bio: member.bio || null,
                image_url: null,
                display_order: i
            });
            if (newMember) members.push(newMember);
        }
        setTeamMembers(members);
    };

    const initializeNews = async () => {
        const articles = [];
        for (const article of siteData.news.articles) {
            const newArticle = await addNewsArticle({
                title: article.title,
                excerpt: article.excerpt,
                content: article.excerpt,
                date: article.date,
                image_url: null
            });
            if (newArticle) articles.push(newArticle);
        }
        setNewsArticles(articles);
    };

    // Check Supabase auth session on load
    const checkAuthSession = async () => {
        if (!supabase) return;

        const { data: { session } } = await supabase.auth.getSession();
        if (session) {
            setIsLoggedIn(true);
        }
    };

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        if (!supabase) {
            // Fallback to hardcoded auth if Supabase not configured
            if (username === "admin" && password === "bahor2025") {
                localStorage.setItem("bahor_admin_auth", "true");
                setIsLoggedIn(true);
            } else {
                setError("Noto'g'ri login yoki parol");
            }
            setLoading(false);
            return;
        }

        try {
            const { data, error: authError } = await supabase.auth.signInWithPassword({
                email: username,
                password: password
            });

            if (authError) {
                // If Supabase auth fails, try hardcoded fallback
                if (username === "admin" && password === "bahor2025") {
                    localStorage.setItem("bahor_admin_auth", "true");
                    setIsLoggedIn(true);
                } else {
                    setError(authError.message || "Noto'g'ri login yoki parol");
                }
            } else if (data.session) {
                setIsLoggedIn(true);
                localStorage.removeItem("bahor_admin_auth"); // Clear old auth
            }
        } catch (err) {
            // Fallback to hardcoded auth
            if (username === "admin" && password === "bahor2025") {
                localStorage.setItem("bahor_admin_auth", "true");
                setIsLoggedIn(true);
            } else {
                setError("Autentifikatsiya xatoligi");
            }
        }
        setLoading(false);
    };

    const handleLogout = async () => {
        if (supabase) {
            await supabase.auth.signOut();
        }
        localStorage.removeItem("bahor_admin_auth");
        setIsLoggedIn(false);
    };

    const saveConfig = async () => {
        if (!supabaseConnected) {
            setError("Supabase ulanmagan!");
            return;
        }

        setLoading(true);
        try {
            await updateSiteConfig('site', siteConfig.site as unknown as Record<string, unknown>);
            await updateSiteConfig('hero', siteConfig.hero as unknown as Record<string, unknown>);
            await updateSiteConfig('history', siteConfig.history as unknown as Record<string, unknown>);
            await updateSiteConfig('about', siteConfig.about as unknown as Record<string, unknown>);
            await updateSiteConfig('repertoire', siteConfig.repertoire as unknown as Record<string, unknown>);
            await updateSiteConfig('contact', siteConfig.contact as unknown as Record<string, unknown>);
            await updateSiteConfig('navigation', siteConfig.navigation as unknown as Record<string, unknown>);

            setSaved(true);
            setTimeout(() => setSaved(false), 3000);
        } catch (e) {
            console.error("Error saving:", e);
            setError("Saqlashda xatolik");
        }
        setLoading(false);
    };

    // ============ Hero Updates ============
    const updateHero = (field: keyof typeof siteConfig.hero, value: string) => {
        setSiteConfig(prev => ({
            ...prev,
            hero: { ...prev.hero, [field]: value }
        }));
    };

    // ============ Site Settings Updates ============
    const updateSiteSettings = (field: 'logo' | 'footer', value: string) => {
        setSiteConfig(prev => ({
            ...prev,
            site: { ...prev.site, [field]: value }
        }));
    };

    // Hero background image upload
    const heroImageRef = useRef<HTMLInputElement>(null);

    const handleHeroImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setLoading(true);
        const url = await uploadImage(file, 'hero');
        if (url) {
            setSiteConfig(prev => ({
                ...prev,
                hero: { ...prev.hero, backgroundImage: url }
            }));
            setSaved(true);
            setTimeout(() => setSaved(false), 2000);
        }
        setLoading(false);
        if (heroImageRef.current) heroImageRef.current.value = '';
    };

    // ============ About Updates ============
    const updateAbout = (field: keyof typeof siteConfig.about, value: string) => {
        setSiteConfig(prev => ({
            ...prev,
            about: { ...prev.about, [field]: value }
        }));
    };

    // ============ Social Links Updates ============
    const updateSocialLink = (field: 'instagram' | 'telegram', value: string) => {
        setSiteConfig(prev => ({
            ...prev,
            site: { ...prev.site, [field]: value }
        }));
    };

    // ============ Contact Updates ============
    const updateContact = (section: "address" | "phone" | "email", value: string) => {
        setSiteConfig(prev => ({
            ...prev,
            contact: {
                ...prev.contact,
                [section]: { ...prev.contact[section], content: value }
            }
        }));
    };

    // ============ Navigation Updates ============
    const updateNavItem = (index: number, field: keyof NavigationItem, value: string) => {
        setSiteConfig(prev => ({
            ...prev,
            navigation: prev.navigation.map((item, i) =>
                i === index ? { ...item, [field]: value } : item
            )
        }));
    };

    const addNavItem = () => {
        setSiteConfig(prev => ({
            ...prev,
            navigation: [{ name: "Yangi", href: "#" }, ...prev.navigation]
        }));
    };

    const removeNavItem = (index: number) => {
        setSiteConfig(prev => ({
            ...prev,
            navigation: prev.navigation.filter((_, i) => i !== index)
        }));
    };

    // About image upload ref
    const aboutImageRef = useRef<HTMLInputElement>(null);

    const handleAboutImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setLoading(true);
        const url = await uploadImage(file, 'about');
        if (url) {
            setSiteConfig(prev => ({
                ...prev,
                about: { ...prev.about, image: url }
            }));
            setSaved(true);
            setTimeout(() => setSaved(false), 2000);
        }
        setLoading(false);
        if (aboutImageRef.current) aboutImageRef.current.value = '';
    };

    // ============ History Updates ============
    const updateHistoryTitle = (value: string) => {
        setSiteConfig(prev => ({
            ...prev,
            history: { ...prev.history, title: value }
        }));
    };

    const updateHistoryDescription = (value: string) => {
        setSiteConfig(prev => ({
            ...prev,
            history: { ...prev.history, description: value }
        }));
    };

    const updateHistoryEvent = (index: number, field: keyof HistoryEvent, value: string) => {
        setSiteConfig(prev => ({
            ...prev,
            history: {
                ...prev.history,
                timeline: prev.history.timeline.map((event, i) =>
                    i === index ? { ...event, [field]: value } : event
                )
            }
        }));
    };

    const addHistoryEvent = () => {
        setSiteConfig(prev => ({
            ...prev,
            history: {
                ...prev.history,
                timeline: [{ year: "2025", title: "Yangi hodisa", description: "" }, ...prev.history.timeline]
            }
        }));
    };

    const removeHistoryEvent = (index: number) => {
        setSiteConfig(prev => ({
            ...prev,
            history: {
                ...prev.history,
                timeline: prev.history.timeline.filter((_, i) => i !== index)
            }
        }));
    };

    // ============ Repertoire Updates ============
    const updateRepertoireTitle = (value: string) => {
        setSiteConfig(prev => ({
            ...prev,
            repertoire: { ...prev.repertoire, title: value }
        }));
    };

    const updateRepertoireDescription = (value: string) => {
        setSiteConfig(prev => ({
            ...prev,
            repertoire: { ...prev.repertoire, description: value }
        }));
    };

    const updateRepertoireCategory = (index: number, field: keyof RepertoireCategory, value: string) => {
        setSiteConfig(prev => ({
            ...prev,
            repertoire: {
                ...prev.repertoire,
                categories: prev.repertoire.categories.map((cat, i) =>
                    i === index ? { ...cat, [field]: value } : cat
                )
            }
        }));
    };

    const addRepertoireCategory = () => {
        setSiteConfig(prev => ({
            ...prev,
            repertoire: {
                ...prev.repertoire,
                categories: [{ icon: "🎭", title: "Yangi kategoriya", description: "" }, ...prev.repertoire.categories]
            }
        }));
    };

    const removeRepertoireCategory = (index: number) => {
        setSiteConfig(prev => ({
            ...prev,
            repertoire: {
                ...prev.repertoire,
                categories: prev.repertoire.categories.filter((_, i) => i !== index)
            }
        }));
    };

    // ============ Gallery Functions ============
    const handleGalleryUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setLoading(true);
        const url = await uploadImage(file, 'gallery');
        if (url) {
            const alt = prompt("Rasm tavsifi kiriting:") || "Galereya rasmi";
            const newImage = await addGalleryImage(url, alt);
            if (newImage) {
                setGalleryImages(prev => [newImage, ...prev]);
                setSaved(true);
                setTimeout(() => setSaved(false), 2000);
            }
        }
        setLoading(false);
        if (galleryFileRef.current) galleryFileRef.current.value = '';
    };

    const handleUpdateGalleryAlt = async (id: string, alt: string) => {
        const updated = await updateGalleryImage(id, { alt });
        if (updated) {
            setGalleryImages(prev => prev.map(img => img.id === id ? updated : img));
        }
    };

    const handleDeleteGalleryImage = async (id: string) => {
        if (!confirm("Rasmni o'chirishni xohlaysizmi?")) return;

        setLoading(true);
        const success = await deleteGalleryImage(id);
        if (success) {
            setGalleryImages(prev => prev.filter(img => img.id !== id));
        }
        setLoading(false);
    };

    // ============ Team Functions ============
    const teamSectionRef = useRef<HTMLDivElement>(null);

    const handleAddTeamMember = async () => {
        setLoading(true);
        const newMember = await addTeamMember({
            name: "Yangi a'zo",
            position: "Lavozim",
            bio: "A'zo haqida ma'lumot...",
            image_url: null,
            display_order: 0 // Add at top
        });
        if (newMember) {
            setTeamMembers(prev => [newMember, ...prev]); // Add at beginning
            // Scroll to top of team section
            setTimeout(() => {
                teamSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }, 100);
        }
        setLoading(false);
    };

    const handleUpdateTeamMember = async (id: string, field: string, value: string) => {
        // Update local state immediately for responsiveness
        setTeamMembers(prev => prev.map(m =>
            m.id === id ? { ...m, [field]: value } : m
        ));
    };

    const handleSaveTeamMember = async (id: string) => {
        const member = teamMembers.find(m => m.id === id);
        if (!member) return;

        const updated = await updateTeamMember(id, {
            name: member.name,
            position: member.position,
            bio: member.bio
        });
        if (updated) {
            setSaved(true);
            setTimeout(() => setSaved(false), 2000);
        }
    };

    const handleDeleteTeamMember = async (id: string) => {
        if (!confirm("A'zoni o'chirishni xohlaysizmi?")) return;

        setLoading(true);
        const success = await deleteTeamMember(id);
        if (success) {
            setTeamMembers(prev => prev.filter(m => m.id !== id));
        }
        setLoading(false);
    };

    const handleTeamImageUpload = async (memberId: string, e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setLoading(true);
        const url = await uploadImage(file, 'team');
        if (url) {
            const updated = await updateTeamMember(memberId, { image_url: url });
            if (updated) {
                setTeamMembers(prev => prev.map(m => m.id === memberId ? updated : m));
            }
        }
        setLoading(false);
    };

    // ============ News Functions ============
    const handleAddNewsArticle = async () => {
        setLoading(true);
        const newArticle = await addNewsArticle({
            title: "Yangi yangilik",
            excerpt: "Yangilik matni...",
            content: "",
            date: new Date().toLocaleDateString('uz-UZ', { day: 'numeric', month: 'long', year: 'numeric' }),
            image_url: null
        });
        if (newArticle) {
            setNewsArticles(prev => [newArticle, ...prev]);
        }
        setLoading(false);
    };

    const handleUpdateNewsArticle = async (id: string, field: string, value: string) => {
        // Update local state immediately
        setNewsArticles(prev => prev.map(a =>
            a.id === id ? { ...a, [field]: value } : a
        ));
    };

    const handleSaveNewsArticle = async (id: string) => {
        const article = newsArticles.find(a => a.id === id);
        if (!article) return;

        const updated = await updateNewsArticle(id, {
            title: article.title,
            excerpt: article.excerpt,
            content: article.content,
            date: article.date
        });
        if (updated) {
            setSaved(true);
            setTimeout(() => setSaved(false), 2000);
        }
    };

    const handleDeleteNewsArticle = async (id: string) => {
        if (!confirm("Yangilikni o'chirishni xohlaysizmi?")) return;

        setLoading(true);
        const success = await deleteNewsArticle(id);
        if (success) {
            setNewsArticles(prev => prev.filter(a => a.id !== id));
        }
        setLoading(false);
    };

    // ============ Login Screen ============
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

    // ============ Main Admin Panel ============
    return (
        <div className="min-h-screen flex flex-col md:flex-row">
            {/* Sidebar */}
            <aside className="w-full md:w-64 bg-white shadow-lg md:fixed md:h-full overflow-y-auto">
                <div className="p-6 border-b flex justify-between items-center">
                    <h2 className="text-xl font-bold text-pink-600">🎭 Admin</h2>
                    <div className={`w-3 h-3 rounded-full ${supabaseConnected ? 'bg-green-500' : 'bg-red-500'}`}
                        title={supabaseConnected ? 'Supabase connected' : 'Supabase not connected'}></div>
                </div>
                <nav className="p-4 space-y-1">
                    {[
                        { id: "hero", name: "🏠 Hero" },
                        { id: "navigation", name: "🧭 Navigatsiya" },
                        { id: "history", name: "📅 Tarix" },
                        { id: "about", name: "👤 Mukarrama" },
                        { id: "repertoire", name: "🎭 Repertuar" },
                        { id: "gallery", name: "🖼️ Galereya" },
                        { id: "news", name: "📰 Yangiliklar" },
                        { id: "team", name: "👥 Rahbariyat" },
                        { id: "contact", name: "📞 Aloqa" },
                    ].map(item => (
                        <button
                            key={item.id}
                            onClick={() => setActiveSection(item.id)}
                            className={`w-full text-left px-4 py-3 rounded-lg transition ${activeSection === item.id
                                ? "bg-pink-50 text-pink-600 font-medium"
                                : "text-gray-600 hover:bg-gray-50"
                                }`}
                        >
                            {item.name}
                        </button>
                    ))}
                    <hr className="my-4" />
                    <Link href="/" target="_blank" className="block px-4 py-3 text-gray-600 hover:bg-gray-50 rounded-lg">
                        👁️ Saytni ko&apos;rish
                    </Link>
                    <button onClick={handleLogout} className="w-full text-left px-4 py-3 text-gray-600 hover:bg-gray-50 rounded-lg">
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
                            {activeSection === "navigation" && "Navigatsiya Menyusi"}
                            {activeSection === "history" && "Tarix"}
                            {activeSection === "about" && "Mukarrama Turg'unboyeva"}
                            {activeSection === "repertoire" && "Repertuar"}
                            {activeSection === "gallery" && "Galereya"}
                            {activeSection === "team" && "Rahbariyat"}
                            {activeSection === "news" && "Yangiliklar"}
                            {activeSection === "contact" && "Aloqa"}
                        </h1>
                        {!supabaseConnected && (
                            <p className="text-red-600 text-sm mt-1">
                                ⚠️ Supabase ulanmagan! .env.local faylini tekshiring.
                            </p>
                        )}
                    </div>
                    <div className="flex gap-2 sm:gap-4">
                        <button
                            onClick={loadAllData}
                            disabled={loading}
                            className="px-4 py-2 border-2 border-pink-500 text-pink-500 rounded-lg hover:bg-pink-50 text-sm disabled:opacity-50"
                        >
                            🔄 Yangilash
                        </button>
                        <button
                            onClick={saveConfig}
                            disabled={loading || !supabaseConnected}
                            className="px-6 py-2 bg-gradient-to-r from-pink-500 to-rose-500 text-white rounded-lg hover:opacity-90 disabled:opacity-50 text-sm"
                        >
                            {loading ? "..." : "💾 Saqlash"}
                        </button>
                    </div>
                </div>

                {saved && (
                    <div className="fixed top-4 right-4 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg z-50">
                        ✓ Saqlandi!
                    </div>
                )}

                {error && (
                    <div className="mb-4 bg-red-100 text-red-700 px-4 py-3 rounded-lg">
                        {error}
                        <button onClick={() => setError("")} className="ml-4 text-red-900">✕</button>
                    </div>
                )}

                <div className="bg-white rounded-2xl shadow-lg p-4 md:p-8">
                    {/* Hero Editor */}
                    {activeSection === "hero" && (
                        <div className="space-y-6">
                            {/* Site Branding */}
                            <div className="bg-pink-50 p-4 rounded-xl">
                                <h4 className="font-medium text-pink-600 mb-4">🏷️ Sayt sozlamalari</h4>
                                <div className="grid md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-gray-700 text-sm mb-1">Logo (Navbar)</label>
                                        <input
                                            type="text"
                                            value={siteConfig.site.logo}
                                            onChange={(e) => updateSiteSettings("logo", e.target.value)}
                                            className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-pink-500 focus:outline-none"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-gray-700 text-sm mb-1">Footer matni</label>
                                        <input
                                            type="text"
                                            value={siteConfig.site.footer}
                                            onChange={(e) => updateSiteSettings("footer", e.target.value)}
                                            className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-pink-500 focus:outline-none"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div>
                                <label className="block text-gray-700 font-medium mb-2">Sarlavha</label>
                                <input
                                    type="text"
                                    value={siteConfig.hero.title}
                                    onChange={(e) => updateHero("title", e.target.value)}
                                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-pink-500 focus:outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-gray-700 font-medium mb-2">Tavsif</label>
                                <textarea
                                    value={siteConfig.hero.subtitle}
                                    onChange={(e) => updateHero("subtitle", e.target.value)}
                                    rows={4}
                                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-pink-500 focus:outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-gray-700 font-medium mb-2">Tugma matni</label>
                                <input
                                    type="text"
                                    value={siteConfig.hero.buttonText}
                                    onChange={(e) => updateHero("buttonText", e.target.value)}
                                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-pink-500 focus:outline-none"
                                />
                            </div>

                            {/* Hero Background Image */}
                            <div className="bg-violet-50 p-6 rounded-xl">
                                <label className="block text-gray-700 font-medium mb-4">🖼️ Orqa fon rasmi</label>
                                <div className="flex items-center gap-6">
                                    <div className="w-48 h-28 rounded-xl overflow-hidden bg-gray-200 flex items-center justify-center">
                                        {siteConfig.hero.backgroundImage?.startsWith('http') ? (
                                            <img src={siteConfig.hero.backgroundImage} alt="Hero background" className="w-full h-full object-cover" />
                                        ) : (
                                            <span className="text-4xl">🏞️</span>
                                        )}
                                    </div>
                                    <div>
                                        <input
                                            ref={heroImageRef}
                                            type="file"
                                            accept="image/*"
                                            onChange={handleHeroImageUpload}
                                            className="hidden"
                                        />
                                        <button
                                            onClick={() => heroImageRef.current?.click()}
                                            disabled={loading || !supabaseConnected}
                                            className="px-4 py-2 bg-violet-500 text-white rounded-lg hover:bg-violet-600 text-sm disabled:opacity-50"
                                        >
                                            📷 Rasm yuklash
                                        </button>
                                        <p className="text-gray-500 text-xs mt-2">Tavsiya: 1920x1080 px (16:9)</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Navigation Editor */}
                    {activeSection === "navigation" && (
                        <div className="space-y-6">
                            <div className="flex justify-between items-center">
                                <h3 className="text-lg font-medium text-gray-700">Menyu elementlari</h3>
                                <button
                                    onClick={addNavItem}
                                    className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 text-sm"
                                >
                                    + Yangi element
                                </button>
                            </div>

                            {siteConfig.navigation.map((item, index) => (
                                <div key={index} className="bg-gray-50 p-4 rounded-xl">
                                    <div className="flex justify-between items-center mb-4">
                                        <span className="font-medium text-pink-600">Element #{index + 1}</span>
                                        <button
                                            onClick={() => removeNavItem(index)}
                                            className="px-3 py-1 bg-red-500 text-white rounded text-sm hover:bg-red-600"
                                        >
                                            O&apos;chirish
                                        </button>
                                    </div>
                                    <div className="grid md:grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-gray-700 text-sm mb-1">Nomi</label>
                                            <input
                                                type="text"
                                                value={item.name}
                                                onChange={(e) => updateNavItem(index, "name", e.target.value)}
                                                className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-pink-500 focus:outline-none"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-gray-700 text-sm mb-1">Havola (href)</label>
                                            <input
                                                type="text"
                                                value={item.href}
                                                onChange={(e) => updateNavItem(index, "href", e.target.value)}
                                                className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-pink-500 focus:outline-none"
                                                placeholder="#section-name"
                                            />
                                        </div>
                                    </div>
                                </div>
                            ))}

                            {/* Social Links */}
                            <div className="bg-pink-50 p-4 rounded-xl mt-6">
                                <h4 className="font-medium text-pink-600 mb-4">📱 Ijtimoiy tarmoqlar</h4>
                                <div className="grid md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-gray-700 text-sm mb-1">Instagram</label>
                                        <input
                                            type="text"
                                            value={siteConfig.site.instagram || ''}
                                            onChange={(e) => updateSocialLink('instagram', e.target.value)}
                                            placeholder="https://instagram.com/username"
                                            className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-pink-500 focus:outline-none"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-gray-700 text-sm mb-1">Telegram</label>
                                        <input
                                            type="text"
                                            value={siteConfig.site.telegram || ''}
                                            onChange={(e) => updateSocialLink('telegram', e.target.value)}
                                            placeholder="https://t.me/username"
                                            className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-pink-500 focus:outline-none"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* History Editor */}
                    {activeSection === "history" && (
                        <div className="space-y-6">
                            <div>
                                <label className="block text-gray-700 font-medium mb-2">Bo&apos;lim sarlavhasi</label>
                                <input
                                    type="text"
                                    value={siteConfig.history.title}
                                    onChange={(e) => updateHistoryTitle(e.target.value)}
                                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-pink-500 focus:outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-gray-700 font-medium mb-2">Tavsif</label>
                                <textarea
                                    value={siteConfig.history.description}
                                    onChange={(e) => updateHistoryDescription(e.target.value)}
                                    rows={4}
                                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-pink-500 focus:outline-none"
                                />
                            </div>

                            <div className="flex justify-between items-center">
                                <h3 className="text-lg font-medium text-gray-700">Tarix hodisalari</h3>
                                <button
                                    onClick={addHistoryEvent}
                                    className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 text-sm"
                                >
                                    + Yangi hodisa
                                </button>
                            </div>

                            {siteConfig.history.timeline.map((event, index) => (
                                <div key={index} className="bg-gray-50 p-4 rounded-xl">
                                    <div className="flex justify-between items-center mb-4">
                                        <span className="font-medium text-pink-600">Hodisa #{index + 1}</span>
                                        <button
                                            onClick={() => removeHistoryEvent(index)}
                                            className="px-3 py-1 bg-red-500 text-white rounded text-sm hover:bg-red-600"
                                        >
                                            O&apos;chirish
                                        </button>
                                    </div>
                                    <div className="grid md:grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-gray-700 text-sm mb-1">Yil</label>
                                            <input
                                                type="text"
                                                value={event.year}
                                                onChange={(e) => updateHistoryEvent(index, "year", e.target.value)}
                                                className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-pink-500 focus:outline-none"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-gray-700 text-sm mb-1">Sarlavha</label>
                                            <input
                                                type="text"
                                                value={event.title}
                                                onChange={(e) => updateHistoryEvent(index, "title", e.target.value)}
                                                className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-pink-500 focus:outline-none"
                                            />
                                        </div>
                                    </div>
                                    <div className="mt-4">
                                        <label className="block text-gray-700 text-sm mb-1">Tavsif</label>
                                        <textarea
                                            value={event.description}
                                            onChange={(e) => updateHistoryEvent(index, "description", e.target.value)}
                                            rows={2}
                                            className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-pink-500 focus:outline-none"
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* About Editor */}
                    {activeSection === "about" && (
                        <div className="space-y-6">
                            <div>
                                <label className="block text-gray-700 font-medium mb-2">Sarlavha</label>
                                <input
                                    type="text"
                                    value={siteConfig.about.title}
                                    onChange={(e) => updateAbout("title", e.target.value)}
                                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-pink-500 focus:outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-gray-700 font-medium mb-2">Subtitle</label>
                                <textarea
                                    value={siteConfig.about.subtitle}
                                    onChange={(e) => updateAbout("subtitle", e.target.value)}
                                    rows={3}
                                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-pink-500 focus:outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-gray-700 font-medium mb-2">Biografiya 1</label>
                                <textarea
                                    value={siteConfig.about.bio1}
                                    onChange={(e) => updateAbout("bio1", e.target.value)}
                                    rows={3}
                                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-pink-500 focus:outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-gray-700 font-medium mb-2">Biografiya 2</label>
                                <textarea
                                    value={siteConfig.about.bio2}
                                    onChange={(e) => updateAbout("bio2", e.target.value)}
                                    rows={3}
                                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-pink-500 focus:outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-gray-700 font-medium mb-2">Iqtibos</label>
                                <textarea
                                    value={siteConfig.about.quote}
                                    onChange={(e) => updateAbout("quote", e.target.value)}
                                    rows={2}
                                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-pink-500 focus:outline-none"
                                />
                            </div>

                            {/* Image Upload */}
                            <div className="bg-pink-50 p-6 rounded-xl">
                                <label className="block text-gray-700 font-medium mb-4">Rasm</label>
                                <div className="flex items-center gap-6">
                                    <div className="w-32 h-40 rounded-xl overflow-hidden bg-gray-200 flex items-center justify-center">
                                        {siteConfig.about.image?.startsWith('http') ? (
                                            <img src={siteConfig.about.image} alt="Mukarrama" className="w-full h-full object-cover" />
                                        ) : (
                                            <span className="text-4xl">👩‍🎨</span>
                                        )}
                                    </div>
                                    <div>
                                        <input
                                            ref={aboutImageRef}
                                            type="file"
                                            accept="image/*"
                                            onChange={handleAboutImageUpload}
                                            className="hidden"
                                        />
                                        <button
                                            onClick={() => aboutImageRef.current?.click()}
                                            disabled={loading || !supabaseConnected}
                                            className="px-4 py-2 bg-pink-500 text-white rounded-lg hover:bg-pink-600 text-sm disabled:opacity-50"
                                        >
                                            📷 Rasm yuklash
                                        </button>
                                        <p className="text-gray-500 text-xs mt-2">Tavsiya: 3:4 nisbatda rasm</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Repertoire Editor */}
                    {activeSection === "repertoire" && (
                        <div className="space-y-6">
                            <div>
                                <label className="block text-gray-700 font-medium mb-2">Bo&apos;lim sarlavhasi</label>
                                <input
                                    type="text"
                                    value={siteConfig.repertoire.title}
                                    onChange={(e) => updateRepertoireTitle(e.target.value)}
                                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-pink-500 focus:outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-gray-700 font-medium mb-2">Tavsif</label>
                                <textarea
                                    value={siteConfig.repertoire.description}
                                    onChange={(e) => updateRepertoireDescription(e.target.value)}
                                    rows={2}
                                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-pink-500 focus:outline-none"
                                />
                            </div>

                            <div className="flex justify-between items-center">
                                <h3 className="text-lg font-medium text-gray-700">Kategoriyalar</h3>
                                <button
                                    onClick={addRepertoireCategory}
                                    className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 text-sm"
                                >
                                    + Yangi kategoriya
                                </button>
                            </div>

                            {siteConfig.repertoire.categories.map((cat, index) => (
                                <div key={index} className="bg-gray-50 p-4 rounded-xl">
                                    <div className="flex justify-between items-center mb-4">
                                        <span className="font-medium text-pink-600">Kategoriya #{index + 1}</span>
                                        <button
                                            onClick={() => removeRepertoireCategory(index)}
                                            className="px-3 py-1 bg-red-500 text-white rounded text-sm hover:bg-red-600"
                                        >
                                            O&apos;chirish
                                        </button>
                                    </div>
                                    <div className="grid md:grid-cols-3 gap-4">
                                        <div>
                                            <label className="block text-gray-700 text-sm mb-1">Icon (emoji)</label>
                                            <input
                                                type="text"
                                                value={cat.icon}
                                                onChange={(e) => updateRepertoireCategory(index, "icon", e.target.value)}
                                                className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-pink-500 focus:outline-none text-center text-2xl"
                                            />
                                        </div>
                                        <div className="md:col-span-2">
                                            <label className="block text-gray-700 text-sm mb-1">Sarlavha</label>
                                            <input
                                                type="text"
                                                value={cat.title}
                                                onChange={(e) => updateRepertoireCategory(index, "title", e.target.value)}
                                                className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-pink-500 focus:outline-none"
                                            />
                                        </div>
                                    </div>
                                    <div className="mt-4">
                                        <label className="block text-gray-700 text-sm mb-1">Tavsif</label>
                                        <textarea
                                            value={cat.description}
                                            onChange={(e) => updateRepertoireCategory(index, "description", e.target.value)}
                                            rows={2}
                                            className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-pink-500 focus:outline-none"
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Gallery Editor */}
                    {activeSection === "gallery" && (
                        <div className="space-y-6">
                            <div className="flex justify-between items-center">
                                <h3 className="text-lg font-medium text-gray-700">
                                    Galereya rasmlari ({galleryImages.length})
                                </h3>
                                <div>
                                    <input
                                        ref={galleryFileRef}
                                        type="file"
                                        accept="image/*"
                                        onChange={handleGalleryUpload}
                                        className="hidden"
                                    />
                                    <button
                                        onClick={() => galleryFileRef.current?.click()}
                                        disabled={loading || !supabaseConnected}
                                        className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 text-sm disabled:opacity-50"
                                    >
                                        + Rasm yuklash
                                    </button>
                                </div>
                            </div>

                            {galleryImages.length === 0 ? (
                                <div className="text-center py-12 text-gray-500">
                                    <p className="text-5xl mb-4">🖼️</p>
                                    <p>Hech qanday rasm yo&apos;q</p>
                                    <p className="text-sm mt-2">Yuqoridagi &quot;Rasm yuklash&quot; tugmasini bosing</p>
                                </div>
                            ) : (
                                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                                    {galleryImages.map((image) => (
                                        <div key={image.id} className="relative group">
                                            <div className="aspect-square rounded-xl overflow-hidden bg-gray-100">
                                                <img
                                                    src={image.url}
                                                    alt={image.alt}
                                                    className="w-full h-full object-cover"
                                                />
                                            </div>
                                            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity rounded-xl flex items-center justify-center">
                                                <button
                                                    onClick={() => handleDeleteGalleryImage(image.id)}
                                                    className="px-3 py-1 bg-red-500 text-white rounded text-sm hover:bg-red-600"
                                                >
                                                    O&apos;chirish
                                                </button>
                                            </div>
                                            <input
                                                type="text"
                                                value={image.alt}
                                                onChange={(e) => handleUpdateGalleryAlt(image.id, e.target.value)}
                                                className="mt-2 w-full px-2 py-1 text-xs border rounded focus:border-pink-500 focus:outline-none"
                                                placeholder="Tavsif"
                                            />
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    {/* Team Editor */}
                    {activeSection === "team" && (
                        <div ref={teamSectionRef} className="space-y-6">
                            <div className="flex justify-between items-center">
                                <h3 className="text-lg font-medium text-gray-700">
                                    Jamoa a&apos;zolari ({teamMembers.length})
                                </h3>
                                <button
                                    onClick={handleAddTeamMember}
                                    disabled={loading || !supabaseConnected}
                                    className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 text-sm disabled:opacity-50"
                                >
                                    + Yangi a&apos;zo
                                </button>
                            </div>

                            {teamMembers.length === 0 ? (
                                <div className="text-center py-12 text-gray-500">
                                    <p className="text-5xl mb-4">👥</p>
                                    <p>Hech qanday a&apos;zo yo&apos;q</p>
                                </div>
                            ) : (
                                teamMembers.map((member) => (
                                    <div key={member.id} className="bg-gray-50 p-4 md:p-6 rounded-xl">
                                        <div className="flex justify-between items-start mb-4">
                                            <div className="flex items-center gap-4">
                                                <div className="w-16 h-16 rounded-full overflow-hidden bg-pink-100 flex items-center justify-center flex-shrink-0">
                                                    {member.image_url ? (
                                                        <img src={member.image_url} alt={member.name} className="w-full h-full object-cover" />
                                                    ) : (
                                                        <span className="text-2xl">👤</span>
                                                    )}
                                                </div>
                                                <div>
                                                    <input
                                                        type="file"
                                                        accept="image/*"
                                                        ref={el => { teamFileRefs.current[member.id] = el; }}
                                                        onChange={(e) => handleTeamImageUpload(member.id, e)}
                                                        className="hidden"
                                                    />
                                                    <button
                                                        onClick={() => teamFileRefs.current[member.id]?.click()}
                                                        className="text-xs text-pink-600 hover:text-pink-700"
                                                    >
                                                        📷 Rasm yuklash
                                                    </button>
                                                </div>
                                            </div>
                                            <div className="flex gap-2">
                                                <button
                                                    onClick={() => handleSaveTeamMember(member.id)}
                                                    className="px-3 py-1 bg-blue-500 text-white rounded text-sm hover:bg-blue-600"
                                                >
                                                    Saqlash
                                                </button>
                                                <button
                                                    onClick={() => handleDeleteTeamMember(member.id)}
                                                    className="px-3 py-1 bg-red-500 text-white rounded text-sm hover:bg-red-600"
                                                >
                                                    O&apos;chirish
                                                </button>
                                            </div>
                                        </div>
                                        <div className="grid md:grid-cols-2 gap-4">
                                            <div>
                                                <label className="block text-gray-700 text-sm mb-1">Ism</label>
                                                <input
                                                    type="text"
                                                    value={member.name}
                                                    onChange={(e) => handleUpdateTeamMember(member.id, "name", e.target.value)}
                                                    className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-pink-500 focus:outline-none"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-gray-700 text-sm mb-1">Lavozim</label>
                                                <input
                                                    type="text"
                                                    value={member.position}
                                                    onChange={(e) => handleUpdateTeamMember(member.id, "position", e.target.value)}
                                                    className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-pink-500 focus:outline-none"
                                                />
                                            </div>
                                        </div>
                                        <div className="mt-4">
                                            <label className="block text-gray-700 text-sm mb-1">Biografiya</label>
                                            <textarea
                                                value={member.bio || ""}
                                                onChange={(e) => handleUpdateTeamMember(member.id, "bio", e.target.value)}
                                                rows={3}
                                                className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-pink-500 focus:outline-none"
                                                placeholder="A'zo haqida ma'lumot..."
                                            />
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    )}

                    {/* News Editor */}
                    {activeSection === "news" && (
                        <div className="space-y-6">
                            <div className="flex justify-between items-center">
                                <h3 className="text-lg font-medium text-gray-700">
                                    Yangiliklar ({newsArticles.length})
                                </h3>
                                <button
                                    onClick={handleAddNewsArticle}
                                    disabled={loading || !supabaseConnected}
                                    className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 text-sm disabled:opacity-50"
                                >
                                    + Yangi yangilik
                                </button>
                            </div>

                            {newsArticles.length === 0 ? (
                                <div className="text-center py-12 text-gray-500">
                                    <p className="text-5xl mb-4">📰</p>
                                    <p>Hech qanday yangilik yo&apos;q</p>
                                </div>
                            ) : (
                                newsArticles.map((article) => (
                                    <div key={article.id} className="bg-gray-50 p-4 md:p-6 rounded-xl">
                                        <div className="flex justify-between items-center mb-4">
                                            <span className="font-medium text-pink-600">{article.title}</span>
                                            <div className="flex gap-2">
                                                <button
                                                    onClick={() => handleSaveNewsArticle(article.id)}
                                                    className="px-3 py-1 bg-blue-500 text-white rounded text-sm hover:bg-blue-600"
                                                >
                                                    Saqlash
                                                </button>
                                                <button
                                                    onClick={() => handleDeleteNewsArticle(article.id)}
                                                    className="px-3 py-1 bg-red-500 text-white rounded text-sm hover:bg-red-600"
                                                >
                                                    O&apos;chirish
                                                </button>
                                            </div>
                                        </div>
                                        <div className="grid md:grid-cols-2 gap-4">
                                            <div>
                                                <label className="block text-gray-700 text-sm mb-1">Sana</label>
                                                <input
                                                    type="text"
                                                    value={article.date}
                                                    onChange={(e) => handleUpdateNewsArticle(article.id, "date", e.target.value)}
                                                    className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-pink-500 focus:outline-none"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-gray-700 text-sm mb-1">Sarlavha</label>
                                                <input
                                                    type="text"
                                                    value={article.title}
                                                    onChange={(e) => handleUpdateNewsArticle(article.id, "title", e.target.value)}
                                                    className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-pink-500 focus:outline-none"
                                                />
                                            </div>
                                        </div>
                                        <div className="mt-4">
                                            <label className="block text-gray-700 text-sm mb-1">Qisqacha matn</label>
                                            <textarea
                                                value={article.excerpt}
                                                onChange={(e) => handleUpdateNewsArticle(article.id, "excerpt", e.target.value)}
                                                rows={2}
                                                className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-pink-500 focus:outline-none"
                                            />
                                        </div>
                                        <div className="mt-4">
                                            <label className="block text-gray-700 text-sm mb-1">To&apos;liq matn</label>
                                            <textarea
                                                value={article.content || ""}
                                                onChange={(e) => handleUpdateNewsArticle(article.id, "content", e.target.value)}
                                                rows={4}
                                                className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-pink-500 focus:outline-none"
                                            />
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    )}

                    {/* Contact Editor */}
                    {activeSection === "contact" && (
                        <div className="space-y-6">
                            <div>
                                <label className="block text-gray-700 font-medium mb-2">Manzil</label>
                                <textarea
                                    value={siteConfig.contact.address.content}
                                    onChange={(e) => updateContact("address", e.target.value)}
                                    rows={2}
                                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-pink-500 focus:outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-gray-700 font-medium mb-2">Telefon</label>
                                <input
                                    type="text"
                                    value={siteConfig.contact.phone.content}
                                    onChange={(e) => updateContact("phone", e.target.value)}
                                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-pink-500 focus:outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-gray-700 font-medium mb-2">Email</label>
                                <input
                                    type="email"
                                    value={siteConfig.contact.email.content}
                                    onChange={(e) => updateContact("email", e.target.value)}
                                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-pink-500 focus:outline-none"
                                />
                            </div>
                        </div>
                    )}
                </div>

                {/* Page Links */}
                <div className="mt-8 bg-blue-50 border border-blue-200 rounded-2xl p-4 md:p-6">
                    <h3 className="text-lg font-bold text-blue-800 mb-4">🔗 Sahifalar</h3>
                    <div className="flex flex-wrap gap-4">
                        <Link href="/" target="_blank" className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 text-sm">
                            🏠 Bosh sahifa
                        </Link>
                        <Link href="/gallery" target="_blank" className="px-4 py-2 bg-pink-500 text-white rounded-lg hover:bg-pink-600 text-sm">
                            🖼️ Galereya
                        </Link>
                        <Link href="/news" target="_blank" className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 text-sm">
                            📰 Yangiliklar
                        </Link>
                        <Link href="/team" target="_blank" className="px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600 text-sm">
                            👥 Rahbariyat
                        </Link>
                    </div>
                </div>
            </main>
        </div>
    );
}
