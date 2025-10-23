"use client";

import { useState, useEffect } from "react";
import Image from "next/image";

export default function HeroSection() {
  const [bgIndex, setBgIndex] = useState(0);
  const [imgIndex, setImgIndex] = useState(0);
  const [autoPlayBg, setAutoPlayBg] = useState(true);
  const [autoPlayImg, setAutoPlayImg] = useState(true);

  // Background carousel images
  const bgImages = [
    "/aerial-city-view-with-buildings.jpg",
    "/urban-landscape-sunset.jpg",
    "/night-cityscape.png",
  ];

  // Small image carousel
  const smallImages = [
    "/college-campus-aerial.png",
    "/modern-university.png",
    "/campus-courtyard.jpg",
  ];

  // Auto-scroll background carousel
  useEffect(() => {
    if (!autoPlayBg) return;
    const interval = setInterval(() => {
      setBgIndex((prev) => (prev + 1) % bgImages.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [autoPlayBg, bgImages.length]);

  // Auto-scroll image carousel
  useEffect(() => {
    if (!autoPlayImg) return;
    const interval = setInterval(() => {
      setImgIndex((prev) => (prev + 1) % smallImages.length);
    }, 4000);
    return () => clearInterval(interval);
  }, [autoPlayImg, smallImages.length]);

  const handleBgDotClick = (index) => {
    setBgIndex(index);
    setAutoPlayBg(false);
    setTimeout(() => setAutoPlayBg(true), 8000);
  };

  const handleImgDotClick = (index) => {
    setImgIndex(index);
    setAutoPlayImg(false);
    setTimeout(() => setAutoPlayImg(true), 6000);
  };

  return (
    <div className="relative w-full h-screen overflow-hidden bg-black">
      {/* Background Carousel */}
      <div className="absolute inset-0">
        {bgImages.map((img, idx) => (
          <div
            key={idx}
            className={`absolute inset-0 transition-opacity duration-1000 ${
              idx === bgIndex ? "opacity-100" : "opacity-0"
            }`}
          >
            <Image
              src={img || "/placeholder.svg"}
              alt={`Background ${idx + 1}`}
              fill
              className="object-cover"
              priority={idx === 0}
            />
          </div>
        ))}
        {/* Dark overlay */}
        <div className="absolute inset-0 bg-black/50" />
      </div>

      {/* Content Container */}
      <div className="relative z-10 h-full flex items-center px-8 md:px-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 w-full max-w-7xl mx-auto">
          {/* Left Content */}
          <div className="flex flex-col justify-center space-y-6">
            {/* Header Badge */}
            <div className="inline-flex items-center gap-2 w-fit px-4 py-2 rounded-full border border-orange-500/30 bg-orange-500/10">
              <div className="w-2 h-2 rounded-full bg-orange-400" />
              <span className="text-sm text-orange-200">
                Welcome to Your Alumni Network
              </span>
            </div>

            {/* Logo and Title */}
            <div className="flex items-center gap-4">
              <div className="w-20 h-20 rounded-lg bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center flex-shrink-0">
                <span className="text-2xl font-bold text-white">LDRP</span>
              </div>
              <h1 className="text-5xl md:text-6xl font-bold text-white">
                LDRP-ITR
              </h1>
            </div>

            {/* Description */}
            <p className="text-lg text-gray-200 max-w-md leading-relaxed">
              Join our thriving community of 30+ alumni in Gandhinagar, where
              connections become opportunities and memories turn into lifelong
              bonds.
            </p>

            {/* Buttons */}
            <div className="flex gap-4 pt-4">
              <button className="px-8 py-3 rounded-lg bg-orange-500 hover:bg-orange-600 text-white font-semibold transition-colors flex items-center gap-2">
                <span>🌐</span>
                Explore Network
              </button>
              <button className="px-8 py-3 rounded-lg border border-orange-500/50 hover:bg-orange-500/10 text-white font-semibold transition-colors flex items-center gap-2">
                <span>👥</span>
                Join Now
              </button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-8">
              {[
                { icon: "👥", number: "30", label: "Alumni" },
                { icon: "🏢", number: "500+", label: "Companies" },
                { icon: "📍", number: "50+", label: "Countries" },
                { icon: "💼", number: "100+", label: "Active Jobs" },
              ].map((stat, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-lg border border-orange-500/20 bg-orange-500/5 backdrop-blur-sm"
                >
                  <div className="text-2xl mb-2">{stat.icon}</div>
                  <div className="text-2xl font-bold text-white">
                    {stat.number}
                  </div>
                  <div className="text-sm text-gray-300">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Content - Image Carousel */}
          <div className="flex flex-col items-end justify-center space-y-4">
            {/* Main Image */}
            <div className="relative w-full max-w-md h-80 rounded-xl overflow-hidden border-2 border-orange-500/30 shadow-2xl">
              {smallImages.map((img, idx) => (
                <div
                  key={idx}
                  className={`absolute inset-0 transition-opacity duration-700 ${
                    idx === imgIndex ? "opacity-100" : "opacity-0"
                  }`}
                >
                  <Image
                    src={img || "/placeholder.svg"}
                    alt={`Campus ${idx + 1}`}
                    fill
                    className="object-cover"
                    priority={idx === 0}
                  />
                </div>
              ))}
            </div>

            {/* Badge on Image */}
            <div className="absolute right-8 top-32 px-4 py-2 rounded-full border border-orange-500/50 bg-orange-500/20 backdrop-blur-md text-white font-semibold flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-orange-400" />
              Best College 2024
            </div>

            {/* Badge on Image - Bottom Right */}
            <div className="absolute right-8 bottom-32 px-4 py-2 rounded-full border border-orange-500/50 bg-orange-500/20 backdrop-blur-md text-white font-semibold flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-orange-400" />
              100% Placement
            </div>

            {/* Image Carousel Dots */}
            <div className="absolute bottom-4 right-4 flex flex-col gap-2">
              {smallImages.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => handleImgDotClick(idx)}
                  className={`w-2 h-2 rounded-full transition-all ${
                    idx === imgIndex
                      ? "bg-orange-400 w-2 h-6"
                      : "bg-orange-300/50 hover:bg-orange-300"
                  }`}
                  aria-label={`Go to image ${idx + 1}`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Background Carousel Dots */}
      <div className="absolute right-8 bottom-1/2 transform translate-y-1/2 z-20 flex flex-col gap-3">
        {bgImages.map((_, idx) => (
          <button
            key={idx}
            onClick={() => handleBgDotClick(idx)}
            className={`w-3 h-3 rounded-full transition-all ${
              idx === bgIndex
                ? "bg-orange-400 w-3 h-8"
                : "bg-orange-300/40 hover:bg-orange-300/60"
            }`}
            aria-label={`Go to background ${idx + 1}`}
          />
        ))}
      </div>

      {/* Bottom Center Dot */}
      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 z-20">
        <button className="w-3 h-3 rounded-full bg-orange-400/60 hover:bg-orange-400 transition-colors" />
      </div>
    </div>
  );
}
