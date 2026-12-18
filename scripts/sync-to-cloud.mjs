import fs from "node:fs";
import path from "node:path";
import { v2 as cloudinary } from "cloudinary";
import { MongoClient } from "mongodb";

// Load .env.local if present
const envPath = path.resolve(process.cwd(), ".env.local");
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, "utf8").split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq > 0) {
      const k = trimmed.slice(0, eq).trim();
      const v = trimmed.slice(eq + 1).trim();
      if (!process.env[k]) process.env[k] = v;
    }
  }
}

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

const IMAGES_DIR = path.resolve(process.cwd(), "public/images");
const FOLDER = "nextlevelhandy/images";
const CONCURRENCY = 8;

function optimizeCloudinaryUrl(secureUrl) {
  // Insert f_auto,q_auto right after /image/upload/
  return secureUrl.replace("/image/upload/", "/image/upload/f_auto,q_auto/");
}

function getAllSourceFiles(dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...getAllSourceFiles(full));
    } else if (/\.(ts|tsx|json|css)$/.test(entry.name)) {
      results.push(full);
    }
  }
  return results;
}

async function uploadAllImages() {
  const files = fs
    .readdirSync(IMAGES_DIR)
    .filter((f) => /\.(png|jpe?g|webp|gif|svg|ico)$/i.test(f))
    .sort();

  console.log(`Found ${files.length} images in public/images/`);

  const mediaRecords = [];
  const urlMap = new Map();
  let index = 0;

  async function worker() {
    while (index < files.length) {
      const current = files[index++];
      const fullPath = path.join(IMAGES_DIR, current);
      const ext = path.extname(current);
      const base = path.basename(current, ext);
      // Include sanitized ext suffix if duplicate basenames exist (e.g. 1.jpg vs 1.png)
      const extTag = ext.slice(1).toLowerCase();
      const publicId = `${base}__${extTag}`.replace(/[^a-zA-Z0-9_-]/g, "_");

      const res = await cloudinary.uploader.upload(fullPath, {
        folder: FOLDER,
        public_id: publicId,
        overwrite: true,
        unique_filename: false,
        resource_type: "image",
      });

      const localPath = `/images/${current}`;
      const cdnUrl = optimizeCloudinaryUrl(res.secure_url);
      urlMap.set(localPath, cdnUrl);
      mediaRecords.push({
        fileName: current,
        localPath,
        publicId: res.public_id,
        url: cdnUrl,
        rawUrl: res.secure_url,
        format: res.format,
        width: res.width,
        height: res.height,
        bytes: res.bytes,
        resourceType: res.resource_type,
        updatedAt: new Date(),
      });
    }
  }

  await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()));
  console.log(`Uploaded ${mediaRecords.length} images to Cloudinary (${FOLDER})`);
  return { mediaRecords, urlMap };
}

function rewriteImageUrlsInSrc(urlMap) {
  // Sort longest paths first so /images/1-1.jpg is replaced before /images/1.jpg
  const sortedEntries = [...urlMap.entries()].sort(
    (a, b) => b[0].length - a[0].length
  );

  const srcFiles = getAllSourceFiles(path.resolve(process.cwd(), "src"));
  let touchedCount = 0;

  for (const filePath of srcFiles) {
    let content = fs.readFileSync(filePath, "utf8");
    const original = content;

    for (const [localPath, cdnUrl] of sortedEntries) {
      if (content.includes(localPath)) {
        content = content.split(localPath).join(cdnUrl);
      }
    }

    if (content !== original) {
      fs.writeFileSync(filePath, content, "utf8");
      touchedCount++;
    }
  }

  console.log(`Updated Cloudinary CDN URLs in ${touchedCount} source files`);
}

async function syncToMongoDB(mediaRecords) {
  const uri = process.env.MONGODB_URI;
  const dbName = process.env.MONGODB_DB || "nextlevelhandy";
  if (!uri) throw new Error("Missing MONGODB_URI");

  const client = new MongoClient(uri, { serverSelectionTimeoutMS: 10000 });
  await client.connect();
  try {
    const db = client.db(dbName);
    const now = new Date();

    // 1. Sync site_config from src/data/siteData.json
    const siteData = JSON.parse(
      fs.readFileSync(path.resolve(process.cwd(), "src/data/siteData.json"), "utf8")
    );
    await db.collection("site_config").updateOne(
      { _id: "main" },
      {
        $set: {
          ...siteData,
          primaryPhone: "(815) 401-2059",
          updatedAt: now,
        },
      },
      { upsert: true }
    );

    // 2. Sync all dedicated pages from src/data/pages/*.json
    const pagesDir = path.resolve(process.cwd(), "src/data/pages");
    const pageFiles = fs.readdirSync(pagesDir).filter((f) => f.endsWith(".json")).sort();
    for (const pf of pageFiles) {
      const slug = path.basename(pf, ".json");
      const elements = JSON.parse(fs.readFileSync(path.join(pagesDir, pf), "utf8"));
      const meta = siteData.pages?.[slug] || null;
      await db.collection("pages").updateOne(
        { slug },
        {
          $set: {
            slug,
            meta,
            elements,
            updatedAt: now,
          },
        },
        { upsert: true }
      );
    }

    // 3. Sync all Cloudinary media records
    const mediaCol = db.collection("media");
    for (const rec of mediaRecords) {
      await mediaCol.updateOne(
        { localPath: rec.localPath },
        { $set: rec },
        { upsert: true }
      );
    }

    const counts = {
      site_config: await db.collection("site_config").countDocuments(),
      pages: await db.collection("pages").countDocuments(),
      media: await db.collection("media").countDocuments(),
    };
    console.log("MONGODB_SYNC_COMPLETE:", { dbName, counts });
  } finally {
    await client.close();
  }
}

async function main() {
  const { mediaRecords, urlMap } = await uploadAllImages();
  rewriteImageUrlsInSrc(urlMap);
  await syncToMongoDB(mediaRecords);
}

main().catch((err) => {
  console.error("SYNC_FAILED:", err);
  process.exit(1);
});
