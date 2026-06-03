import { useState, useEffect } from "react";
import { Save, Trash2, Plus, ChevronLeft, Download, Mail, TrendingUp, Store, Pencil, X, Check, Copy as CopyIcon, FileText, Camera, Columns, Scale } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

const ITEMS = [
  { id: 1, cat: "Exterior", item: "Parking lot, windows, landscaping, and trash area clean and guest-ready", max: 3 },
  { id: 2, cat: "Entrance", item: "Front door, lobby, and host area clean, organized, and welcoming", max: 3 },
  { id: 3, cat: "Restrooms", item: "Clean, stocked, odor-free, and checklist posted", max: 4 },
  { id: 4, cat: "Dining Room", item: "Tables, floors, walls, menus, and syrup caddies clean", max: 4 },
  { id: 5, cat: "BOH Cleanliness", item: "Cook line, prep area, dish area, shelves, floors, and walls clean", max: 6 },
  { id: 6, cat: "Food Safety", item: "Labels accurate in cook line, walk-in, freezer, and server line", max: 6 },
  { id: 7, cat: "Food Safety", item: "Temp logs updated daily and reviewed by management", max: 4 },
  { id: 8, cat: "FSE Readiness", item: "FSE checklist completed, uploaded, and reviewed in R365", max: 4 },
  { id: 9, cat: "Equipment", item: "Major equipment working: grill, cooler, freezer, dish machine", max: 4 },
  { id: 10, cat: "Product Quality", item: "Pancakes, eggs, bacon, hash browns, coffee, and beverages meet standards", max: 6 },
  { id: 11, cat: "Beverage Area", item: "Soda and tea nozzles deep cleaned; no mold buildup", max: 3 },
  { id: 12, cat: "Prep Execution", item: "Prep list completed; core menu and recipes followed", max: 3 },
  { id: 13, cat: "Employee Standards", item: "Full uniform in place: shoes, pants, shirt, name tag, hat", max: 4 },
  { id: 14, cat: "Compliance", item: "Harassment policy and labor board poster visible and current", max: 4 },
  { id: 15, cat: "Training", item: "Employees trained in IHOP Academy and updated in TalentReef", max: 4 },
  { id: 16, cat: "Manager Execution", item: "MOD actively leading from the floor during peak time", max: 6 },
  { id: 17, cat: "Guest Experience", item: "Greeting, acknowledgment, table visits, and survey ask observed", max: 6 },
  { id: 18, cat: "Rewards Program", item: "IHOP Rewards Program actively offered to guests", max: 2 },
  { id: 19, cat: "Sales Management", item: "GM/MOD can explain sales, labor, and food projection", max: 4 },
  { id: 20, cat: "R365 Discipline", item: "Managers understand R365, schedules, labor, and action plans", max: 4 },
  { id: 21, cat: "Action Plan", item: "Current action plan completed for OE, FSE, NGC, OSAT, and sales", max: 4 },
  { id: 22, cat: "Deep Cleaning", item: "BOH and FOH weekly deep-cleaning checklist active", max: 3 },
  { id: 23, cat: "86 List", item: "86 list updated, communicated, and uploaded as required", max: 2 },
  { id: 24, cat: "Staffing", item: "Schedule matches forecast, peak hours, and weekend needs", max: 3 },
  { id: 25, cat: "Leadership Review", item: "GM/MOD understands top 3 priorities for next week", max: 4 },
];

const CATEGORIES = [...new Set(ITEMS.map(it => it.cat))];
const INSPECTION_TYPES = ["AM", "Lunch", "Dinner", "Weekend"];
const JSPDF_URL = "https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js";
// Portion-control tolerance: actual within this % of target counts as a PASS
const WEIGHT_TOLERANCE = 0.1;

function rawScore(scores) {
  return ITEMS.reduce((s, it) => s + (Number(scores?.[it.id]) || 0), 0);
}

// ---- Food weight check pass/fail ----
function weightStatus(fw) {
  const target = parseFloat(fw?.target);
  const actual = parseFloat(fw?.actual);
  if (!fw?.item || isNaN(target) || isNaN(actual) || target <= 0) return null;
  const diff = (actual - target) / target;
  if (Math.abs(diff) <= WEIGHT_TOLERANCE) return { pass: true, diff };
  return { pass: false, diff };
}

function compressImage(file, maxDim = 1000, quality = 0.6) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("read failed"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("decode failed"));
      img.onload = () => {
        let { width, height } = img;
        if (width > height && width > maxDim) { height = Math.round(height * maxDim / width); width = maxDim; }
        else if (height > maxDim) { width = Math.round(width * maxDim / height); height = maxDim; }
        const canvas = document.createElement("canvas");
        canvas.width = width; canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

function IhopMark({ height = 34 }) {
  return (
    <svg viewBox="0 0 120 56" height={height} style={{ display: "block" }} aria-label="IHOP">
      <rect x="0" y="0" width="120" height="56" rx="8" fill="#ffffff" />
      <text x="60" y="30" textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight="900" fontSize="26" fill="#1d4ed8" letterSpacing="1">IHOP</text>
      <path d="M22 40 Q60 56 98 40" stroke="#1d4ed8" strokeWidth="5" fill="none" strokeLinecap="round" />
    </svg>
  );
}

function SupervisorBadge({ height = 46, light = false }) {
  const navy = light ? "#ffffff" : "#1e3a8a";
  const blue = light ? "#dbeafe" : "#1d4ed8";
  const red = "#dc2626";
  return (
    <svg viewBox="0 0 230 70" height={height} style={{ display: "block" }} aria-label="Area Supervisor — Jose Monterrosa">
      <line x1="6" y1="18" x2="34" y2="18" stroke={navy} strokeWidth="2.5" strokeLinecap="round" />
      <line x1="10" y1="23" x2="30" y2="23" stroke={navy} strokeWidth="1.5" strokeLinecap="round" />
      <text x="115" y="24" textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight="900" fontStyle="italic" fontSize="18" fill={navy} letterSpacing="0.5">AREA SUPERVISOR</text>
      <line x1="196" y1="18" x2="224" y2="18" stroke={navy} strokeWidth="2.5" strokeLinecap="round" />
      <line x1="200" y1="23" x2="220" y2="23" stroke={navy} strokeWidth="1.5" strokeLinecap="round" />
      <line x1="20" y1="38" x2="103" y2="38" stroke={red} strokeWidth="2" strokeLinecap="round" />
      <line x1="127" y1="38" x2="210" y2="38" stroke={red} strokeWidth="2" strokeLinecap="round" />
      <rect x="110" y="33" width="10" height="10" fill={red} transform="rotate(45 115 38)" />
      <text x="115" y="60" textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight="800" fontSize="17" fill={blue} letterSpacing="1">JOSE MONTERROSA</text>
    </svg>
  );
}

function band(s) {
  if (s >= 95) return { label: "Excellent", color: "text-emerald-400", bg: "bg-emerald-500", rgb: [16, 185, 129] };
  if (s >= 85) return { label: "Good", color: "text-sky-300", bg: "bg-sky-400", rgb: [56, 189, 248] };
  if (s >= 75) return { label: "Needs Improvement", color: "text-orange-400", bg: "bg-orange-500", rgb: [249, 115, 22] };
  return { label: "Unacceptable", color: "text-red-400", bg: "bg-red-500", rgb: [239, 68, 68] };
}

function blankWeights() {
  return [
    { item: "", target: "", actual: "", unit: "oz", photo: "" },
    { item: "", target: "", actual: "", unit: "oz", photo: "" },
    { item: "", target: "", actual: "", unit: "oz", photo: "" },
  ];
}

function blankForm() {
  return {
    storeId: "", storeNumber: "", location: "", date: new Date().toISOString().slice(0, 10),
    gm: "", mod: "", reviewedBy: "Jose Monterrosa", visitTime: "", weekEnding: "", gmEmail: "",
    types: [], scores: {}, notes: {}, photos: {}, foodWeights: blankWeights(),
    action1: "", action2: "", action3: "", comments: "",
    gmSig: "", gmDate: "", modSig: "", modDate: "",
    dmSig: "Jose Monterrosa", dmDate: new Date().toISOString().slice(0, 10),
  };
}

function loadJsPDF() {
  if (window.jspdf?.jsPDF) return Promise.resolve(window.jspdf);
  return new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${JSPDF_URL}"]`);
    if (existing) { existing.addEventListener("load", () => resolve(window.jspdf)); return; }
    const s = document.createElement("script");
    s.src = JSPDF_URL;
    s.onload = () => resolve(window.jspdf);
    s.onerror = () => reject(new Error("jsPDF failed to load"));
    document.head.appendChild(s);
  });
}

export default function App() {
  const [view, setView] = useState("new");
  const [form, setForm] = useState(blankForm());
  const [saved, setSaved] = useState([]);
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState("");
  const [editId, setEditId] = useState(null);
  const [storeFilter, setStoreFilter] = useState("all");
  const [editingStore, setEditingStore] = useState(null);
  const [newStore, setNewStore] = useState({ number: "", location: "", gm: "", gmEmail: "" });
  const [shareModal, setShareModal] = useState(null);
  const [busy, setBusy] = useState(false);
  const [photoView, setPhotoView] = useState(null);
  const [photoBusy, setPhotoBusy] = useState(null);
  const [fwBusy, setFwBusy] = useState(null);
  const [compareIds, setCompareIds] = useState([]);

  const earned = rawScore(form.scores);
  const b = band(earned);

  useEffect(() => { loadAll(); }, []);
  useEffect(() => { if (toast) { const t = setTimeout(() => setToast(""), 2500); return () => clearTimeout(t); } }, [toast]);

  async function loadAll() {
    setLoading(true);
    try {
      const [evRes, stRes] = await Promise.all([window.storage.list("evals:"), window.storage.list("stores:")]);
      const evs = [];
      for (const k of (evRes?.keys || [])) {
        try { const r = await window.storage.get(k); if (r?.value) evs.push(JSON.parse(r.value)); } catch (e) {}
      }
      evs.sort((a, c) => (c.savedAt || 0) - (a.savedAt || 0));
      setSaved(evs);
      const sts = [];
      for (const k of (stRes?.keys || [])) {
        try { const r = await window.storage.get(k); if (r?.value) sts.push(JSON.parse(r.value)); } catch (e) {}
      }
      sts.sort((a, c) => (a.number || "").localeCompare(c.number || ""));
      setStores(sts);
    } catch (e) { console.error(e); }
    setLoading(false);
  }

  function set(field, val) { setForm(f => ({ ...f, [field]: val })); }
  function setScore(id, val) { setForm(f => ({ ...f, scores: { ...f.scores, [id]: val } })); }
  function setNote(id, val) { setForm(f => ({ ...f, notes: { ...f.notes, [id]: val } })); }

  function setFw(idx, key, val) {
    setForm(f => {
      const fw = (f.foodWeights || blankWeights()).map((row, i) => i === idx ? { ...row, [key]: val } : row);
      return { ...f, foodWeights: fw };
    });
  }
  async function setFwPhoto(idx, fileList) {
    const file = Array.from(fileList || []).find(x => x.type.startsWith("image/"));
    if (!file) return;
    setFwBusy(idx);
    try { const data = await compressImage(file); setFw(idx, "photo", data); setToast("Photo added"); }
    catch (e) { setToast("Photo error"); }
    finally { setFwBusy(null); }
  }

  async function addPhotos(id, fileList) {
    const files = Array.from(fileList || []).filter(f => f.type.startsWith("image/"));
    if (!files.length) return;
    setPhotoBusy(id);
    try {
      const compressed = [];
      for (const f of files) {
        try { compressed.push(await compressImage(f)); } catch (e) {}
      }
      setForm(f => {
        const cur = f.photos?.[id] || [];
        const next = [...cur, ...compressed].slice(0, 6);
        return { ...f, photos: { ...f.photos, [id]: next } };
      });
      if (compressed.length) setToast(`${compressed.length} photo${compressed.length > 1 ? "s" : ""} added`);
    } catch (e) { setToast("Photo error"); }
    finally { setPhotoBusy(null); }
  }
  function removePhoto(id, idx) {
    setForm(f => {
      const cur = (f.photos?.[id] || []).filter((_, i) => i !== idx);
      const np = { ...f.photos, [id]: cur };
      if (!cur.length) delete np[id];
      return { ...f, photos: np };
    });
  }
  function toggleType(t) { setForm(f => ({ ...f, types: f.types.includes(t) ? f.types.filter(x => x !== t) : [...f.types, t] })); }

  function pickStore(id) {
    const s = stores.find(x => x.id === id);
    if (!s) { setForm(f => ({ ...f, storeId: "" })); return; }
    setForm(f => ({ ...f, storeId: s.id, storeNumber: s.number || "", location: s.location || "", gm: s.gm || "", gmEmail: s.gmEmail || "" }));
  }

  async function addStore() {
    if (!newStore.number && !newStore.location) { setToast("Add a store # or location"); return; }
    const id = `store_${Date.now()}`;
    try { await window.storage.set(`stores:${id}`, JSON.stringify({ id, ...newStore })); setNewStore({ number: "", location: "", gm: "", gmEmail: "" }); await loadAll(); setToast("Store added"); }
    catch (e) { setToast("Save error"); }
  }
  async function updateStore(s) { try { await window.storage.set(`stores:${s.id}`, JSON.stringify(s)); setEditingStore(null); await loadAll(); setToast("Store updated"); } catch (e) { setToast("Save error"); } }
  async function removeStore(id) { try { await window.storage.delete(`stores:${id}`); await loadAll(); setToast("Store removed"); } catch (e) {} }

  async function save() {
    if (busy) return;
    if (!form.storeNumber && !form.location) { setToast("Pick or add a store first"); return; }
    setBusy(true);
    const id = editId || `eval_${Date.now()}`;
    const photos = form.photos || {};
    const hasPhotos = Object.values(photos).some(arr => arr && arr.length);
    // Food-weight photos are part of foodWeights; move them to the photos blob to keep the record small
    const fwSlim = (form.foodWeights || []).map(({ photo, ...rest }) => rest);
    const fwPhotos = (form.foodWeights || []).map(r => r.photo || "");
    const anyFwPhoto = fwPhotos.some(Boolean);
    const record = { ...form, foodWeights: fwSlim, id, savedAt: Date.now(), earned, pct: earned, bandLabel: b.label, hasPhotos: hasPhotos || anyFwPhoto };
    delete record.photos;
    try {
      const r = await window.storage.set(`evals:${id}`, JSON.stringify(record));
      if (!r) { setToast("Save failed"); return; }
      try {
        if (hasPhotos || anyFwPhoto) await window.storage.set(`photos:${id}`, JSON.stringify({ items: photos, fw: fwPhotos }));
        else await window.storage.delete(`photos:${id}`);
      } catch (e) { setToast("Saved, but photos too large to store"); }
      setToast(editId ? "Evaluation updated" : "Evaluation saved");
      setEditId(id);
      await loadAll();
    } catch (e) { setToast("Save error"); }
    finally { setBusy(false); }
  }
  async function removeEval(id) { try { await window.storage.delete(`evals:${id}`); await window.storage.delete(`photos:${id}`); setCompareIds(c => c.filter(x => x !== id)); await loadAll(); setToast("Deleted"); } catch (e) {} }

  async function loadPhotos(rec) {
    let items = {}, fw = [];
    if (rec.hasPhotos) {
      try {
        const r = await window.storage.get(`photos:${rec.id}`);
        if (r?.value) {
          const p = JSON.parse(r.value);
          if (p.items || p.fw) { items = p.items || {}; fw = p.fw || []; }
          else items = p; // legacy format
        }
      } catch (e) {}
    }
    return { items, fw };
  }

  async function openSaved(rec) {
    const { items, fw } = await loadPhotos(rec);
    const foodWeights = (rec.foodWeights || blankWeights()).map((row, i) => ({ ...row, photo: fw[i] || "" }));
    while (foodWeights.length < 3) foodWeights.push({ item: "", target: "", actual: "", unit: "oz", photo: "" });
    setForm({ ...blankForm(), ...rec, photos: items, foodWeights });
    setEditId(rec.id);
    setView("new");
    window.scrollTo(0, 0);
  }
  function newEval() { setForm(blankForm()); setEditId(null); setView("new"); window.scrollTo(0, 0); }

  function lastEvalForStore(key) {
    return saved.filter(r => (r.storeNumber || r.location) === key).sort((a, c) => (c.savedAt || 0) - (a.savedAt || 0))[0];
  }
  async function copyEvalToForm(rec) {
    const { fw } = await loadPhotos(rec);
    const today = new Date().toISOString().slice(0, 10);
    const foodWeights = (rec.foodWeights || blankWeights()).map((row, i) => ({ ...row, actual: "", photo: "" })); // keep item+target, clear this week's reading
    while (foodWeights.length < 3) foodWeights.push({ item: "", target: "", actual: "", unit: "oz", photo: "" });
    setForm({
      ...blankForm(),
      storeId: rec.storeId || "", storeNumber: rec.storeNumber || "", location: rec.location || "",
      gm: rec.gm || "", mod: rec.mod || "", gmEmail: rec.gmEmail || "",
      reviewedBy: rec.reviewedBy || "Jose Monterrosa",
      types: rec.types || [],
      scores: { ...(rec.scores || {}) },
      notes: { ...(rec.notes || {}) },
      foodWeights,
      date: today, weekEnding: "", visitTime: "",
      dmSig: "Jose Monterrosa", dmDate: today,
    });
    setEditId(null);
    setView("new");
    window.scrollTo(0, 0);
    setToast("Copied — adjust scores for this week");
  }
  async function copyLastForCurrentStore() {
    const key = form.storeNumber || form.location;
    if (!key) { setToast("Pick a store first"); return; }
    const last = lastEvalForStore(key);
    if (!last) { setToast("No prior eval for this store"); return; }
    await copyEvalToForm(last);
  }

  function buildEmail() {
    const flagged = ITEMS.filter(it => (Number(form.scores[it.id]) || 0) < it.max);
    const L = [];
    L.push(`Store #${form.storeNumber || "—"}   ${form.location || ""}`);
    L.push(`Week ending: ${form.weekEnding || form.date}`);
    if (form.types.length) L.push(`Inspection: ${form.types.join(", ")}`);
    L.push(`GM: ${form.gm || "—"}    MOD: ${form.mod || "—"}`);
    L.push("");
    L.push(`SCORE: ${earned}/100  —  ${b.label}`);
    L.push("");
    if (flagged.length) {
      L.push("ITEMS BELOW STANDARD:");
      flagged.forEach(it => {
        const v = Number(form.scores[it.id]) || 0;
        const n = form.notes[it.id] ? `  — ${form.notes[it.id]}` : "";
        L.push(`- ${it.cat} (${v}/${it.max})${n}`);
      });
      L.push("");
    } else { L.push("All items met standard. Strong work."); L.push(""); }
    const fwRows = (form.foodWeights || []).filter(r => r.item && (r.target || r.actual));
    if (fwRows.length) {
      L.push("FOOD WEIGHT / PORTION CHECK:");
      fwRows.forEach(r => {
        const st = weightStatus(r);
        const tag = st ? (st.pass ? "PASS" : "OFF " + (st.diff > 0 ? "+" : "") + Math.round(st.diff * 100) + "%") : "—";
        L.push(`- ${r.item}: target ${r.target || "—"}${r.unit}, actual ${r.actual || "—"}${r.unit}  [${tag}]`);
      });
      L.push("");
    }
    const acts = [form.action1, form.action2, form.action3].filter(Boolean);
    if (acts.length) { L.push("TOP 3 REQUIRED ACTIONS BEFORE NEXT VISIT:"); acts.forEach((a, i) => L.push(`${i + 1}. ${a}`)); L.push(""); }
    if (form.comments) { L.push("COMMENTS:"); L.push(form.comments); L.push(""); }
    L.push("Full detailed report attached as PDF.");
    L.push("");
    L.push("Atentamente y respetuosamente,");
    L.push(`${form.dmSig || "Jose Monterrosa"} | Area Supervisor`);
    return L.join("\n");
  }

  function renderEvalToDoc(doc, rec) {
    const W = doc.internal.pageSize.getWidth();
    const H = doc.internal.pageSize.getHeight();
    const M = 44;
    const CW = W - 2 * M;
    const rEarned = rec.earned ?? rec.pct ?? rawScore(rec.scores);
    const rb = band(rEarned);
    const NAVY = [29, 78, 216];
    let y = 0;

    const footer = () => {
      doc.setDrawColor(220);
      doc.setLineWidth(0.6);
      doc.line(M, H - 34, W - M, H - 34);
      doc.setFont("helvetica", "italic");
      doc.setFontSize(7.5);
      doc.setTextColor(140);
      doc.text("Leading with excellence — delivering an exceptional guest experience.", M, H - 22);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(...NAVY);
      doc.text("JOSE MONTERROSA · AREA SUPERVISOR", W - M, H - 22, { align: "right" });
    };
    const checkBreak = (need) => { if (y + need > H - 48) { footer(); doc.addPage(); y = M + 6; } };

    doc.setFillColor(...NAVY);
    doc.rect(0, 0, W, 78, "F");
    doc.setFillColor(13, 42, 130);
    doc.rect(0, 74, W, 4, "F");
    doc.setFillColor(255);
    doc.roundedRect(M, 18, 58, 34, 5, 5, "F");
    doc.setTextColor(...NAVY);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(18);
    doc.text("IHOP", M + 29, 36, { align: "center" });
    doc.setDrawColor(...NAVY);
    doc.setLineWidth(1.8);
    doc.line(M + 13, 44, M + 45, 44);
    doc.setTextColor(255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(15);
    doc.text("WEEKLY OPERATIONS EVALUATION", M + 72, 34);
    doc.setDrawColor(96, 140, 230);
    doc.setLineWidth(0.8);
    doc.line(M + 72, 40, M + 290, 40);
    doc.setFont("helvetica", "italic");
    doc.setFontSize(8.5);
    doc.setTextColor(200, 218, 255);
    doc.text('"You get what you inspect, not what you expect."', M + 72, 52);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(255);
    doc.text("AREA SUPERVISOR", W - M, 32, { align: "right" });
    doc.setDrawColor(220, 38, 38);
    doc.setLineWidth(1.2);
    doc.line(W - M - 118, 37, W - M, 37);
    doc.setFontSize(10);
    doc.setTextColor(200, 218, 255);
    doc.text("Jose Monterrosa", W - M, 50, { align: "right" });
    y = 98;

    doc.setDrawColor(220);
    doc.setLineWidth(0.8);
    doc.setFillColor(248, 250, 252);
    const infoRows = rec.types?.length ? 5 : 4;
    const infoH = 18 + infoRows * 15;
    doc.roundedRect(M, y, CW, infoH, 4, 4, "FD");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    doc.setTextColor(...NAVY);
    doc.text("VISIT DETAILS", M + 10, y + 13);
    doc.setTextColor(0);
    doc.setFontSize(9.5);
    let iy = y + 28;
    const half = CW / 2;
    const row = (lL, lR) => {
      doc.setFont("helvetica", "bold"); doc.setTextColor(90);
      doc.text(lL[0], M + 10, iy);
      doc.setFont("helvetica", "normal"); doc.setTextColor(20);
      doc.text(String(lL[1] || "—"), M + 10 + doc.getTextWidth(lL[0]) + 6, iy);
      if (lR) {
        doc.setFont("helvetica", "bold"); doc.setTextColor(90);
        doc.text(lR[0], M + half + 6, iy);
        doc.setFont("helvetica", "normal"); doc.setTextColor(20);
        doc.text(String(lR[1] || "—"), M + half + 6 + doc.getTextWidth(lR[0]) + 6, iy);
      }
      iy += 15;
    };
    row(["Store #:", rec.storeNumber], ["GM:", rec.gm]);
    row(["Location:", rec.location], ["MOD:", rec.mod]);
    row(["Date:", rec.date], ["Reviewed by:", rec.reviewedBy]);
    row(["Week ending:", rec.weekEnding], ["Visit time:", rec.visitTime]);
    if (rec.types?.length) row(["Inspection:", rec.types.join(", ")], null);
    y += infoH + 16;

    const spH = 56;
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(220);
    doc.roundedRect(M, y, CW, spH, 5, 5, "FD");
    doc.setFillColor(...rb.rgb);
    doc.roundedRect(M, y, 10, spH, 5, 5, "F");
    doc.rect(M + 5, y, 5, spH, "F");
    doc.setTextColor(...NAVY);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(30);
    doc.text(`${rEarned}`, M + 28, y + 38);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(13);
    doc.setTextColor(120);
    doc.text("/ 100", M + 28 + doc.getTextWidth(`${rEarned}`) + 6, y + 38);
    doc.setFillColor(...rb.rgb);
    const pill = rb.label.toUpperCase();
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    const pw = doc.getTextWidth(pill) + 24;
    doc.roundedRect(W - M - pw - 14, y + 18, pw, 22, 11, 11, "F");
    doc.setTextColor(255);
    doc.text(pill, W - M - pw / 2 - 14, y + 33, { align: "center" });
    y += spH + 18;

    const section = (title) => {
      checkBreak(30);
      doc.setFillColor(...NAVY);
      doc.roundedRect(M, y, CW, 20, 3, 3, "F");
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9.5);
      doc.setTextColor(255);
      doc.text(title.toUpperCase(), M + 10, y + 13.5);
      y += 30;
      doc.setTextColor(0);
    };

    section("Detailed Scoring");
    let lastCat = null;
    ITEMS.forEach(it => {
      const v = Number(rec.scores?.[it.id]) || 0;
      const note = rec.notes?.[it.id] || "";
      const pct = it.max ? v / it.max : 0;
      const desc = doc.splitTextToSize(it.item, CW - 64);
      const noteL = note ? doc.splitTextToSize(`Note: ${note}`, CW - 20) : [];
      const rowH = 16 + desc.length * 10 + (note ? noteL.length * 10 + 2 : 0) + 8;
      checkBreak(rowH + (it.cat !== lastCat ? 16 : 0));

      if (it.cat !== lastCat) {
        doc.setFont("helvetica", "bold");
        doc.setFontSize(8.5);
        doc.setTextColor(...NAVY);
        doc.text(it.cat.toUpperCase(), M, y + 2);
        doc.setDrawColor(220);
        doc.setLineWidth(0.5);
        doc.line(M + doc.getTextWidth(it.cat.toUpperCase()) + 8, y - 1, W - M, y - 1);
        y += 14;
        lastCat = it.cat;
      }

      doc.setFillColor(238, 242, 252);
      doc.circle(M + 9, y + 4, 9, "F");
      doc.setFont("helvetica", "bold");
      doc.setFontSize(8.5);
      doc.setTextColor(...NAVY);
      doc.text(String(it.id), M + 9, y + 7, { align: "center" });
      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);
      doc.setTextColor(40);
      let dy = y + 6;
      desc.forEach(l => { doc.text(l, M + 26, dy); dy += 10; });
      const st = `${v}/${it.max}`;
      doc.setFont("helvetica", "bold");
      doc.setFontSize(10);
      if (v === it.max) doc.setTextColor(16, 150, 110);
      else if (v === 0) doc.setTextColor(160);
      else doc.setTextColor(...NAVY);
      doc.text(st, W - M, y + 6, { align: "right" });
      const barW = 54, barX = W - M - barW, barY = y + 11;
      doc.setFillColor(232, 236, 242);
      doc.roundedRect(barX, barY, barW, 4, 2, 2, "F");
      const fc = v === it.max ? [16, 150, 110] : v === 0 ? [200, 200, 200] : rb.rgb;
      doc.setFillColor(...fc);
      doc.roundedRect(barX, barY, Math.max(2, barW * pct), 4, 2, 2, "F");
      let bottomY = Math.max(dy, barY + 8);
      if (note) {
        doc.setFont("helvetica", "italic");
        doc.setFontSize(8);
        doc.setTextColor(...NAVY);
        noteL.forEach(l => { doc.text(l, M + 26, bottomY); bottomY += 10; });
      }
      const pics = rec.photos?.[it.id] || [];
      if (pics.length) {
        const thumb = 66, gap = 8, perRow = Math.floor((CW - 26) / (thumb + gap));
        let px = M + 26, count = 0;
        bottomY += 4;
        pics.forEach(p => {
          if (count > 0 && count % perRow === 0) { bottomY += thumb + gap; px = M + 26; }
          checkBreak(thumb + 12);
          try {
            doc.setDrawColor(210);
            doc.setLineWidth(0.5);
            doc.roundedRect(px, bottomY, thumb, thumb, 3, 3, "S");
            doc.addImage(p, "JPEG", px + 1, bottomY + 1, thumb - 2, thumb - 2, undefined, "FAST");
          } catch (e) {}
          px += thumb + gap;
          count++;
        });
        bottomY += thumb + 6;
      }
      doc.setDrawColor(238);
      doc.setLineWidth(0.4);
      doc.line(M, bottomY + 2, W - M, bottomY + 2);
      y = bottomY + 10;
      doc.setTextColor(0);
    });
    y += 6;

    // ---- Food weight / portion check ----
    const fwRows = (rec.foodWeights || []).filter(r => r.item && (r.target || r.actual || r.photo));
    if (fwRows.length) {
      section("Food Weight / Portion Check");
      fwRows.forEach(r => {
        const stt = weightStatus(r);
        const hasPhoto = !!r.photo;
        const boxH = hasPhoto ? 86 : 44;
        checkBreak(boxH + 8);
        doc.setFillColor(248, 250, 252);
        doc.setDrawColor(220);
        doc.roundedRect(M, y, CW, boxH, 4, 4, "FD");
        // photo
        let textX = M + 12;
        if (hasPhoto) {
          try {
            doc.setDrawColor(210);
            doc.roundedRect(M + 8, y + 8, 70, 70, 3, 3, "S");
            doc.addImage(r.photo, "JPEG", M + 9, y + 9, 68, 68, undefined, "FAST");
          } catch (e) {}
          textX = M + 90;
        }
        doc.setFont("helvetica", "bold");
        doc.setFontSize(12);
        doc.setTextColor(...NAVY);
        doc.text(r.item, textX, y + 22);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(10);
        doc.setTextColor(40);
        doc.text(`Target: ${r.target || "—"} ${r.unit || ""}`, textX, y + 40);
        doc.text(`Actual: ${r.actual || "—"} ${r.unit || ""}`, textX, y + 56);
        // status pill
        if (stt) {
          const pass = stt.pass;
          const txt = pass ? "PASS" : `OFF ${stt.diff > 0 ? "+" : ""}${Math.round(stt.diff * 100)}%`;
          doc.setFillColor(...(pass ? [16, 150, 110] : [220, 38, 38]));
          doc.setFont("helvetica", "bold");
          doc.setFontSize(9.5);
          const pw2 = doc.getTextWidth(txt) + 20;
          doc.roundedRect(W - M - pw2 - 12, y + 14, pw2, 20, 10, 10, "F");
          doc.setTextColor(255);
          doc.text(txt, W - M - pw2 / 2 - 12, y + 27.5, { align: "center" });
        }
        y += boxH + 8;
      });
      doc.setFont("helvetica", "italic");
      doc.setFontSize(7.5);
      doc.setTextColor(140);
      doc.text(`Pass = actual within ${Math.round(WEIGHT_TOLERANCE * 100)}% of target portion weight.`, M, y + 2);
      y += 14;
    }

    const acts = [rec.action1, rec.action2, rec.action3].filter(Boolean);
    if (acts.length) {
      section("Top 3 Required Actions Before Next Visit");
      acts.forEach((a, i) => {
        const lines = doc.splitTextToSize(a, CW - 34);
        const boxH = lines.length * 12 + 14;
        checkBreak(boxH + 6);
        doc.setFillColor(248, 250, 252);
        doc.setDrawColor(220);
        doc.roundedRect(M, y, CW, boxH, 3, 3, "FD");
        doc.setFillColor(...NAVY);
        doc.circle(M + 16, y + boxH / 2, 9, "F");
        doc.setFont("helvetica", "bold");
        doc.setFontSize(10);
        doc.setTextColor(255);
        doc.text(String(i + 1), M + 16, y + boxH / 2 + 3.5, { align: "center" });
        doc.setFont("helvetica", "normal");
        doc.setFontSize(10);
        doc.setTextColor(30);
        let ly = y + 16;
        lines.forEach(l => { doc.text(l, M + 34, ly); ly += 12; });
        y += boxH + 8;
      });
      y += 4;
    }

    if (rec.comments) {
      section("Area Supervisor Comments");
      const lines = doc.splitTextToSize(rec.comments, CW - 24);
      const boxH = lines.length * 13 + 18;
      checkBreak(boxH + 4);
      doc.setFillColor(248, 250, 252);
      doc.setDrawColor(220);
      doc.roundedRect(M, y, CW, boxH, 3, 3, "FD");
      doc.setFillColor(220, 38, 38);
      doc.rect(M, y, 4, boxH, "F");
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.setTextColor(30);
      let ly = y + 16;
      lines.forEach(l => { doc.text(l, M + 14, ly); ly += 13; });
      y += boxH + 12;
    }

    section("Signatures");
    const sigs = [["GM", rec.gmSig, rec.gmDate], ["MOD", rec.modSig, rec.modDate], ["Area Supervisor", rec.dmSig, rec.dmDate]];
    sigs.forEach(([role, sig, dt]) => {
      checkBreak(34);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(8);
      doc.setTextColor(...NAVY);
      doc.text(role.toUpperCase(), M, y);
      doc.setDrawColor(180);
      doc.setLineWidth(0.6);
      doc.line(M, y + 18, M + 300, y + 18);
      doc.line(M + 320, y + 18, W - M, y + 18);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.setTextColor(20);
      if (sig) doc.text(sig, M + 4, y + 15);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(7.5);
      doc.setTextColor(120);
      doc.text("DATE", M + 324, y);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.setTextColor(20);
      if (dt) doc.text(dt, M + 324, y + 15);
      y += 34;
    });

    footer();
  }

  async function buildPDFBlob() {
    const { jsPDF } = await loadJsPDF();
    const doc = new jsPDF({ unit: "pt", format: "letter" });
    renderEvalToDoc(doc, { ...form, earned });
    return doc.output("blob");
  }

  async function exportAllPDF() {
    if (busy) return;
    if (!saved.length) { setToast("No saved evaluations to export"); return; }
    setBusy(true);
    setToast(`Building PDF (${saved.length} evals)…`);
    try {
      const { jsPDF } = await loadJsPDF();
      const doc = new jsPDF({ unit: "pt", format: "letter" });
      const W = doc.internal.pageSize.getWidth();
      const H = doc.internal.pageSize.getHeight();
      doc.setFillColor(29, 78, 216);
      doc.rect(0, 0, W, H, "F");
      doc.setFillColor(255);
      doc.roundedRect(W / 2 - 60, H / 2 - 160, 120, 60, 6, 6, "F");
      doc.setTextColor(29, 78, 216);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(30);
      doc.text("IHOP", W / 2, H / 2 - 122, { align: "center" });
      doc.setDrawColor(29, 78, 216);
      doc.setLineWidth(2.4);
      doc.line(W / 2 - 36, H / 2 - 112, W / 2 + 36, H / 2 - 112);
      doc.setTextColor(255);
      doc.setFontSize(20);
      doc.text("Weekly Operations Evaluations", W / 2, H / 2 - 60, { align: "center" });
      doc.setFontSize(13);
      doc.text("Combined Report — All Saved Visits", W / 2, H / 2 - 34, { align: "center" });
      doc.setFont("helvetica", "normal");
      doc.setFontSize(11);
      doc.text(`${saved.length} evaluation${saved.length !== 1 ? "s" : ""}`, W / 2, H / 2 - 4, { align: "center" });
      doc.text(`Exported ${new Date().toISOString().slice(0, 10)}`, W / 2, H / 2 + 14, { align: "center" });
      doc.setFont("helvetica", "bold");
      doc.setFontSize(12);
      doc.text("Jose Monterrosa", W / 2, H - 70, { align: "center" });
      doc.setFont("helvetica", "italic");
      doc.setFontSize(10);
      doc.text("Area Supervisor", W / 2, H - 54, { align: "center" });

      const ordered = saved.slice().sort((a, c) => (c.savedAt || 0) - (a.savedAt || 0));
      for (const rec of ordered) {
        const { items, fw } = await loadPhotos(rec);
        const foodWeights = (rec.foodWeights || []).map((row, i) => ({ ...row, photo: fw[i] || "" }));
        doc.addPage();
        renderEvalToDoc(doc, { ...rec, photos: items, foodWeights });
      }

      const blob = doc.output("blob");
      const fn = `IHOP_All_Evals_${new Date().toISOString().slice(0, 10)}.pdf`;
      const file = new File([blob], fn, { type: "application/pdf" });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        try { await navigator.share({ files: [file], title: "IHOP — All Evaluations" }); setBusy(false); return; }
        catch (e) { if (e.name === "AbortError") { setBusy(false); return; } }
      }
      triggerDownload(blob, fn);
      setToast("All evals exported");
    } catch (e) { setToast("Export failed — check connection"); console.error(e); }
    finally { setBusy(false); }
  }

  const pdfFilename = () => `IHOP_Eval_${form.storeNumber || "store"}_${form.weekEnding || form.date}.pdf`;

  async function share(mode) {
    if (busy) return;
    setBusy(true);
    try {
      const subject = `IHOP Weekly Eval — Store #${form.storeNumber || "—"} — Week ending ${form.weekEnding || form.date}`;
      const text = mode === "email" ? buildEmail() : `Full evaluation report attached.\n${subject}`;
      let blob; try { blob = await buildPDFBlob(); } catch (e) { setToast("PDF library failed to load"); setBusy(false); return; }
      const filename = pdfFilename();
      const file = new File([blob], filename, { type: "application/pdf" });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        try { await navigator.share({ files: [file], title: subject, text }); setBusy(false); return; }
        catch (e) { if (e.name === "AbortError") { setBusy(false); return; } }
      }
      setShareModal({ mode, text, subject, blob, filename });
    } finally { setBusy(false); }
  }

  async function downloadPDFOnly() {
    if (busy) return;
    setBusy(true);
    try {
      const blob = await buildPDFBlob();
      triggerDownload(blob, pdfFilename());
      setToast("PDF downloaded");
    } catch (e) { setToast("PDF failed — check connection"); console.error(e); }
    finally { setBusy(false); }
  }

  function triggerDownload(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = filename;
    document.body.appendChild(a); a.click();
    document.body.removeChild(a); URL.revokeObjectURL(url);
  }

  async function copyText(t) {
    try { await navigator.clipboard.writeText(t); setToast("Copied to clipboard"); }
    catch (e) { setToast("Copy failed — long-press the text"); }
  }

  function toggleCompare(id) {
    setCompareIds(c => c.includes(id) ? c.filter(x => x !== id) : c.length >= 4 ? c : [...c, id]);
  }

  const inp = "w-full bg-slate-800 border border-slate-700 rounded-md px-3 py-2 text-sm text-slate-100 focus:border-blue-500 focus:outline-none";
  const lbl = "block text-xs font-semibold text-blue-400 mb-1 uppercase tracking-wide";

  const storeKeys = [...new Set(saved.map(r => r.storeNumber || r.location).filter(Boolean))];
  const trendEvals = (storeFilter === "all" ? saved : saved.filter(r => (r.storeNumber || r.location) === storeFilter))
    .slice().sort((a, c) => (a.savedAt || 0) - (c.savedAt || 0));
  const chartData = trendEvals.map(r => ({ name: (r.weekEnding || r.date || "").slice(5), score: r.earned ?? r.pct ?? 0 }));
  const itemAvgs = ITEMS.map(it => {
    const vals = trendEvals.map(r => (Number(r.scores?.[it.id]) || 0) / it.max);
    const avg = vals.length ? vals.reduce((a, c) => a + c, 0) / vals.length : 0;
    return { cat: it.cat, id: it.id, avgPct: Math.round(avg * 100) };
  }).sort((a, c) => a.avgPct - c.avgPct).slice(0, 6);

  const compareEvals = compareIds.map(id => saved.find(r => r.id === id)).filter(Boolean);
  function catScore(rec, cat) {
    const items = ITEMS.filter(it => it.cat === cat);
    const e = items.reduce((s, it) => s + (Number(rec.scores?.[it.id]) || 0), 0);
    const m = items.reduce((s, it) => s + it.max, 0);
    return { e, m, pct: m ? Math.round((e / m) * 100) : 0 };
  }
  const headline = (rec) => rec.earned ?? rec.pct ?? rawScore(rec.scores);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100" style={{ fontFamily: "system-ui, sans-serif" }}>
      <style>{`input[type=range]{accent-color:#2563eb;height:34px;cursor:pointer}
        @media (max-width:640px){input:not([type=range]),textarea,select{font-size:16px!important}}`}</style>

      <div className="bg-blue-700 px-3 py-3 sticky top-0 z-20 shadow-lg">
        <div className="max-w-5xl mx-auto">
          <div className="flex items-center justify-between gap-3 mb-2.5">
            <div className="flex items-center gap-3 min-w-0">
              <IhopMark height={36} />
              <div className="min-w-0">
                <h1 className="text-base font-bold leading-tight text-white truncate">Weekly Operations Evaluation</h1>
                <p className="text-[11px] text-blue-100 truncate">"You get what you inspect, not what you expect."</p>
              </div>
            </div>
            <div className="shrink-0 bg-blue-800/60 border border-blue-400/40 rounded-lg px-2 py-1.5 hidden sm:block">
              <SupervisorBadge height={42} light />
            </div>
          </div>
          <div className="flex gap-1.5 overflow-x-auto">
            {[["new", "Eval"], ["saved", `Saved (${saved.length})`], ["compare", "Compare"], ["trends", "Trends"], ["stores", `Stores (${stores.length})`]].map(([v, label]) => (
              <button key={v} onClick={() => setView(v)} className={`shrink-0 text-xs font-semibold px-3 py-2 rounded-md ${view === v ? "bg-white text-blue-700" : "bg-blue-600 text-blue-100"}`}>{label}</button>
            ))}
          </div>
        </div>
      </div>

      {toast && <div className="fixed top-28 left-1/2 -translate-x-1/2 z-50 bg-blue-600 text-white text-sm font-semibold px-4 py-2 rounded-md shadow-lg">{toast}</div>}

      {view === "stores" ? (
        <div className="max-w-3xl mx-auto p-4">
          <div className="flex items-center gap-2 mb-3"><Store size={18} className="text-blue-400" /><h2 className="text-lg font-bold text-blue-400">My Stores</h2></div>
          <p className="text-xs text-slate-400 mb-4">Add each store once. The roster pre-fills the evaluation form so you never re-type info on a store visit.</p>

          <section className="bg-slate-900 border border-blue-700/40 rounded-lg p-4 mb-4">
            <p className="text-xs font-semibold text-blue-400 uppercase tracking-wide mb-2">Add a store</p>
            <div className="grid grid-cols-2 gap-2">
              <input className={inp} placeholder="Store #" value={newStore.number} onChange={e => setNewStore({ ...newStore, number: e.target.value })} />
              <input className={inp} placeholder="Location" value={newStore.location} onChange={e => setNewStore({ ...newStore, location: e.target.value })} />
              <input className={inp} placeholder="GM name" value={newStore.gm} onChange={e => setNewStore({ ...newStore, gm: e.target.value })} />
              <input className={inp} placeholder="GM email" type="email" value={newStore.gmEmail} onChange={e => setNewStore({ ...newStore, gmEmail: e.target.value })} />
            </div>
            <button onClick={addStore} className="mt-3 w-full flex items-center justify-center gap-1.5 text-sm font-bold bg-blue-600 text-white px-3 py-2.5 rounded-md"><Plus size={15} /> Add store</button>
          </section>

          {loading ? <p className="text-slate-500 text-sm">Loading…</p> :
            stores.length === 0 ? <p className="text-slate-500 text-sm">No stores yet. Add your 7 above.</p> :
              <div className="space-y-2">
                {stores.map(s => editingStore?.id === s.id ? (
                  <div key={s.id} className="bg-slate-900 border border-blue-700 rounded-lg p-3 space-y-2">
                    <div className="grid grid-cols-2 gap-2">
                      <input className={inp} placeholder="Store #" value={editingStore.number} onChange={e => setEditingStore({ ...editingStore, number: e.target.value })} />
                      <input className={inp} placeholder="Location" value={editingStore.location} onChange={e => setEditingStore({ ...editingStore, location: e.target.value })} />
                      <input className={inp} placeholder="GM name" value={editingStore.gm} onChange={e => setEditingStore({ ...editingStore, gm: e.target.value })} />
                      <input className={inp} placeholder="GM email" type="email" value={editingStore.gmEmail} onChange={e => setEditingStore({ ...editingStore, gmEmail: e.target.value })} />
                    </div>
                    <div className="flex gap-2">
                      <button onClick={() => updateStore(editingStore)} className="flex-1 flex items-center justify-center gap-1 text-xs font-bold bg-blue-600 text-white py-2 rounded-md"><Check size={14} /> Save</button>
                      <button onClick={() => setEditingStore(null)} className="flex-1 flex items-center justify-center gap-1 text-xs font-semibold bg-slate-800 text-slate-300 py-2 rounded-md"><X size={14} /> Cancel</button>
                    </div>
                  </div>
                ) : (
                  <div key={s.id} className="bg-slate-900 border border-slate-800 rounded-lg p-3 flex items-center justify-between">
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-sm">#{s.number || "—"} <span className="text-slate-400 font-normal">· {s.location || "—"}</span></div>
                      <div className="text-xs text-slate-500 truncate">GM: {s.gm || "—"}{s.gmEmail && ` · ${s.gmEmail}`}</div>
                    </div>
                    <div className="flex gap-1 shrink-0 ml-2">
                      <button onClick={() => setEditingStore({ ...s })} className="text-slate-400 hover:text-blue-400 p-2"><Pencil size={15} /></button>
                      <button onClick={() => removeStore(s.id)} className="text-slate-600 hover:text-red-400 p-2"><Trash2 size={15} /></button>
                    </div>
                  </div>
                ))}
              </div>}
        </div>
      ) : view === "compare" ? (
        <div className="max-w-5xl mx-auto p-4">
          <div className="flex items-center gap-2 mb-2"><Columns size={18} className="text-blue-400" /><h2 className="text-lg font-bold text-blue-400">Compare Evaluations</h2></div>
          <p className="text-xs text-slate-400 mb-4">Pick 2–4 saved evals — across stores or weeks — to see them side by side. The weakest category in each row is flagged.</p>

          {saved.length === 0 ? <p className="text-slate-500 text-sm">No saved evaluations yet.</p> : (
            <>
              <div className="bg-slate-900 border border-slate-800 rounded-lg p-3 mb-4">
                <p className="text-xs font-semibold text-slate-400 mb-2">Select up to 4 ({compareIds.length} selected)</p>
                <div className="space-y-1.5 max-h-52 overflow-y-auto">
                  {saved.map(r => {
                    const on = compareIds.includes(r.id);
                    const disabled = !on && compareIds.length >= 4;
                    return (
                      <button key={r.id} onClick={() => toggleCompare(r.id)} disabled={disabled}
                        className={`w-full text-left flex items-center justify-between gap-2 px-3 py-2 rounded-md border text-sm ${on ? "bg-blue-600/20 border-blue-500" : disabled ? "bg-slate-900 border-slate-800 opacity-40" : "bg-slate-800/50 border-slate-700"}`}>
                        <span className="truncate">#{r.storeNumber || "—"} {r.location && `· ${r.location}`} <span className="text-slate-500">· wk {r.weekEnding || r.date}</span></span>
                        <span className="shrink-0 flex items-center gap-2">
                          <span className={`font-bold ${band(headline(r)).color}`}>{headline(r)}</span>
                          {on && <Check size={15} className="text-blue-400" />}
                        </span>
                      </button>
                    );
                  })}
                </div>
                {compareIds.length > 0 && <button onClick={() => setCompareIds([])} className="mt-2 text-xs text-slate-400 hover:text-white">Clear selection</button>}
              </div>

              {compareEvals.length < 2 ? (
                <p className="text-slate-500 text-sm text-center py-8">Select at least 2 evaluations to compare.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-sm">
                    <thead>
                      <tr>
                        <th className="text-left p-2 text-xs text-slate-500 font-semibold sticky left-0 bg-slate-950">Category</th>
                        {compareEvals.map(r => (
                          <th key={r.id} className="p-2 text-center min-w-[120px]">
                            <div className="font-bold text-white text-xs">#{r.storeNumber || "—"}</div>
                            <div className="text-[10px] text-slate-400 font-normal truncate">{r.location || ""}</div>
                            <div className="text-[10px] text-slate-500 font-normal">wk {(r.weekEnding || r.date || "").slice(5)}</div>
                          </th>
                        ))}
                      </tr>
                      <tr className="border-b-2 border-blue-700">
                        <td className="p-2 text-xs font-bold text-blue-400 sticky left-0 bg-slate-950">SCORE / 100</td>
                        {compareEvals.map(r => {
                          const h = headline(r); const hb = band(h);
                          return <td key={r.id} className="p-2 text-center">
                            <div className={`text-xl font-black ${hb.color}`}>{h}</div>
                            <div className={`text-[9px] font-bold uppercase ${hb.color}`}>{hb.label}</div>
                          </td>;
                        })}
                      </tr>
                    </thead>
                    <tbody>
                      {CATEGORIES.map((cat, ci) => {
                        const cells = compareEvals.map(r => catScore(r, cat));
                        const minPct = Math.min(...cells.map(c => c.pct));
                        return (
                          <tr key={cat} className={ci % 2 ? "bg-slate-900/40" : ""}>
                            <td className="p-2 text-xs text-slate-300 sticky left-0 bg-slate-950">{cat}</td>
                            {cells.map((c, i) => {
                              const isWorst = c.pct === minPct && cells.length > 1 && cells.some(x => x.pct !== minPct);
                              const col = c.pct >= 85 ? "text-emerald-400" : c.pct >= 70 ? "text-orange-400" : "text-red-400";
                              return (
                                <td key={i} className={`p-2 text-center ${isWorst ? "bg-red-500/10 ring-1 ring-inset ring-red-500/40 rounded" : ""}`}>
                                  <span className={`font-semibold ${col}`}>{c.pct}%</span>
                                  <span className="text-[10px] text-slate-500 ml-1">{c.e}/{c.m}</span>
                                </td>
                              );
                            })}
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                  <p className="text-[11px] text-slate-500 mt-3">Red cell = lowest-scoring store in that category. Percentages are % of category max.</p>
                </div>
              )}
            </>
          )}
        </div>
      ) : view === "trends" ? (
        <div className="max-w-3xl mx-auto p-4">
          <div className="flex items-center gap-2 mb-4"><TrendingUp size={18} className="text-blue-400" /><h2 className="text-lg font-bold text-blue-400">Trends</h2></div>
          {saved.length === 0 ? <p className="text-slate-500 text-sm">No saved evaluations yet — save a few weeks to see trends.</p> : (
            <>
              <label className={lbl}>Store</label>
              <select className={`${inp} mb-4`} value={storeFilter} onChange={e => setStoreFilter(e.target.value)}>
                <option value="all">All stores</option>
                {storeKeys.map(k => <option key={k} value={k}>{k}</option>)}
              </select>
              <div className="bg-slate-900 border border-slate-800 rounded-lg p-3 mb-4">
                <p className="text-xs font-semibold text-slate-400 mb-2">Score over time (out of 100)</p>
                <div style={{ width: "100%", height: 220 }}>
                  <ResponsiveContainer>
                    <LineChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                      <XAxis dataKey="name" stroke="#64748b" fontSize={11} />
                      <YAxis domain={[0, 100]} stroke="#64748b" fontSize={11} />
                      <Tooltip contentStyle={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: 8, fontSize: 12 }} />
                      <Line type="monotone" dataKey="score" stroke="#3b82f6" strokeWidth={2.5} dot={{ r: 4, fill: "#3b82f6" }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
                <p className="text-[11px] text-slate-500 mt-1">{trendEvals.length} evaluation{trendEvals.length !== 1 ? "s" : ""} · 85+ = Good, 95+ = Excellent</p>
              </div>
              <div className="bg-slate-900 border border-slate-800 rounded-lg p-3">
                <p className="text-xs font-semibold text-slate-400 mb-3">Weakest areas (avg % of max, worst first)</p>
                <div className="space-y-2">
                  {itemAvgs.map(it => (
                    <div key={it.id}>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-slate-300">{it.cat}</span>
                        <span className={it.avgPct >= 85 ? "text-emerald-400" : it.avgPct >= 70 ? "text-orange-400" : "text-red-400"}>{it.avgPct}%</span>
                      </div>
                      <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                        <div className={`h-full ${it.avgPct >= 85 ? "bg-emerald-500" : it.avgPct >= 70 ? "bg-orange-500" : "bg-red-500"}`} style={{ width: `${it.avgPct}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
                <p className="text-[11px] text-slate-500 mt-3">These are recurring patterns — target the bottom 2–3 in next week's action plan.</p>
              </div>
            </>
          )}
        </div>
      ) : view === "saved" ? (
        <div className="max-w-3xl mx-auto p-4">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-blue-400">Saved Evaluations</h2>
            <button onClick={newEval} className="flex items-center gap-1 text-xs font-semibold bg-blue-600 text-white px-3 py-2 rounded-md"><Plus size={14} /> New</button>
          </div>

          {saved.length > 0 && (
            <button onClick={exportAllPDF} disabled={busy} className="w-full mb-4 flex items-center justify-center gap-2 text-sm font-bold bg-blue-600 text-white px-3 py-3 rounded-md disabled:opacity-50 shadow-lg">
              <Download size={16} /> {busy ? "Building PDF…" : `Export all ${saved.length} evals to PDF`}
            </button>
          )}

          {loading ? <p className="text-slate-500 text-sm">Loading…</p> :
            saved.length === 0 ? <p className="text-slate-500 text-sm">No saved evaluations yet.</p> :
              <div className="space-y-2">
                {saved.map(r => {
                  const h = headline(r); const rb = band(h);
                  return (
                    <div key={r.id} className="bg-slate-900 border border-slate-800 rounded-lg p-3 flex items-center justify-between gap-2">
                      <button onClick={() => openSaved(r)} className="text-left flex-1 min-w-0">
                        <div className="font-semibold text-sm truncate">Store #{r.storeNumber || "—"} {r.location && `· ${r.location}`}</div>
                        <div className="text-xs text-slate-400">Week ending {r.weekEnding || r.date} · {r.types?.join(", ") || "—"}</div>
                      </button>
                      <div className="flex items-center gap-2 shrink-0">
                        <div className="text-right">
                          <div className={`font-bold ${rb.color}`}>{h}/100</div>
                          <div className={`text-[10px] ${rb.color}`}>{rb.label}</div>
                        </div>
                        <button onClick={() => copyEvalToForm(r)} title="Copy as this week's eval" className="text-slate-400 hover:text-blue-400 p-1.5 rounded-md bg-slate-800/60"><CopyIcon size={15} /></button>
                        <button onClick={() => removeEval(r.id)} className="text-slate-600 hover:text-red-400 p-1.5"><Trash2 size={16} /></button>
                      </div>
                    </div>
                  );
                })}
              </div>}
        </div>
      ) : (
        <div className="max-w-3xl mx-auto p-4 pb-32">
          {editId && <div className="mb-3 text-xs text-blue-400 flex items-center gap-1"><ChevronLeft size={14} /> Editing saved evaluation</div>}

          <section className="bg-slate-900 border border-blue-700/40 rounded-lg p-4 mb-4">
            <label className={lbl}>Store</label>
            {stores.length > 0 ? (
              <select className={inp} value={form.storeId} onChange={e => pickStore(e.target.value)}>
                <option value="">— Select a store —</option>
                {stores.map(s => <option key={s.id} value={s.id}>#{s.number || "—"} · {s.location || "—"}</option>)}
              </select>
            ) : (
              <button onClick={() => setView("stores")} className="w-full text-xs font-semibold bg-blue-600 text-white px-3 py-2.5 rounded-md flex items-center justify-center gap-1"><Plus size={14} /> Add your stores first</button>
            )}
            <div className="flex items-center justify-between gap-2 mt-1.5">
              <p className="text-[11px] text-slate-500">Picking a store auto-fills the fields below. You can still override them.</p>
              {(form.storeNumber || form.location) && lastEvalForStore(form.storeNumber || form.location) && (
                <button onClick={copyLastForCurrentStore} className="shrink-0 flex items-center gap-1 text-[11px] font-semibold text-blue-300 bg-slate-800 border border-slate-700 px-2 py-1.5 rounded-md"><CopyIcon size={12} /> Copy last week</button>
              )}
            </div>
          </section>

          <section className="bg-slate-900 border border-slate-800 rounded-lg p-4 mb-4">
            <div className="grid grid-cols-2 gap-3">
              <div><label className={lbl}>Store #</label><input className={inp} value={form.storeNumber} onChange={e => set("storeNumber", e.target.value)} /></div>
              <div><label className={lbl}>Location</label><input className={inp} value={form.location} onChange={e => set("location", e.target.value)} /></div>
              <div><label className={lbl}>Date</label><input type="date" className={inp} value={form.date} onChange={e => set("date", e.target.value)} /></div>
              <div><label className={lbl}>Week Ending</label><input type="date" className={inp} value={form.weekEnding} onChange={e => set("weekEnding", e.target.value)} /></div>
              <div><label className={lbl}>GM</label><input className={inp} value={form.gm} onChange={e => set("gm", e.target.value)} /></div>
              <div><label className={lbl}>MOD</label><input className={inp} value={form.mod} onChange={e => set("mod", e.target.value)} /></div>
              <div><label className={lbl}>Reviewed By</label><input className={inp} value={form.reviewedBy} onChange={e => set("reviewedBy", e.target.value)} /></div>
              <div><label className={lbl}>Visit Time</label><input className={inp} value={form.visitTime} onChange={e => set("visitTime", e.target.value)} placeholder="e.g. 11:30 AM" /></div>
            </div>
            <div className="mt-3"><label className={lbl}>GM Email</label><input type="email" className={inp} value={form.gmEmail} onChange={e => set("gmEmail", e.target.value)} placeholder="gm@example.com" /></div>
            <div className="mt-3">
              <label className={lbl}>Inspection Type</label>
              <div className="flex flex-wrap gap-2">
                {INSPECTION_TYPES.map(t => (
                  <button key={t} onClick={() => toggleType(t)} className={`text-xs font-semibold px-3 py-1.5 rounded-full border ${form.types.includes(t) ? "bg-blue-600 text-white border-blue-600" : "bg-slate-800 text-slate-300 border-slate-700"}`}>{t}</button>
                ))}
              </div>
            </div>
          </section>

          <div className="space-y-2 mb-4">
            {ITEMS.map(it => {
              const val = Number(form.scores[it.id]) || 0;
              const full = val === it.max;
              return (
                <div key={it.id} className="bg-slate-900 border border-slate-800 rounded-lg p-3">
                  <div className="flex items-start justify-between gap-3 mb-1">
                    <div className="flex-1">
                      <span className="text-xs font-bold text-blue-400">{it.id}. {it.cat}</span>
                      <p className="text-sm text-slate-300 leading-snug">{it.item}</p>
                    </div>
                    <div className={`shrink-0 text-right ${full ? "text-emerald-400" : val === 0 ? "text-slate-600" : "text-blue-300"}`}>
                      <span className="font-bold text-xl tabular-nums">{val}</span>
                      <span className="text-xs text-slate-500">/{it.max}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <input type="range" min="0" max={it.max} step="1" value={val} onChange={e => setScore(it.id, Number(e.target.value))} className="flex-1" />
                    <button onClick={() => setScore(it.id, 0)} className="shrink-0 text-xs font-semibold w-9 h-9 rounded-md bg-slate-800 text-slate-300 active:bg-slate-700">0</button>
                    <button onClick={() => setScore(it.id, it.max)} className="shrink-0 text-xs font-semibold w-9 h-9 rounded-md bg-blue-600 text-white active:bg-blue-500">Max</button>
                  </div>
                  <input value={form.notes[it.id] || ""} onChange={e => setNote(it.id, e.target.value)} placeholder="Notes / action…" className="w-full mt-2 bg-slate-800/60 border border-slate-800 rounded px-2 py-2 text-sm text-slate-200 focus:border-blue-500 focus:outline-none" />
                  <div className="mt-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <label className="cursor-pointer shrink-0 flex items-center gap-1 text-xs font-semibold bg-slate-800 text-blue-300 border border-slate-700 px-2.5 py-1.5 rounded-md active:bg-slate-700">
                        {photoBusy === it.id ? "Adding…" : <><Camera size={13} /> Photo</>}
                        <input type="file" accept="image/*" multiple className="hidden" onChange={e => { addPhotos(it.id, e.target.files); e.target.value = ""; }} />
                      </label>
                      {(form.photos?.[it.id] || []).map((p, i) => (
                        <div key={i} className="relative shrink-0">
                          <img src={p} onClick={() => setPhotoView(p)} className="w-12 h-12 object-cover rounded-md border border-slate-700 cursor-pointer" alt="" />
                          <button onClick={() => removePhoto(it.id, i)} className="absolute -top-1.5 -right-1.5 bg-red-600 text-white rounded-full w-4 h-4 flex items-center justify-center"><X size={10} /></button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* ---- Food Weight / Portion Check ---- */}
          <section className="bg-slate-900 border border-amber-600/40 rounded-lg p-4 mb-4">
            <div className="flex items-center gap-2 mb-1">
              <Scale size={16} className="text-amber-400" />
              <label className="text-xs font-semibold text-amber-400 uppercase tracking-wide">Food Weight / Portion Check</label>
            </div>
            <p className="text-[11px] text-slate-500 mb-3">Weigh 3 menu items, enter the target and actual weight, and snap a photo of the item on the scale. Pass = within {Math.round(WEIGHT_TOLERANCE * 100)}% of target.</p>
            <div className="space-y-3">
              {(form.foodWeights || blankWeights()).map((r, idx) => {
                const stt = weightStatus(r);
                return (
                  <div key={idx} className="bg-slate-800/40 border border-slate-800 rounded-lg p-3">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-bold text-slate-400">Item {idx + 1}</span>
                      {stt && (
                        <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${stt.pass ? "bg-emerald-600 text-white" : "bg-red-600 text-white"}`}>
                          {stt.pass ? "PASS" : `OFF ${stt.diff > 0 ? "+" : ""}${Math.round(stt.diff * 100)}%`}
                        </span>
                      )}
                    </div>
                    <input className={`${inp} mb-2`} placeholder="Item name (e.g. Buttermilk pancake stack)" value={r.item} onChange={e => setFw(idx, "item", e.target.value)} />
                    <div className="grid grid-cols-3 gap-2 mb-2">
                      <div>
                        <label className="text-[10px] text-slate-500">Target</label>
                        <input type="number" inputMode="decimal" className={inp} placeholder="0" value={r.target} onChange={e => setFw(idx, "target", e.target.value)} />
                      </div>
                      <div>
                        <label className="text-[10px] text-slate-500">Actual</label>
                        <input type="number" inputMode="decimal" className={inp} placeholder="0" value={r.actual} onChange={e => setFw(idx, "actual", e.target.value)} />
                      </div>
                      <div>
                        <label className="text-[10px] text-slate-500">Unit</label>
                        <select className={inp} value={r.unit} onChange={e => setFw(idx, "unit", e.target.value)}>
                          <option value="oz">oz</option>
                          <option value="g">g</option>
                          <option value="lb">lb</option>
                        </select>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <label className="cursor-pointer shrink-0 flex items-center gap-1 text-xs font-semibold bg-slate-800 text-amber-300 border border-slate-700 px-2.5 py-1.5 rounded-md active:bg-slate-700">
                        {fwBusy === idx ? "Adding…" : <><Camera size={13} /> {r.photo ? "Replace photo" : "Photo"}</>}
                        <input type="file" accept="image/*" className="hidden" onChange={e => { setFwPhoto(idx, e.target.files); e.target.value = ""; }} />
                      </label>
                      {r.photo && (
                        <div className="relative shrink-0">
                          <img src={r.photo} onClick={() => setPhotoView(r.photo)} className="w-12 h-12 object-cover rounded-md border border-slate-700 cursor-pointer" alt="" />
                          <button onClick={() => setFw(idx, "photo", "")} className="absolute -top-1.5 -right-1.5 bg-red-600 text-white rounded-full w-4 h-4 flex items-center justify-center"><X size={10} /></button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="bg-slate-900 border border-slate-800 rounded-lg p-4 mb-4">
            <label className={lbl}>Top 3 Required Actions Before Next Visit</label>
            {[1, 2, 3].map(n => (
              <div key={n} className="flex items-center gap-2 mb-2">
                <span className="text-blue-500 font-bold text-sm w-4">{n}</span>
                <input className={inp} value={form[`action${n}`]} onChange={e => set(`action${n}`, e.target.value)} />
              </div>
            ))}
            <label className={`${lbl} mt-3`}>Area Supervisor Comments</label>
            <textarea className={`${inp} h-20 resize-none`} value={form.comments} onChange={e => set("comments", e.target.value)} />
          </section>

          <section className="bg-slate-900 border border-slate-800 rounded-lg p-4 mb-4">
            <label className={lbl}>Signatures</label>
            <div className="grid grid-cols-1 gap-3">
              {[["GM", "gmSig", "gmDate"], ["MOD", "modSig", "modDate"], ["Area Supervisor", "dmSig", "dmDate"]].map(([role, sig, dt]) => (
                <div key={sig} className="grid grid-cols-3 gap-2 items-end">
                  <div className="col-span-2"><label className="text-[10px] text-slate-500">{role}</label><input className={inp} value={form[sig]} onChange={e => set(sig, e.target.value)} /></div>
                  <div><label className="text-[10px] text-slate-500">Date</label><input type="date" className={inp} value={form[dt]} onChange={e => set(dt, e.target.value)} /></div>
                </div>
              ))}
            </div>
          </section>

          <p className="text-center text-xs text-slate-500 italic mb-4">Thank you for leading with excellence and delivering an exceptional guest experience.</p>
        </div>
      )}

      {photoView && (
        <div className="fixed inset-0 bg-black/90 z-[60] flex items-center justify-center p-4" onClick={() => setPhotoView(null)}>
          <img src={photoView} className="max-w-full max-h-full rounded-lg" alt="" />
          <button onClick={() => setPhotoView(null)} className="absolute top-4 right-4 bg-white/20 text-white rounded-full p-2"><X size={22} /></button>
        </div>
      )}

      {shareModal && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-end sm:items-center justify-center p-3" onClick={() => setShareModal(null)}>
          <div className="bg-slate-900 border border-blue-700 rounded-lg w-full max-w-2xl max-h-[92vh] flex flex-col" onClick={e => e.stopPropagation()}>
            <div className="p-3 border-b border-slate-800 flex justify-between items-center">
              <div>
                <div className="text-sm font-bold text-white">{shareModal.mode === "email" ? "Email to GM" : "Download report"}</div>
                <div className="text-[11px] text-slate-400">PDF ready · copy email text below if needed</div>
              </div>
              <button onClick={() => setShareModal(null)} className="text-slate-400 hover:text-white p-1"><X size={20} /></button>
            </div>
            {form.gmEmail && shareModal.mode === "email" && (
              <div className="p-3 bg-blue-900/30 border-b border-slate-800 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-[10px] uppercase text-blue-300 font-semibold">GM Email</div>
                  <div className="text-sm text-white font-mono truncate">{form.gmEmail}</div>
                </div>
                <button onClick={() => copyText(form.gmEmail)} className="shrink-0 text-xs font-semibold bg-blue-600 text-white px-3 py-2 rounded-md flex items-center gap-1"><CopyIcon size={13} /> Copy</button>
              </div>
            )}
            <textarea readOnly value={shareModal.text} className="flex-1 m-3 p-3 bg-slate-800 border border-slate-700 rounded text-xs text-slate-100 font-mono resize-none min-h-[180px]" />
            <div className="p-3 border-t border-slate-800 grid grid-cols-2 gap-2">
              <button onClick={() => copyText(shareModal.text)} className="flex items-center justify-center gap-1.5 text-sm font-bold bg-slate-700 text-white py-2.5 rounded-md"><CopyIcon size={15} /> Copy text</button>
              <button onClick={() => { triggerDownload(shareModal.blob, shareModal.filename); setToast("PDF downloaded"); }} className="flex items-center justify-center gap-1.5 text-sm font-bold bg-blue-600 text-white py-2.5 rounded-md"><FileText size={15} /> Download PDF</button>
            </div>
          </div>
        </div>
      )}

      {view === "new" && (
        <div className="fixed bottom-0 left-0 right-0 bg-blue-900 border-t-2 border-blue-500 z-20">
          <div className="max-w-3xl mx-auto px-4 py-3">
            <div className="flex items-center justify-between mb-1.5">
              <div className="flex items-baseline gap-2">
                <span className={`text-2xl font-black tabular-nums ${b.color}`}>{earned}</span>
                <span className="text-xs text-blue-200">/100</span>
                <span className={`text-xs font-bold uppercase ${b.color}`}>{b.label}</span>
              </div>
              <div className="flex gap-2">
                <button disabled={busy} onClick={downloadPDFOnly} className="flex items-center gap-1 text-xs font-semibold bg-blue-700 text-white px-3 py-2 rounded-md disabled:opacity-50"><FileText size={14} /></button>
                <button disabled={busy} onClick={() => share("email")} className="flex items-center gap-1 text-xs font-semibold bg-blue-700 text-white px-3 py-2 rounded-md disabled:opacity-50"><Mail size={14} /></button>
                <button disabled={busy} onClick={save} className="flex items-center gap-1.5 text-sm font-bold bg-white text-blue-700 px-4 py-2 rounded-md disabled:opacity-50"><Save size={15} /> {editId ? "Update" : "Save"}</button>
              </div>
            </div>
            <div className="h-2 bg-blue-950 rounded-full overflow-hidden">
              <div className={`h-full ${b.bg} transition-all`} style={{ width: `${earned}%` }} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}