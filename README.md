import os
import logging
import yt_dlp
import asyncio
import sqlite3
from telegram import Update, InlineKeyboardButton, InlineKeyboardMarkup
from telegram.ext import Application, CommandHandler, MessageHandler, filters, ContextTypes, CallbackQueryHandler

# কনফিগারেশন
TOKEN = "8648095926:AAEFbreMrji5NvKA8SrhCZ3r57i_fjYzN4w"
ADMIN_ID = 6306444931 
FB_LINK = "https://www.facebook.com/share/1CTFNZvn18/"

# লগিং ও ডাটাবেস
logging.basicConfig(format='%(asctime)s - %(name)s - %(levelname)s - %(message)s', level=logging.INFO)
conn = sqlite3.connect('users.db', check_same_thread=False)
cursor = conn.cursor()
cursor.execute('CREATE TABLE IF NOT EXISTS users (user_id INTEGER PRIMARY KEY)')
conn.commit()

TEXTS = {
    'bn': {
        'welcome': "আসসালামু আলাইকুম! আল্টিমেট শক্তিশালী ডাউনলোডার বটে স্বাগতম।",
        'sub': "বটটি ব্যবহার করতে আমাদের ফেসবুক পেজটি ফলো করুন।",
        'followed': "✅ ধন্যবাদ! এখন ফেসবুক, ইন্সটাগ্রাম বা ইউটিউব লিঙ্ক পাঠান।",
        'wait': "🔍 হাই-লেভেল সার্ভার লজিক ব্যবহার করে ভিডিও তথ্য আনা হচ্ছে...",
        'select': "⬇️ **Select Quality / ফরম্যাট বেছে নিন** ⬇️",
        'dl_start': "⏳ ডাউনলোড ও মার্জিং শুরু হয়েছে (High Speed)...",
        'done': "✅ সফলভাবে সম্পন্ন হয়েছে! (অটো-ক্লিন সক্রিয়)",
        'error': "❌ দুঃখিত, এই লিঙ্কটি সাপোর্ট করছে না বা ভিডিওটি প্রাইভেট।"
    },
    'en': {
        'welcome': "Welcome to the Ultimate Power Downloader Bot.",
        'sub': "Please follow our Facebook page to use the bot.",
        'followed': "✅ Thanks! Now send any video link (FB/Insta/YT).",
        'wait': "🔍 Fetching info using advanced extraction logic...",
        'select': "⬇️ **Select Quality** ⬇️",
        'dl_start': "⏳ Processing & Downloading...",
        'done': "✅ Successfully Completed!",
        'error': "❌ Error! Link not supported or protected."
    },
    'ar': {
        'welcome': "مرحباً بك في بوت التحميل الخارق والاحترافي.",
        'sub': "يرجى متابعة صفحتنا على الفيسبوك لاستخدام البوت.",
        'followed': "✅ شكراً! أرسل رابط الفيديو الآن.",
        'wait': "🔍 جاري جلب المعلومات باستخدام منطق استخراج متقدم...",
        'select': "⬇️ **اختر الجودة** ⬇️",
        'dl_start': "⏳ جاري التحميل والمعالجة بأقصى سرعة...",
        'done': "✅ تم بنجاح!",
        'error': "❌ خطأ! الرابط غير مدعوم."
    }
}

async def start(update: Update, context: ContextTypes.DEFAULT_TYPE):
    user_id = update.effective_user.id
    cursor.execute('INSERT OR IGNORE INTO users (user_id) VALUES (?)', (user_id,))
    conn.commit()
    try: await context.bot.send_message(chat_id=ADMIN_ID, text=f"👤 New User: {update.effective_user.first_name}\nID: `{user_id}`")
    except: pass
    keyboard = [
        [InlineKeyboardButton("বাংলা 🇧🇩", callback_data='lang_bn')],
        [InlineKeyboardButton("English 🇺🇸", callback_data='lang_en')],
        [InlineKeyboardButton("العربية 🇸🇦", callback_data='lang_ar')]
    ]
    await update.message.reply_text("Select Language / ভাষা সিলেক্ট করুন / اختر اللغة:", reply_markup=InlineKeyboardMarkup(keyboard))

async def about(update: Update, context: ContextTypes.DEFAULT_TYPE):
    text = (
        "🤖 **About This Bot**\n"
        "Fastest Social Media Downloader.\n\n"
        "🌟 **Features:**\n"
        "• Platforms: YouTube, FB, Insta, TikTok & more.\n"
        "• Video: 144p to 1080p (Full HD).\n"
        "• Audio: High-speed MP3 extraction.\n"
        "• UI: Multi-language support.\n\n"
        "📢 Page: [Click Here](https://www.facebook.com/share/1CTFNZvn18/)"
    )
    await update.message.reply_text(text, parse_mode='Markdown', disable_web_page_preview=True)

async def button_handler(update: Update, context: ContextTypes.DEFAULT_TYPE):
    query = update.callback_query
    await query.answer()
    lang = context.user_data.get('lang', 'bn')

    if query.data.startswith('lang_'):
        lang = query.data.split('_')[1]
        context.user_data['lang'] = lang
        btn = [[InlineKeyboardButton("Follow Facebook", url=FB_LINK)],
               [InlineKeyboardButton("✅ I Followed / ফলো করেছি", callback_data='followed')]]
        await query.edit_message_text(f"{TEXTS[lang]['welcome']}\n\n{TEXTS[lang]['sub']}", reply_markup=InlineKeyboardMarkup(btn))

    elif query.data == 'followed':
        await query.edit_message_text(TEXTS[lang]['followed'])

    elif query.data.startswith('dl_'):
        format_id = query.data.split('|')[1]
        url = context.user_data.get('dl_url')
        status_msg = await query.message.reply_text(TEXTS[lang]['dl_start'])
        try:
            filename = f"downloads/{query.from_user.id}.%(ext)s"
            # শক্তিশালী ডাউনলোডিং অপশন
            ydl_opts = {
                'outtmpl': filename,
                'quiet': True,
                'no_warnings': True,
                'format': f"{format_id}+bestaudio/best" if format_id != 'audio' else 'bestaudio/best',
                'merge_output_format': 'mp4',
                'referer': 'https://www.facebook.com/', # ফেসবুকের জন্য বিশেষ রেফারার
            }
            if f
