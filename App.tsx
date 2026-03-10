/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Download, Globe, Info, Loader2, CheckCircle2, AlertCircle, Play, Music, Video, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import axios from 'axios';

type Language = 'bn' | 'en' | 'ar';

const TEXTS = {
  bn: {
    welcome: "আসসালামু আলাইকুম! আল্টিমেট শক্তিশালী ডাউনলোডার",
    sub: "ফেসবুক, ইন্সটাগ্রাম বা ইউটিউব লিঙ্ক পাঠান।",
    placeholder: "এখানে লিঙ্ক পেস্ট করুন...",
    fetch: "তথ্য আনা হচ্ছে...",
    select: "ফরম্যাট বেছে নিন",
    dl_start: "ডাউনলোড শুরু হয়েছে...",
    done: "সফলভাবে সম্পন্ন হয়েছে!",
    error: "দুঃখিত, এই লিঙ্কটি সাপোর্ট করছে না।",
    about: "এই বট সম্পর্কে",
    features: "বৈশিষ্ট্যসমূহ",
    platforms: "প্ল্যাটফর্ম: YouTube, FB, Insta, TikTok ইত্যাদি।",
    quality: "ভিডিও: 144p থেকে 1080p (Full HD)।",
    audio: "অডিও: হাই-স্পিড MP3 এক্সট্রাকশন।",
    download: "ডাউনলোড করুন",
    fetching_info: "সার্ভার লজিক ব্যবহার করে ভিডিও তথ্য আনা হচ্ছে...",
  },
  en: {
    welcome: "Ultimate Power Downloader",
    sub: "Paste any video link (FB/Insta/YT/TikTok).",
    placeholder: "Paste link here...",
    fetch: "Fetch Info",
    select: "Select Quality",
    dl_start: "Processing & Downloading...",
    done: "Successfully Completed!",
    error: "Error! Link not supported or protected.",
    about: "About This Tool",
    features: "Features",
    platforms: "Platforms: YouTube, FB, Insta, TikTok & more.",
    quality: "Video: 144p to 1080p (Full HD).",
    audio: "Audio: High-speed MP3 extraction.",
    download: "Download Now",
    fetching_info: "Fetching info using advanced extraction logic...",
  },
  ar: {
    welcome: "التحميل الخارق والاحترافي",
    sub: "أرسل رابط الفيديو الآن (FB/Insta/YT).",
    placeholder: "الصق الرابط هنا...",
    fetch: "جلب المعلومات",
    select: "اختر الجودة",
    dl_start: "جاري التحميل والمعالجة...",
    done: "تم بنجاح!",
    error: "خطأ! الرابط غير مدعوم.",
    about: "حول هذه الأداة",
    features: "المميزات",
    platforms: "المنصات: YouTube, FB, Insta, TikTok والمزيد.",
    quality: "الفيديو: 144p إلى 1080p (Full HD).",
    audio: "الصوت: استخراج MP3 عالي السرعة.",
    download: "تحميل الآن",
    fetching_info: "جاري جلب المعلومات باستخدام منطق استخراج متقدم...",
  }
};

interface VideoFormat {
  format_id: string;
  format_note?: string;
  ext: string;
  resolution?: string;
  filesize?: number;
  vcodec?: string;
  acodec?: string;
}

interface VideoInfo {
  title: string;
  thumbnail: string;
  duration: number;
  formats: VideoFormat[];
  webpage_url: string;
}

export default function App() {
  const [lang, setLang] = useState<Language>('en');
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [videoInfo, setVideoInfo] = useState<VideoInfo | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [downloading, setDownloading] = useState(false);
  const [showAbout, setShowAbout] = useState(false);

  const t = TEXTS[lang];

  const fetchInfo = async () => {
    if (!url) return;
    setLoading(true);
    setError(null);
    setVideoInfo(null);
    try {
      const response = await axios.post('/api/info', { url });
      setVideoInfo(response.data);
    } catch (err: any) {
      setError(t.error);
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const downloadVideo = async (formatId: string) => {
    setDownloading(true);
    try {
      const response = await axios.post('/api/download', { url, formatId }, { responseType: 'blob' });
      const downloadUrl = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.setAttribute('download', `${videoInfo?.title || 'video'}.mp4`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      setError(t.error);
    } finally {
      setDownloading(false);
    }
  };

  const formatSize = (bytes?: number) => {
    if (!bytes) return '';
    const mb = bytes / (1024 * 1024);
    return `${mb.toFixed(1)} MB`;
  };

  return (
    <div className={`min-h-screen bg-[#0a0a0a] text-white font-sans selection:bg-emerald-500/30 ${lang === 'ar' ? 'rtl' : 'ltr'}`}>
      {/* Background Atmosphere */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-emerald-500/10 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-500/10 blur-[120px] rounded-full" />
      </div>

      <div className="relative z-10 max-w-2xl mx-auto px-6 py-12">
        {/* Header */}
        <header className="flex justify-between items-center mb-12">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/20">
              <Download className="text-black w-6 h-6" />
            </div>
            <h1 className="text-xl font-bold tracking-tight">POWER DL</h1>
          </div>
          
          <div className="flex items-center gap-2 bg-white/5 p-1 rounded-lg border border-white/10">
            {(['en', 'bn', 'ar'] as Language[]).map((l) => (
              <button
                key={l}
                onClick={() => setLang(l)}
                className={`px-3 py-1 rounded-md text-xs font-medium transition-all ${
                  lang === l ? 'bg-emerald-500 text-black' : 'hover:bg-white/5 text-white/60'
                }`}
              >
                {l.toUpperCase()}
              </button>
            ))}
          </div>
        </header>

        {/* Hero Section */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h2 className="text-4xl md:text-5xl font-bold mb-4 tracking-tight leading-tight">
            {t.welcome}
          </h2>
          <p className="text-white/60 text-lg">
            {t.sub}
          </p>
        </motion.div>

        {/* Main Input Card */}
        <div className="bg-white/5 border border-white/10 rounded-3xl p-6 backdrop-blur-xl shadow-2xl mb-8">
          <div className="relative">
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder={t.placeholder}
              className="w-full bg-black/40 border border-white/10 rounded-2xl py-4 px-6 pr-16 focus:outline-none focus:border-emerald-500/50 transition-all text-lg"
            />
            <button
              onClick={fetchInfo}
              disabled={loading || !url}
              className="absolute right-2 top-2 bottom-2 px-4 bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 disabled:hover:bg-emerald-500 text-black rounded-xl transition-all flex items-center justify-center"
            >
              {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : <ArrowRight className="w-6 h-6" />}
            </button>
          </div>

          {loading && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="mt-6 flex items-center gap-3 text-emerald-500/80 text-sm font-medium"
            >
              <Loader2 className="w-4 h-4 animate-spin" />
              {t.fetching_info}
            </motion.div>
          )}

          {error && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="mt-6 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl flex items-center gap-3 text-red-400 text-sm"
            >
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
              {error}
            </motion.div>
          )}
        </div>

        {/* Video Info & Formats */}
        <AnimatePresence>
          {videoInfo && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="space-y-6"
            >
              {/* Video Preview */}
              <div className="bg-white/5 border border-white/10 rounded-3xl overflow-hidden">
                <div className="aspect-video relative group">
                  <img 
                    src={videoInfo.thumbnail} 
                    alt={videoInfo.title}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <Play className="w-12 h-12 text-white fill-white" />
                  </div>
                  <div className="absolute bottom-4 right-4 bg-black/80 px-2 py-1 rounded text-xs font-mono">
                    {Math.floor(videoInfo.duration / 60)}:{(videoInfo.duration % 60).toString().padStart(2, '0')}
                  </div>
                </div>
                <div className="p-6">
                  <h3 className="text-lg font-semibold line-clamp-2 mb-2">{videoInfo.title}</h3>
                  <p className="text-white/40 text-sm truncate">{videoInfo.webpage_url}</p>
                </div>
              </div>

              {/* Format Selection */}
              <div className="grid grid-cols-1 gap-3">
                <h4 className="text-sm font-bold uppercase tracking-widest text-white/40 mb-2 px-2">{t.select}</h4>
                
                {/* Filter and show best formats */}
                {videoInfo.formats
                  .filter(f => f.vcodec !== 'none' || f.format_id === 'bestaudio')
                  .slice(0, 8)
                  .map((format, idx) => (
                    <button
                      key={idx}
                      onClick={() => downloadVideo(format.format_id)}
                      disabled={downloading}
                      className="group flex items-center justify-between p-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl transition-all active:scale-[0.98]"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center group-hover:bg-emerald-500/20 transition-colors">
                          {format.vcodec === 'none' ? <Music className="w-5 h-5 text-emerald-500" /> : <Video className="w-5 h-5 text-blue-500" />}
                        </div>
                        <div className="text-left">
                          <div className="font-semibold">{format.format_note || format.resolution || 'Best Quality'}</div>
                          <div className="text-xs text-white/40 uppercase tracking-wider">{format.ext} • {formatSize(format.filesize)}</div>
                        </div>
                      </div>
                      <Download className="w-5 h-5 text-white/20 group-hover:text-emerald-500 transition-colors" />
                    </button>
                  ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Downloading Overlay */}
        <AnimatePresence>
          {downloading && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-6"
            >
              <div className="text-center">
                <div className="relative w-24 h-24 mx-auto mb-6">
                  <div className="absolute inset-0 border-4 border-emerald-500/20 rounded-full" />
                  <motion.div 
                    animate={{ rotate: 360 }}
                    transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                    className="absolute inset-0 border-4 border-t-emerald-500 rounded-full"
                  />
                  <Download className="absolute inset-0 m-auto w-8 h-8 text-emerald-500" />
                </div>
                <h3 className="text-2xl font-bold mb-2">{t.dl_start}</h3>
                <p className="text-white/40">Please wait while we process your high-speed download...</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Footer / About */}
        <footer className="mt-20 pt-8 border-t border-white/5 text-center">
          <button 
            onClick={() => setShowAbout(!showAbout)}
            className="inline-flex items-center gap-2 text-white/40 hover:text-white transition-colors text-sm mb-6"
          >
            <Info className="w-4 h-4" />
            {t.about}
          </button>

          <AnimatePresence>
            {showAbout && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden mb-8"
              >
                <div className="bg-white/5 rounded-3xl p-8 text-left border border-white/10">
                  <h3 className="text-xl font-bold mb-4">{t.features}</h3>
                  <ul className="space-y-3 text-white/60">
                    <li className="flex items-center gap-3">
                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                      {t.platforms}
                    </li>
                    <li className="flex items-center gap-3">
                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                      {t.quality}
                    </li>
                    <li className="flex items-center gap-3">
                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                      {t.audio}
                    </li>
                  </ul>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="text-xs text-white/20 uppercase tracking-[0.2em]">
            &copy; 2026 Ultimate Power Downloader • High Speed Servers
          </div>
        </footer>
      </div>
    </div>
  );
}
