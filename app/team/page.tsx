"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { siteData } from "@/lib/data";
import { getTeamMembers, TeamMember, isSupabaseConfigured } from "@/lib/supabase";

export default function TeamPage() {
    const [members, setMembers] = useState<TeamMember[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedMember, setSelectedMember] = useState<TeamMember | null>(null);

    useEffect(() => {
        loadTeam();
    }, []);

    const loadTeam = async () => {
        setLoading(true);
        if (isSupabaseConfigured()) {
            const data = await getTeamMembers();
            setMembers(data);
        }
        setLoading(false);
    };

    return (
        <main className="min-h-screen bg-gradient-to-br from-pink-50 to-rose-100">
            {/* Navigation */}
            <nav className="fixed top-0 w-full bg-white/95 backdrop-blur-md shadow-lg z-40">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center h-16">
                        <Link href="/" className="text-lg sm:text-xl font-bold text-pink-600 hover:text-pink-700 transition-colors">
                            ← Bosh sahifa
                        </Link>
                        <h1 className="text-lg font-semibold text-gray-800">Rahbariyat</h1>
                    </div>
                </div>
            </nav>

            {/* Header */}
            <div className="pt-24 pb-8 text-center">
                <h1 className="text-4xl md:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-pink-600 to-rose-500 mb-4">
                    Rahbariyat
                </h1>
                <p className="text-gray-600 max-w-2xl mx-auto px-4">
                    &quot;Bahor&quot; ansambli professional jamoasi
                </p>
            </div>

            {/* Team Grid */}
            <div className="max-w-6xl mx-auto px-4 pb-16">
                {loading ? (
                    <div className="flex items-center justify-center py-20">
                        <div className="animate-spin rounded-full h-12 w-12 border-4 border-pink-500 border-t-transparent"></div>
                    </div>
                ) : members.length === 0 ? (
                    <div className="text-center py-20 text-gray-500">
                        <p className="text-6xl mb-4">👥</p>
                        <p className="text-xl">Hech qanday a&apos;zo yo&apos;q</p>
                        <p className="text-sm mt-2">Jamoa a&apos;zolari admin paneldan qo&apos;shiladi</p>
                    </div>
                ) : (
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
                        {members.map((member) => (
                            <div
                                key={member.id}
                                onClick={() => setSelectedMember(member)}
                                className="group bg-white rounded-2xl p-8 text-center shadow-lg hover:shadow-2xl transition-all duration-500 cursor-pointer hover:-translate-y-3 hover:scale-105 border-2 border-transparent hover:border-violet-400"
                            >
                                <div className="w-32 h-32 mx-auto mb-6 rounded-full bg-gradient-to-br from-pink-100 to-rose-100 flex items-center justify-center overflow-hidden ring-4 ring-pink-400 ring-offset-2 group-hover:ring-violet-500 transition-all duration-500">
                                    {member.image_url?.startsWith('http') ? (
                                        <img
                                            src={member.image_url}
                                            alt={member.name}
                                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                        />
                                    ) : (
                                        <span className="text-5xl group-hover:scale-110 transition-transform duration-500">👤</span>
                                    )}
                                </div>
                                <h3 className="text-xl font-bold text-gray-800 mb-2 group-hover:text-violet-600 transition-colors">
                                    {member.name}
                                </h3>
                                <p className="text-green-600 text-sm leading-relaxed">
                                    {member.position}
                                </p>
                                <div className="mt-4 text-pink-600 font-medium text-sm opacity-0 group-hover:opacity-100 transition-opacity">
                                    Batafsil →
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Member Modal */}
            {selectedMember && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
                    onClick={() => setSelectedMember(null)}
                >
                    <div
                        className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl border-4 border-violet-500"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="w-36 h-36 mx-auto mb-6 rounded-full bg-gradient-to-br from-pink-100 to-rose-100 flex items-center justify-center overflow-hidden ring-4 ring-pink-400 ring-offset-4">
                            {selectedMember.image_url?.startsWith('http') ? (
                                <img src={selectedMember.image_url} alt={selectedMember.name} className="w-full h-full object-cover" />
                            ) : (
                                <span className="text-6xl">👤</span>
                            )}
                        </div>
                        <h3 className="text-2xl font-bold text-gray-800 text-center mb-2">
                            {selectedMember.name}
                        </h3>
                        <p className="text-green-600 text-center mb-6">
                            {selectedMember.position}
                        </p>
                        <p className="text-gray-600 text-center leading-relaxed">
                            {selectedMember.bio || "Ma'lumot tez orada qo'shiladi."}
                        </p>
                        <button
                            onClick={() => setSelectedMember(null)}
                            className="mt-8 w-full py-3 bg-gradient-to-r from-pink-500 to-rose-500 text-white font-semibold rounded-xl hover:opacity-90 transition"
                        >
                            Yopish
                        </button>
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
