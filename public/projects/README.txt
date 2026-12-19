PROJECT MEDIA / ملفات المشاريع
================================

Copy real photos and videos into this folder. They are discovered automatically at build time
and matched to a project by the START of the file name. No code changes are needed.

  Project                                         Prefix      Examples
  ----------------------------------------------  ----------  ------------------------------------
  Obeikan 8 m lighting poles (Riyadh)             project     project-1.jpg  project-2.jpg
                                                  video       video-1.mp4
  Road paving, pavements & lighting (Riyadh)     paving      paving-1.jpg   paving-2.webp  paving-video-1.mp4
  Civil works & exterior, commercial building    building    building-1.jpg building-2.png
  Obeikan reinforced concrete foundations        foundation  foundation-1.jpg
  Obeikan 3000 m boundary wall & cladding        wall        wall-1.jpg  cladding-1.jpg   (prefix: wall or cladding)
  Labab Roundabout, Huraymila (Madr)             labab       labab-1.jpg
  Saqrah Park rehabilitation (Meras)             saqrah      saqrah-1.jpg
  Saqrah Park acrylic sports flooring (Meras)    sports      sports-1.jpg
  Himiras electrical & infrastructure            himiras     himiras-1.jpg

  Formats: .jpg .jpeg .png .webp (photos)   .mp4 .webm (videos)

Until a file exists the project card simply shows a branded placeholder; nothing breaks.
After copying files: run `npm run build` (or push to Git so Vercel redeploys). With `npm run dev`
new files appear immediately.

To add another project: add an entry to src/data/projects.ts and give it a prefix with media('myprefix').

انسخ الصور والفيديو إلى هذا المجلد بالأسماء أعلاه (project-1.jpg ، paving-1.jpg ، building-1.jpg ، video-1.mp4)
وستظهر تلقائياً في المشاريع بعد إعادة النشر. الملفات غير الموجودة تُعرض كصورة بديلة دون أي خطأ.

Tips / ملاحظات
--------------
- Photos: max ~1600px wide, under ~400 KB each. Videos: MP4 (H.264), under ~25 MB each.
- Projects added from /admin are stored in that browser only; use this folder to publish for everyone.
