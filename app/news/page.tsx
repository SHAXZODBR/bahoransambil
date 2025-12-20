"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { siteData } from "@/lib/data";
import { getNewsArticles, NewsArticle, isSupabaseConfigured } from "@/lib/supabase";

const CalendarIcon = ({ className }: { className?: string }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
        <line x1="16" y1="2" x2="16" y2="6" />
        <line x1="8" y1="2" x2="8" y2="6" />
        <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
);

export default function NewsPage() {
    const [articles, setArticles] = useState<NewsArticle[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedArticle, setSelectedArticle] = useState<NewsArticle | null>(null);

    useEffect(() => {
        loadNews();
    }, []);

    const loadNews = async () => {
        setLoading(true);
        if (isSupabaseConfigured()) {
            const data = await getNewsArticles();
            setArticles(data);
        }
        setLoading(false);
    };

    return (
        <main className="min-h-screen bg-gradient-to-br from-pink-50 to-rose-50">
            {/* Navigation */}
            <nav className="fixed top-0 w-full bg-white/95 backdrop-blur-md shadow-lg z-40">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center h-16">
                        <Link href="/" className="text-lg sm:text-xl font-bold text-pink-600 hover:text-pink-700 transition-colors">
                            ← Bosh sahifa
                        </Link>
                        <h1 className="text-lg font-semibold text-gray-800">Yangiliklar</h1>
                    </div>
                </div>
            </nav>

            {/* Header */}
            <div className="pt-24 pb-8 text-center">
                <h1 className="text-4xl md:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-pink-600 to-rose-500 mb-4">
                    Yangiliklar
                </h1>
                <p className="text-gray-600 max-w-2xl mx-auto px-4">
                    &quot;Bahor&quot; ansambli faoliyati va tadbirlari haqida so&apos;nggi yangiliklar
                </p>
            </div>

            {/* News Grid */}
            <div className="max-w-6xl mx-auto px-4 pb-16">
                {loading ? (
                    <div className="flex items-center justify-center py-20">
                        <div className="animate-spin rounded-full h-12 w-12 border-4 border-pink-500 border-t-transparent"></div>
                    </div>
                ) : articles.length === 0 ? (
                    <div className="text-center py-20 text-gray-500">
                        <p className="text-6xl mb-4">📰</p>
                        <p className="text-xl">Hech qanday yangilik yo&apos;q</p>
                        <p className="text-sm mt-2">Yangiliklar admin paneldan qo&apos;shiladi</p>
                    </div>
                ) : (
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
                        {articles.map((article) => (
                            <div
                                key={article.id}
                                onClick={() => setSelectedArticle(article)}
                                className="group bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-500 cursor-pointer hover:-translate-y-2"
                            >
                                <div className="aspect-video bg-gradient-to-br from-pink-200 to-rose-300 flex items-center justify-center overflow-hidden">
                                    {article.image_url?.startsWith('http') ? (
                                        <img
                                            src={article.image_url}
                                            alt={article.title}
                                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                        />
                                    ) : (
                                        <span className="text-6xl group-hover:scale-125 transition-transform duration-500">📰</span>
                                    )}
                                </div>
                                <div className="p-6">
                                    <div className="flex items-center gap-2 text-pink-500 text-sm mb-3">
                                        <CalendarIcon className="w-4 h-4" />
                                        <span>{article.date}</span>
                                    </div>
                                    <h3 className="text-xl font-bold text-gray-800 mb-3 group-hover:text-pink-600 transition-colors line-clamp-2">
                                        {article.title}
                                    </h3>
                                    <p className="text-gray-600 text-sm leading-relaxed line-clamp-3">
                                        {article.excerpt}
                                    </p>
                                    <div className="mt-4 text-pink-600 font-medium text-sm group-hover:text-pink-700">
                                        Batafsil o&apos;qish →
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Article Modal */}
            {selectedArticle && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm overflow-y-auto"
                    onClick={() => setSelectedArticle(null)}
                >
                    <div
                        className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto my-8"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="aspect-video bg-gradient-to-br from-pink-200 to-rose-300 flex items-center justify-center">
                            {selectedArticle.image_url?.startsWith('http') ? (
                                <img src={selectedArticle.image_url} alt={selectedArticle.title} className="w-full h-full object-cover" />
                            ) : (
                                <span className="text-9xl">📰</span>
                            )}
                        </div>
                        <div className="p-6 md:p-8">
                            <div className="flex items-center gap-2 text-pink-500 text-sm mb-4">
                                <CalendarIcon className="w-4 h-4" />
                                <span>{selectedArticle.date}</span>
                            </div>
                            <h2 className="text-2xl md:text-3xl font-bold text-gray-800 mb-6">
                                {selectedArticle.title}
                            </h2>
                            <p className="text-gray-600 leading-relaxed whitespace-pre-wrap">
                                {selectedArticle.content || selectedArticle.excerpt}
                            </p>
                            <button
                                onClick={() => setSelectedArticle(null)}
                                className="mt-8 px-6 py-3 bg-gradient-to-r from-pink-500 to-rose-500 text-white font-semibold rounded-xl hover:opacity-90 transition"
                            >
                                Yopish
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Footer */}
            <footer className="bg-gradient-to-r from-pink-500 to-rose-500 text-white py-6">
                <div className="max-w-6xl mx-auto px-4 text-center">
                    <p className="text-sm">{siteData.site.footer}</p>
                </div>
            </footer>
        </main>
    );
}
