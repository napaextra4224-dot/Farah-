import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import cors from "cors";
import ytdl from "@distube/ytdl-core";
import fs from "fs";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(cors());
  app.use(express.json());

  // Ensure downloads directory exists
  const downloadsDir = path.join(process.cwd(), "downloads");
  if (!fs.existsSync(downloadsDir)) {
    fs.mkdirSync(downloadsDir);
  }

  // API: Get video info
  app.post("/api/info", async (req, res) => {
    const { url } = req.body;
    if (!url) return res.status(400).json({ error: "URL is required" });

    try {
      // For now, we focus on YouTube using ytdl-core
      if (url.includes("youtube.com") || url.includes("youtu.be")) {
        const info = await ytdl.getInfo(url);
        
        const response = {
          title: info.videoDetails.title,
          thumbnail: info.videoDetails.thumbnails[info.videoDetails.thumbnails.length - 1].url,
          duration: parseInt(info.videoDetails.lengthSeconds),
          webpage_url: info.videoDetails.video_url,
          formats: info.formats.map(f => ({
            format_id: f.itag.toString(),
            format_note: f.qualityLabel || (f.hasVideo ? "Video" : "Audio"),
            ext: f.container || "mp4",
            resolution: f.qualityLabel,
            filesize: parseInt(f.contentLength || "0"),
            vcodec: f.hasVideo ? "h264" : "none",
            acodec: f.hasAudio ? "aac" : "none",
          }))
        };
        res.json(response);
      } else {
        // Fallback or error for non-youtube
        res.status(400).json({ error: "Currently only YouTube is supported in this environment due to server constraints." });
      }
    } catch (error: any) {
      console.error("Error fetching info:", error);
      res.status(500).json({ error: error.message || "Failed to fetch video info" });
    }
  });

  // API: Download video
  app.post("/api/download", async (req, res) => {
    const { url, formatId } = req.body;
    if (!url) return res.status(400).json({ error: "URL is required" });

    try {
      if (url.includes("youtube.com") || url.includes("youtu.be")) {
        res.header('Content-Disposition', 'attachment; filename="video.mp4"');
        const downloadOptions: any = {
          quality: formatId || 'highestvideo'
        };
        ytdl(url, downloadOptions).pipe(res);
      } else {
        res.status(400).json({ error: "Unsupported platform" });
      }
    } catch (error: any) {
      console.error("Download error:", error);
      res.status(500).json({ error: error.message || "Download failed" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(process.cwd(), "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(process.cwd(), "dist/index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer().catch(console.error);
