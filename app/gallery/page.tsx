"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { siteData } from "@/lib/data";
import { getGalleryImages, GalleryImage, isSupabaseConfigured } from "@/lib/supabase";

export default function GalleryPage() {
    const [images, setImages] = useState<GalleryImage[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedImage, setSelectedImage] = useState<GalleryImage | null>(null);

    useEffect(() => {
        loadGallery();
    }, []);

    const loadGallery = async () => {
        setLoading(true);
        if (isSupabaseConfigured()) {
            const data = await getGalleryImages();
            setImages(data);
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
                        <h1 className="text-lg font-semibold text-gray-800">Galereya</h1>
                    </div>
                </div>
            </nav>

            {/* Header */}
            <div className="pt-24 pb-8 text-center">
                <h1 className="text-4xl md:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-pink-600 to-rose-500 mb-4">
                    Galereya
                </h1>
                <p className="text-gray-600 max-w-2xl mx-auto px-4">
                    &quot;Bahor&quot; ansambli sahna ko&apos;rinishlari va madaniy tadbirlardan fotogalereya
                </p>
            </div>

            {/* Gallery Grid */}
            <div className="max-w-7xl mx-auto px-4 pb-16">
                {loading ? (
                    <div className="flex items-center justify-center py-20">
                        <div className="animate-spin rounded-full h-12 w-12 border-4 border-pink-500 border-t-transparent"></div>
                    </div>
                ) : images.length === 0 ? (
                    <div className="text-center py-20 text-gray-500">
                        <p className="text-6xl mb-4">🖼️</p>
                        <p className="text-xl">Hech qanday rasm yo&apos;q</p>
                        <p className="text-sm mt-2">Rasmlar admin paneldan qo&apos;shiladi</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                        {images.map((image) => (
                            <div
                                key={image.id}
                                onClick={() => setSelectedImage(image)}
                                className="group aspect-square bg-gradient-to-br from-pink-200 to-rose-300 rounded-xl overflow-hidden shadow-lg hover:shadow-2xl transform hover:scale-105 transition-all duration-500 cursor-pointer relative"
                            >
                                <img
                                    src={image.url}
                                    alt={image.alt}
                                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                />
                                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-3 opacity-0 group-hover:opacity-100 transition-all duration-300">
                                    <p className="text-white text-sm font-medium">{image.alt}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Image Modal */}
            {selectedImage && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
                    onClick={() => setSelectedImage(null)}
                >
                    <div className="relative max-w-4xl w-full max-h-[90vh]">
                        <button
                            onClick={() => setSelectedImage(null)}
                            className="absolute -top-12 right-0 text-white hover:text-pink-300 transition-colors"
                        >
                            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                        <img
                            src={selectedImage.url}
                            alt={selectedImage.alt}
                            className="w-full h-auto max-h-[80vh] object-contain rounded-xl"
                        />
                        <p className="text-white text-center mt-4 text-lg">{selectedImage.alt}</p>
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
