#!/usr/bin/env node
/**
 * يستورد كتالوج متجر سلة (الأقسام + المنتجات) إلى متجر داخل قاعدة Firestore:
 *
 *   stores/{storeId}/categories/{sallaCategoryId}
 *   stores/{storeId}/products/{sallaProductId}
 *
 * المدخل ملف JSON ناتج عن سكربت السحب (catalog.json) بالشكل:
 *   { categories: [{ id, name, parent }], products: [{ id, name, ..., path: [{name}] }] }
 *
 * الاستخدام:
 *   node functions/scripts/import-salla-catalog.js <storeId> <catalog.json> [--wipe] [--dry]
 *
 *   --wipe  يحذف منتجات وأقسام المتجر الحالية قبل الاستيراد (لا رجعة فيه).
 *   --dry   يطبع ما سيحدث دون أي كتابة.
 *
 * المصادقة: GOOGLE_APPLICATION_CREDENTIALS أو `gcloud auth application-default login`.
 * القاعدة: FIRESTORE_DATABASE_ID (مثل estore2)، وإلا (default).
 */

const fs = require("fs");
const admin = require("firebase-admin");

const args = process.argv.slice(2);
const [storeId, catalogPath] = args.filter((a) => !a.startsWith("--"));
const wipe = args.includes("--wipe");
const dry = args.includes("--dry");

if (!storeId || !catalogPath) {
  console.error(
    "Usage: node import-salla-catalog.js <storeId> <catalog.json> [--wipe] [--dry]",
  );
  process.exit(1);
}

const catalog = JSON.parse(fs.readFileSync(catalogPath, "utf8"));

admin.initializeApp({
  credential: admin.credential.applicationDefault(),
  projectId: process.env.GCLOUD_PROJECT || process.env.FIREBASE_PROJECT_ID,
});
const { getFirestore } = require("firebase-admin/firestore");
const db = getFirestore(
  admin.app(),
  process.env.FIRESTORE_DATABASE_ID || "(default)",
);

const now = admin.firestore.FieldValue.serverTimestamp();

// الاسم -> القسم. أسماء الأقسام في هذا المتجر فريدة، والـ breadcrumb يعطي
// الاسم لا المعرّف، فهذه هي وصلة الربط الوحيدة المتاحة.
const byName = new Map(catalog.categories.map((c) => [c.name.trim(), c]));
const byId = new Map(catalog.categories.map((c) => [c.id, c]));

const rootOf = (cat) => {
  let c = cat;
  while (c && c.parent) c = byId.get(c.parent);
  return c || cat;
};

/** يحدد القسم الرئيسي والفرعي لمنتج من مسار الـ breadcrumb ثم من اسم قسمه. */
const placeProduct = (p) => {
  const names = [
    ...(p.path || []).map((x) => (x.name || "").trim()),
    (p.categoryName || "").trim(),
  ].filter(Boolean);
  let hit = null;
  for (const n of names) if (byName.has(n)) hit = byName.get(n);
  if (!hit) return { category: "", subcategory: null };
  const root = rootOf(hit);
  return {
    category: root.id,
    subcategory: hit.id === root.id ? null : hit.id,
  };
};

const chunk = (arr, n) =>
  Array.from({ length: Math.ceil(arr.length / n) }, (_, i) =>
    arr.slice(i * n, i * n + n),
  );

const deleteAll = async (col) => {
  const snap = await db.collection(col).get();
  for (const group of chunk(snap.docs, 400)) {
    const batch = db.batch();
    group.forEach((d) => batch.delete(d.ref));
    await batch.commit();
  }
  return snap.size;
};

async function main() {
  const base = `stores/${storeId}`;
  if (!(await db.doc(base).get()).exists) {
    console.error(`المتجر ${base} غير موجود — شغّل create-store.js أولاً.`);
    process.exit(1);
  }

  const roots = catalog.categories.filter((c) => !c.parent);
  const products = catalog.products;

  // صورة كل قسم: أول صورة منتج داخله، فالـ API لا يعطي صور الأقسام.
  const placed = products.map((p) => ({ p, ...placeProduct(p) }));
  const coverOf = (catId) =>
    placed.find((x) => x.category === catId && (x.p.images || [])[0])?.p
      .images[0] || "";

  const unplaced = placed.filter((x) => !x.category).length;
  console.log(
    `أقسام رئيسية: ${roots.length} · منتجات: ${products.length} · بلا قسم: ${unplaced}`,
  );

  if (dry) {
    for (const r of roots) {
      const n = placed.filter((x) => x.category === r.id).length;
      console.log(`  ${r.name} (${r.id}): ${n} منتج`);
    }
    return;
  }

  if (wipe) {
    const dp = await deleteAll(`${base}/products`);
    const dc = await deleteAll(`${base}/categories`);
    console.log(`حُذف ${dp} منتجاً و ${dc} قسماً قبل الاستيراد.`);
  }

  // الأقسام
  for (const group of chunk(roots, 300)) {
    const batch = db.batch();
    group.forEach((c, i) => {
      const subs = catalog.categories
        .filter((s) => s.parent === c.id)
        .map((s) => ({ id: s.id, name: s.name, nameEn: s.name }));
      batch.set(db.doc(`${base}/categories/${c.id}`), {
        name: c.name,
        nameEn: c.name,
        icon: "",
        image: coverOf(c.id),
        subcategories: subs,
        order: roots.indexOf(c) + i * 0,
        createdAt: now,
        updatedAt: now,
      });
    });
    await batch.commit();
  }
  console.log(`كُتب ${roots.length} قسماً.`);

  // المنتجات
  let n = 0;
  for (const group of chunk(placed, 300)) {
    const batch = db.batch();
    for (const { p, category, subcategory } of group) {
      const price = Number(p.price) || 0;
      const regular = Number(p.regular_price) || 0;
      const doc = {
        name: p.name,
        nameEn: "", // الاسم العربي وحده؛ صفحة المنتج تطبع nameEn تحت العنوان
        description: (p.description || "").trim(),
        price,
        category,
        images: (p.images || []).slice(0, 10),
        stock: p.available === false ? 0 : 99,
        featured: !!p.on_sale,
        sku: p.sku || "",
        supplierUrl: p.url || "",
        externalId: String(p.id),
        createdAt: now,
        updatedAt: now,
      };
      if (regular > price) doc.oldPrice = regular;
      if (subcategory) doc.subcategory = subcategory;
      batch.set(db.doc(`${base}/products/${p.id}`), doc);
      n++;
    }
    await batch.commit();
    console.log(`... ${n}/${placed.length}`);
  }
  console.log(`تم: ${n} منتجاً في stores/${storeId}.`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
