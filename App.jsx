import React, { useState, useMemo, useEffect } from "react";
import { ShoppingBag, Search, X, Plus, Minus, ChevronLeft, BookOpen, Star } from "lucide-react";

/* =========================================================
   DATA LAYER
   Swap the bodies of these functions for Firebase/Supabase
   calls later — nothing else in the app needs to change.
========================================================= */
const STORE_KEYS = {
  books: "daves-books-v1",
  reviews: "daves-reviews-v1",
  settings: "daves-settings-v1",
};
const DEFAULT_PASSWORD = "davesbooks";

/* This standalone build stores data in the browser's localStorage
   instead of Claude's artifact storage. That means data lives on
   whichever device/browser the admin uses to make changes — it is
   NOT automatically shared with every visitor the way it was in
   the Claude.ai demo. For a real multi-visitor store you'll want to
   swap these functions for calls to Firebase, Supabase, or another
   backend; everything else in the app is written to not care where
   the data actually comes from. */
function readLocal(key) {
  try {
    const v = localStorage.getItem(key);
    return v ? JSON.parse(v) : null;
  } catch (e) {
    return null;
  }
}
function writeLocal(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.error("Failed to save", key, e);
  }
}

async function loadBooks() {
  return readLocal(STORE_KEYS.books);
}
async function saveBooks(books) {
  writeLocal(STORE_KEYS.books, books);
}
async function loadReviews() {
  return readLocal(STORE_KEYS.reviews);
}
async function saveReviews(reviews) {
  writeLocal(STORE_KEYS.reviews, reviews);
}
async function loadSettings() {
  return readLocal(STORE_KEYS.settings);
}
async function saveSettings(settings) {
  writeLocal(STORE_KEYS.settings, settings);
}
async function loadCover(id) {
  try {
    return localStorage.getItem("daves-cover-" + id);
  } catch (e) {
    return null;
  }
}
async function saveCover(id, dataUrl) {
  try {
    localStorage.setItem("daves-cover-" + id, dataUrl);
  } catch (e) {
    console.error("Failed to save cover", e);
  }
}
async function deleteCover(id) {
  try {
    localStorage.removeItem("daves-cover-" + id);
  } catch (e) {
    /* ignore */
  }
}

/* =========================================================
   SEED DATA (used only the very first time, before any
   admin changes have been saved)
========================================================= */
const SEED_BOOKS = [
  { id: 1, title: "Pride and Prejudice", author: "Jane Austen", category: "Classics", price: 11.99, note: "reread every time it rains", description: "A quick-witted young woman and a proud, wealthy man mistake first impressions for the whole truth, then spend the rest of the book unlearning them.", amazonLink: "", appleBooksLink: "", koboLink: "", gumroadLink: "", payhipLink: "", featured: true, newRelease: false, recommended: false, dateAdded: "2026-06-01T00:00:00.000Z" },
  { id: 2, title: "Moby-Dick", author: "Herman Melville", category: "Classics", price: 13.99, note: "the whale gets more page-time than you'd think", description: "A whaling captain's hunt for the white whale that maimed him slowly swallows the whole crew, and the reader, into his obsession.", amazonLink: "", appleBooksLink: "", koboLink: "", gumroadLink: "", payhipLink: "", featured: false, newRelease: false, recommended: false, dateAdded: "2026-06-03T00:00:00.000Z" },
  { id: 3, title: "Jane Eyre", author: "Charlotte Brontë", category: "Classics", price: 12.49, note: "spooky attic, sturdier heroine", description: "An orphaned governess falls for her brooding employer, only to discover the house is keeping a far bigger secret than either of them.", amazonLink: "", appleBooksLink: "", koboLink: "", gumroadLink: "", payhipLink: "", featured: false, newRelease: false, recommended: false, dateAdded: "2026-06-05T00:00:00.000Z" },
  { id: 4, title: "Alice's Adventures in Wonderland", author: "Lewis Carroll", category: "Classics", price: 9.99, note: "logic optional, wonder mandatory", description: "A girl follows a waistcoated rabbit down a hole and into a world where the rules of logic have been quietly suspended.", amazonLink: "", appleBooksLink: "", koboLink: "", gumroadLink: "", payhipLink: "", featured: false, newRelease: false, recommended: true, dateAdded: "2026-06-07T00:00:00.000Z" },
  { id: 5, title: "The Adventures of Sherlock Holmes", author: "Arthur Conan Doyle", category: "Mystery", price: 14.99, note: "still the best deduction in print", description: "Twelve cases, one impossibly observant detective, and a friend taking excellent notes on Baker Street.", amazonLink: "", appleBooksLink: "", koboLink: "", gumroadLink: "", payhipLink: "", featured: false, newRelease: false, recommended: true, dateAdded: "2026-06-09T00:00:00.000Z" },
  { id: 6, title: "The Moonstone", author: "Wilkie Collins", category: "Mystery", price: 12.99, note: "the original locked-room puzzle", description: "A cursed diamond disappears from a locked room, and it turns out half the household is lying about something.", amazonLink: "", appleBooksLink: "", koboLink: "", gumroadLink: "", payhipLink: "", featured: false, newRelease: false, recommended: false, dateAdded: "2026-06-11T00:00:00.000Z" },
  { id: 7, title: "Dracula", author: "Bram Stoker", category: "Mystery", price: 13.49, note: "told entirely through letters, still terrifying", description: "A count with unusual habits relocates to England, pieced together through the letters and diaries of the people who notice too late.", amazonLink: "", appleBooksLink: "", koboLink: "", gumroadLink: "", payhipLink: "", featured: false, newRelease: true, recommended: false, dateAdded: "2026-06-13T00:00:00.000Z" },
  { id: 8, title: "The Time Machine", author: "H.G. Wells", category: "Sci-Fi", price: 10.99, note: "ninety pages, one very long Tuesday", description: "An inventor rides a machine of his own making far into humanity's future, and doesn't much love what's waiting there.", amazonLink: "", appleBooksLink: "", koboLink: "", gumroadLink: "", payhipLink: "", featured: false, newRelease: false, recommended: false, dateAdded: "2026-06-15T00:00:00.000Z" },
  { id: 9, title: "Frankenstein", author: "Mary Shelley", category: "Sci-Fi", price: 11.49, note: "the monster reads more than you do", description: "A scientist assembles a person from spare parts, then spends the rest of the book running from what that actually means.", amazonLink: "", appleBooksLink: "", koboLink: "", gumroadLink: "", payhipLink: "", featured: true, newRelease: false, recommended: false, dateAdded: "2026-06-17T00:00:00.000Z" },
  { id: 10, title: "The War of the Worlds", author: "H.G. Wells", category: "Sci-Fi", price: 10.99, note: "London's worst commute", description: "Martians land outside London with technology nobody can answer, and the city finds out how fast civilization runs.", amazonLink: "", appleBooksLink: "", koboLink: "", gumroadLink: "", payhipLink: "", featured: false, newRelease: true, recommended: false, dateAdded: "2026-06-19T00:00:00.000Z" },
  { id: 11, title: "Meditations", author: "Marcus Aurelius", category: "Essays & Ideas", price: 9.49, note: "a Roman emperor's to-do list, basically", description: "Private notes an emperor wrote to himself between wars, on staying steady when very little else was.", amazonLink: "", appleBooksLink: "", koboLink: "", gumroadLink: "", payhipLink: "", featured: true, newRelease: false, recommended: false, dateAdded: "2026-06-21T00:00:00.000Z" },
  { id: 12, title: "Walden", author: "Henry David Thoreau", category: "Essays & Ideas", price: 12.99, note: "one man, one pond, zero notifications", description: "A man moves to a cabin by a pond for two years to find out how little he actually needs.", amazonLink: "", appleBooksLink: "", koboLink: "", gumroadLink: "", payhipLink: "", featured: false, newRelease: false, recommended: true, dateAdded: "2026-06-23T00:00:00.000Z" },
];

const SEED_REVIEWS = [
  { id: 1001, bookId: 1, name: "Harriet M.", rating: 5, text: "My fourth time reading this and it still makes me laugh out loud.", date: "2026-06-10T00:00:00.000Z" },
  { id: 1002, bookId: 1, name: "Priya K.", rating: 4, text: "Slow start but absolutely worth it.", date: "2026-06-15T00:00:00.000Z" },
  { id: 1003, bookId: 9, name: "Tom R.", rating: 5, text: "Much stranger and sadder than I expected.", date: "2026-06-20T00:00:00.000Z" },
  { id: 1004, bookId: 5, name: "Alex D.", rating: 5, text: "Perfect bedtime mystery, one case at a time.", date: "2026-06-22T00:00:00.000Z" },
];

const SPINE_STYLES = [
  { bg: "#2F4A3B", text: "#F0E6D2" },
  { bg: "#6B2A28", text: "#F0E6D2" },
  { bg: "#223349", text: "#F0E6D2" },
  { bg: "#C79A3E", text: "#2B2117" },
  { bg: "#4A2E4A", text: "#F0E6D2" },
  { bg: "#33312C", text: "#F0E6D2" },
];

const RETAILERS = [
  { key: "amazonLink", label: "Amazon" },
  { key: "appleBooksLink", label: "Apple Books" },
  { key: "koboLink", label: "Kobo" },
  { key: "gumroadLink", label: "Gumroad" },
  { key: "payhipLink", label: "Payhip" },
];

/* =========================================================
   UTILITIES
========================================================= */
function formatPrice(n) {
  return "$" + (Number(n) || 0).toFixed(2);
}
function hashCode(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}
function resizeImage(file, maxDim, quality) {
  maxDim = maxDim || 500;
  quality = quality || 0.75;
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        let width = img.width;
        let height = img.height;
        if (width > height && width > maxDim) {
          height = Math.round((height * maxDim) / width);
          width = maxDim;
        } else if (height >= width && height > maxDim) {
          width = Math.round((width * maxDim) / height);
          height = maxDim;
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.onerror = () => reject(new Error("Could not read image"));
      img.src = e.target.result;
    };
    reader.onerror = () => reject(new Error("Could not read file"));
    reader.readAsDataURL(file);
  });
}
async function exportBackup(books, reviews) {
  const coverEntries = await Promise.all(
    books.map(async (b) => [b.id, await loadCover(b.id)])
  );
  const covers = {};
  coverEntries.forEach(([id, cover]) => {
    if (cover) covers[id] = cover;
  });
  const payload = { version: 1, exportedAt: new Date().toISOString(), books, reviews, covers };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "daves-bookstore-backup-" + new Date().toISOString().slice(0, 10) + ".json";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/* =========================================================
   SMALL SHARED COMPONENTS
========================================================= */
function Grommet() {
  return (
    <div
      className="absolute -top-2 left-5 w-4 h-4 rounded-full"
      style={{
        background: "radial-gradient(circle at 35% 30%, #E4C182, #93732F)",
        boxShadow: "inset 0 1px 2px rgba(0,0,0,0.45), 0 1px 1px rgba(0,0,0,0.2)",
      }}
      aria-hidden="true"
    />
  );
}

function StampButton({ children, onClick, className = "", disabled = false }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={"stamp-btn -rotate-1 hover:rotate-0 font-type uppercase text-sm px-4 py-2 rounded-sm transition-transform disabled:opacity-40 disabled:cursor-not-allowed " + className}
    >
      {children}
    </button>
  );
}

function useCoverImage(bookId) {
  const [src, setSrc] = useState(null);
  useEffect(() => {
    let cancelled = false;
    setSrc(null);
    loadCover(bookId).then((data) => {
      if (!cancelled) setSrc(data);
    });
    return () => {
      cancelled = true;
    };
  }, [bookId]);
  return src;
}

function BookCover({ book, big = false }) {
  const src = useCoverImage(book.id);
  if (src) {
    return (
      <img
        src={src}
        alt={book.title + " cover"}
        className={"w-full object-cover rounded-sm " + (big ? "h-56 sm:h-64" : "h-40")}
      />
    );
  }
  const style = SPINE_STYLES[hashCode(String(book.id)) % SPINE_STYLES.length];
  return (
    <div
      className={"flex flex-col items-center justify-center text-center rounded-sm " + (big ? "h-56 sm:h-64 p-6" : "h-40 p-4")}
      style={{ backgroundColor: style.bg, color: style.text }}
    >
      <span className={"font-display italic leading-snug " + (big ? "text-2xl" : "text-base")}>{book.title}</span>
      <span className={"font-body mt-2 opacity-80 " + (big ? "text-base" : "text-xs")}>{book.author}</span>
    </div>
  );
}

function QuantityStepper({ qty, onIncrement, onDecrement, dark = false }) {
  const textColor = dark ? "#F0E6D2" : "#2B2117";
  return (
    <div className="flex items-center gap-2 border rounded-sm" style={{ borderColor: "#B58A4A" }}>
      <button onClick={onDecrement} aria-label="Decrease quantity" className="p-1 hover:bg-black/10 focus:outline-none">
        <Minus size={14} color="#B58A4A" />
      </button>
      <span className="font-type text-sm w-4 text-center" style={{ color: textColor }}>{qty}</span>
      <button onClick={onIncrement} aria-label="Increase quantity" className="p-1 hover:bg-black/10 focus:outline-none">
        <Plus size={14} color="#B58A4A" />
      </button>
    </div>
  );
}

function Field({ label, value, onChange, placeholder, full = false, type = "text" }) {
  const id = "f-" + label.replace(/\s+/g, "-").toLowerCase() + "-" + type;
  return (
    <div className={full ? "sm:col-span-2" : ""}>
      <label htmlFor={id} className="font-type text-ink opacity-60 text-xs block mb-1">{label}</label>
      <input
        id={id}
        type={type}
        value={value}
        onChange={onChange ? (e) => onChange(e.target.value) : undefined}
        placeholder={placeholder}
        className="w-full bg-transparent border-b py-1 font-body text-ink focus:outline-none"
        style={{ borderColor: "#B58A4A" }}
      />
    </div>
  );
}

function ConfirmDialog({ open, title, message, confirmLabel = "Confirm", onConfirm, onCancel }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(0,0,0,0.5)" }}>
      <div className="bg-card rounded-sm shadow-2xl p-6 max-w-sm w-full">
        <h3 className="font-display text-ink text-lg italic mb-2">{title}</h3>
        <p className="font-body text-ink text-sm opacity-80 mb-6">{message}</p>
        <div className="flex justify-end gap-3">
          <button onClick={onCancel} className="font-type text-ink text-sm px-3 py-2 focus:outline-none">Cancel</button>
          <StampButton onClick={onConfirm}>{confirmLabel}</StampButton>
        </div>
      </div>
    </div>
  );
}

function StarRating({ value, onChange, size = 20, readOnly = false }) {
  const stars = [1, 2, 3, 4, 5];
  return (
    <div className="flex gap-1">
      {stars.map((n) => (
        <button
          key={n}
          type="button"
          disabled={readOnly}
          onClick={() => onChange && onChange(n)}
          aria-label={n + " star" + (n > 1 ? "s" : "")}
          style={{ background: "none", border: "none", padding: 0, cursor: readOnly ? "default" : "pointer" }}
        >
          <Star size={size} color="#B58A4A" fill={n <= value ? "#B58A4A" : "none"} />
        </button>
      ))}
    </div>
  );
}

function AverageRatingBadge({ reviews, bookId }) {
  const bookReviews = reviews.filter((r) => r.bookId === bookId);
  if (bookReviews.length === 0) {
    return <span className="font-body text-xs opacity-60">No reviews yet</span>;
  }
  const avg = bookReviews.reduce((s, r) => s + r.rating, 0) / bookReviews.length;
  return (
    <span className="font-type text-sm flex items-center gap-1">
      <Star size={14} color="#B58A4A" fill="#B58A4A" /> {avg.toFixed(1)} ({bookReviews.length})
    </span>
  );
}

function ReviewForm({ bookId, onSubmit }) {
  const [name, setName] = useState("");
  const [rating, setRating] = useState(0);
  const [text, setText] = useState("");
  const canSubmit = name.trim() !== "" && rating > 0 && text.trim() !== "";
  function handleSubmit() {
    if (!canSubmit) return;
    onSubmit({ id: Date.now() + Math.random(), bookId, name: name.trim(), rating, text: text.trim(), date: new Date().toISOString() });
    setName("");
    setRating(0);
    setText("");
  }
  return (
    <div className="bg-card rounded-sm p-4 flex flex-col gap-3 h-fit">
      <h3 className="font-type text-ink uppercase text-sm">Write a Review</h3>
      <StarRating value={rating} onChange={setRating} />
      <input
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Your name"
        className="border-b bg-transparent py-1 font-body text-ink focus:outline-none"
        style={{ borderColor: "#B58A4A" }}
      />
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="What did you think?"
        rows={3}
        className="border rounded-sm p-2 font-body text-ink focus:outline-none bg-transparent"
        style={{ borderColor: "#B58A4A" }}
      />
      <StampButton onClick={handleSubmit} disabled={!canSubmit}>Submit Review</StampButton>
    </div>
  );
}

function ReviewsList({ bookId, reviews }) {
  const list = reviews.filter((r) => r.bookId === bookId).sort((a, b) => new Date(b.date) - new Date(a.date));
  if (list.length === 0) {
    return <p className="font-body opacity-70 text-sm" style={{ color: "#F0E6D2" }}>No reviews yet, be the first.</p>;
  }
  return (
    <div className="flex flex-col gap-4">
      {list.map((r) => (
        <div key={r.id} className="border-b pb-3" style={{ borderColor: "rgba(181,138,74,0.3)" }}>
          <div className="flex items-center gap-2">
            <StarRating value={r.rating} readOnly size={14} />
            <span className="font-type text-sm" style={{ color: "#F0E6D2" }}>{r.name}</span>
          </div>
          <p className="font-body text-sm opacity-90 mt-1" style={{ color: "#F0E6D2" }}>{r.text}</p>
        </div>
      ))}
    </div>
  );
}

function BookCard({ book, reviews, onSelect, onAdd }) {
  return (
    <div className="bg-card rounded-sm shadow-md p-3 flex flex-col gap-3 h-full relative">
      <Grommet />
      <button onClick={() => onSelect(book)} className="text-left focus:outline-none">
        <BookCover book={book} />
      </button>
      <div className="flex flex-col gap-1 flex-1">
        <span className="font-type text-ink opacity-60 uppercase" style={{ fontSize: "0.65rem" }}>{book.category}</span>
        <button onClick={() => onSelect(book)} className="text-left focus:outline-none">
          <h3 className="font-display text-ink text-lg leading-tight">{book.title}</h3>
        </button>
        <p className="font-body text-ink opacity-70 text-sm italic">{book.author}</p>
        {book.note && <p className="font-hand text-stamp text-lg leading-none mt-1">&ldquo;{book.note}&rdquo;</p>}
        <AverageRatingBadge reviews={reviews} bookId={book.id} />
      </div>
      <div className="flex items-center justify-between mt-1">
        <span className="font-type text-ink text-sm">{formatPrice(book.price)}</span>
        <StampButton onClick={() => onAdd(book.id)}>Add</StampButton>
      </div>
    </div>
  );
}

function HomeSection({ title, books, reviews, onSelect, onAdd }) {
  if (books.length === 0) return null;
  return (
    <section className="mb-14">
      <h2 className="font-display italic text-2xl mb-6" style={{ color: "#F0E6D2" }}>{title}</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
        {books.slice(0, 3).map((book) => (
          <BookCard key={book.id} book={book} reviews={reviews} onSelect={onSelect} onAdd={onAdd} />
        ))}
      </div>
    </section>
  );
}

/* =========================================================
   PUBLIC STORE: DETAIL / CHECKOUT / CONFIRMATION
========================================================= */
function DetailView({ book, books, reviews, onBack, onAdd, onSelect, onAddReview }) {
  const [qty, setQty] = useState(1);
  const related = books.filter((b) => b.category === book.category && b.id !== book.id).slice(0, 3);

  return (
    <div>
      <button onClick={onBack} className="flex items-center gap-1 font-type text-sm mb-8 opacity-80 hover:opacity-100 focus:outline-none" style={{ color: "#F0E6D2" }}>
        <ChevronLeft size={16} color="#F0E6D2" /> Back to the stacks
      </button>

      <div className="grid sm:grid-cols-2 gap-10">
        <div className="bg-card rounded-sm shadow-lg p-6 relative">
          <Grommet />
          <BookCover book={book} big />
        </div>

        <div>
          <p className="font-type opacity-60 text-xs uppercase" style={{ color: "#F0E6D2" }}>{book.category}</p>
          <h1 className="font-display italic text-3xl mt-2" style={{ color: "#F0E6D2" }}>{book.title}</h1>
          <p className="font-body italic opacity-80 mt-1" style={{ color: "#F0E6D2" }}>{book.author}</p>
          <div className="mt-2" style={{ color: "#F0E6D2" }}>
            <AverageRatingBadge reviews={reviews} bookId={book.id} />
          </div>
          {book.note && <p className="font-hand text-2xl mt-4" style={{ color: "#C97A63" }}>&ldquo;{book.note}&rdquo;</p>}
          <p className="font-body mt-5 leading-relaxed" style={{ color: "#F0E6D2", opacity: 0.9 }}>{book.description}</p>

          <div className="flex items-center gap-4 mt-8">
            <span className="font-type text-lg" style={{ color: "#F0E6D2" }}>{formatPrice(book.price)}</span>
            <QuantityStepper qty={qty} onIncrement={() => setQty((q) => q + 1)} onDecrement={() => setQty((q) => Math.max(1, q - 1))} dark />
          </div>
          <div className="mt-5">
            <StampButton onClick={() => { for (let i = 0; i < qty; i++) onAdd(book.id); }}>Add to cart</StampButton>
          </div>

          {RETAILERS.some((r) => book[r.key]) && (
            <div className="mt-6">
              <p className="font-type text-xs uppercase opacity-60 mb-2" style={{ color: "#F0E6D2" }}>Also available at</p>
              <div className="flex flex-wrap gap-2">
                {RETAILERS.filter((r) => book[r.key]).map((r) => (
                  <a
                    key={r.key}
                    href={book[r.key]}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="stamp-btn font-type uppercase text-xs px-3 py-2 rounded-sm inline-block"
                  >
                    {r.label}
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="mt-16 grid sm:grid-cols-2 gap-10">
        <div>
          <h2 className="font-display italic text-xl mb-4" style={{ color: "#F0E6D2" }}>Reviews</h2>
          <ReviewsList bookId={book.id} reviews={reviews} />
        </div>
        <ReviewForm bookId={book.id} onSubmit={onAddReview} />
      </div>

      {related.length > 0 && (
        <div className="mt-16">
          <h2 className="font-display italic text-xl mb-6" style={{ color: "#F0E6D2" }}>More from {book.category}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {related.map((b) => (
              <BookCard key={b.id} book={b} reviews={reviews} onSelect={onSelect} onAdd={onAdd} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function CheckoutView({ items, subtotal, shipping, total, form, setForm, onBack, onPlaceOrder }) {
  const canSubmit = form.name.trim() !== "" && form.address.trim() !== "";

  if (items.length === 0) {
    return (
      <div className="text-center py-20">
        <p className="font-body mb-4" style={{ color: "#F0E6D2" }}>Your slip is empty, nothing to check out yet.</p>
        <StampButton onClick={onBack}>Back to the stacks</StampButton>
      </div>
    );
  }

  return (
    <div>
      <button onClick={onBack} className="flex items-center gap-1 font-type text-sm mb-8 opacity-80 hover:opacity-100 focus:outline-none" style={{ color: "#F0E6D2" }}>
        <ChevronLeft size={16} color="#F0E6D2" /> Back to your slip
      </button>
      <h1 className="font-display italic text-3xl mb-8" style={{ color: "#F0E6D2" }}>Checking Out</h1>

      <div className="grid lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 flex flex-col gap-8">
          <section className="bg-card rounded-sm shadow-md p-6">
            <h2 className="font-type text-ink uppercase text-sm mb-4" style={{ letterSpacing: "0.05em" }}>Shipping</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <Field label="Full name" value={form.name} onChange={(v) => setForm((f) => ({ ...f, name: v }))} full />
              <Field label="Address" value={form.address} onChange={(v) => setForm((f) => ({ ...f, address: v }))} full />
              <Field label="City" value={form.city} onChange={(v) => setForm((f) => ({ ...f, city: v }))} />
              <Field label="ZIP code" value={form.zip} onChange={(v) => setForm((f) => ({ ...f, zip: v }))} />
            </div>
          </section>

          <section className="bg-card rounded-sm shadow-md p-6">
            <h2 className="font-type text-ink uppercase text-sm mb-4" style={{ letterSpacing: "0.05em" }}>Payment (demo)</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <Field label="Card number" placeholder="4242 4242 4242 4242" full />
              <Field label="Expiry" placeholder="12/28" />
              <Field label="CVC" placeholder="123" />
            </div>
            <p className="font-body text-ink opacity-60 text-xs mt-3">This is a demo storefront, no payment is actually processed.</p>
          </section>
        </div>

        <aside className="bg-card rounded-sm shadow-md p-6 h-fit">
          <h2 className="font-type text-ink uppercase text-sm mb-4" style={{ letterSpacing: "0.05em" }}>Order Summary</h2>
          <div className="flex flex-col gap-2 mb-4">
            {items.map(({ book, qty }) => (
              <div key={book.id} className="flex justify-between text-sm font-body text-ink">
                <span>{book.title} × {qty}</span>
                <span>{formatPrice(book.price * qty)}</span>
              </div>
            ))}
          </div>
          <div className="flex flex-col gap-1 pt-3 font-type text-sm text-ink" style={{ borderTop: "1px solid rgba(181,138,74,0.4)" }}>
            <div className="flex justify-between"><span>Subtotal</span><span>{formatPrice(subtotal)}</span></div>
            <div className="flex justify-between"><span>Shipping</span><span>{formatPrice(shipping)}</span></div>
            <div className="flex justify-between text-base mt-2"><span>Total</span><span>{formatPrice(total)}</span></div>
          </div>
          <div className="mt-6">
            <StampButton onClick={onPlaceOrder} disabled={!canSubmit} className="w-full">Place Order</StampButton>
          </div>
        </aside>
      </div>
    </div>
  );
}

function ConfirmationView({ orderNumber, onContinue }) {
  return (
    <div className="flex flex-col items-center text-center py-10">
      <div className="bg-card rounded-sm shadow-lg p-10 max-w-md w-full relative">
        <Grommet />
        <div
          className="absolute top-4 right-4 pointer-events-none -rotate-12 border-4 rounded-sm font-type uppercase px-4 py-1 text-sm"
          style={{ borderColor: "#A73B2E", color: "#A73B2E", opacity: 0.85 }}
        >
          Checked Out
        </div>
        <p className="font-type text-ink opacity-60 text-xs mt-2">ORDER {orderNumber}</p>
        <h1 className="font-display italic text-ink text-2xl mt-4">You're all set.</h1>
        <p className="font-hand text-stamp text-xl mt-4">Enjoy the book. Try not to fold the corners.</p>
      </div>
      <div className="mt-8">
        <StampButton onClick={onContinue}>Continue Browsing</StampButton>
      </div>
    </div>
  );
}

/* =========================================================
   ADMIN
========================================================= */
function AdminLogin({ onLogin, onViewStore }) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  function handleSubmit() {
    if (onLogin(password)) {
      setError("");
    } else {
      setError("That password isn't right.");
    }
  }
  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ background: "#24352B" }}>
      <div className="bg-card rounded-sm shadow-xl p-8 max-w-sm w-full">
        <h1 className="font-display italic text-2xl text-ink mb-1">Dave's Bookstore</h1>
        <p className="font-body text-ink opacity-70 text-sm mb-6">Admin sign-in</p>
        <label htmlFor="admin-password" className="font-type text-ink opacity-60 text-xs block mb-1">Password</label>
        <input
          id="admin-password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") handleSubmit(); }}
          className="w-full bg-transparent border-b py-1 mb-2 font-body text-ink focus:outline-none"
          style={{ borderColor: "#B58A4A" }}
        />
        {error && <p className="font-body text-sm mb-3" style={{ color: "#A73B2E" }}>{error}</p>}
        <StampButton onClick={handleSubmit} className="w-full mt-3">Log In</StampButton>
        <button onClick={onViewStore} className="font-type text-ink opacity-60 text-xs mt-4 underline focus:outline-none block mx-auto">
          Back to store
        </button>
      </div>
    </div>
  );
}

function AdminLayout({ tab, setTab, onLogout, onViewStore, children }) {
  const tabs = [
    { key: "dashboard", label: "Dashboard" },
    { key: "books", label: "Books" },
    { key: "homepage", label: "Homepage" },
    { key: "backup", label: "Backup" },
    { key: "settings", label: "Settings" },
  ];
  return (
    <div className="min-h-screen flex flex-col sm:flex-row" style={{ background: "#F7F3E9" }}>
      <aside className="sm:w-48 shrink-0 flex sm:flex-col items-center sm:items-stretch gap-1 p-4 overflow-x-auto sm:overflow-visible" style={{ background: "#2B2117" }}>
        <p className="font-display italic text-lg sm:text-xl mb-0 sm:mb-6 whitespace-nowrap" style={{ color: "#F0E6D2" }}>Dave's Bookstore</p>
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className="text-left px-3 py-2 rounded-sm font-type text-sm whitespace-nowrap focus:outline-none"
            style={{
              background: tab === t.key ? "#B58A4A" : "transparent",
              color: tab === t.key ? "#2B2117" : "#F0E6D2",
            }}
          >
            {t.label}
          </button>
        ))}
        <div className="hidden sm:block flex-1" />
        <button onClick={onViewStore} className="text-left px-3 py-2 rounded-sm font-type text-sm whitespace-nowrap focus:outline-none" style={{ color: "#F0E6D2" }}>
          View Store
        </button>
        <button onClick={onLogout} className="text-left px-3 py-2 rounded-sm font-type text-sm whitespace-nowrap focus:outline-none" style={{ color: "#F0E6D2" }}>
          Log Out
        </button>
      </aside>
      <main className="flex-1 p-4 sm:p-8 overflow-y-auto">{children}</main>
    </div>
  );
}

function StatCard({ label, value }) {
  return (
    <div className="bg-white rounded-md shadow-sm p-5 border" style={{ borderColor: "#E5DCC8" }}>
      <p className="font-type text-xs uppercase opacity-60" style={{ color: "#2B2117" }}>{label}</p>
      <p className="font-display text-3xl mt-1" style={{ color: "#2B2117" }}>{value}</p>
    </div>
  );
}

function AdminDashboard({ books, reviews }) {
  const totalBooks = books.length;
  const featuredCount = books.filter((b) => b.featured).length;
  const categories = new Set(books.map((b) => b.category).filter(Boolean));
  return (
    <div>
      <h2 className="font-display text-2xl text-ink mb-6">Dashboard</h2>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <StatCard label="Total Books" value={totalBooks} />
        <StatCard label="Featured" value={featuredCount} />
        <StatCard label="Categories" value={categories.size} />
        <StatCard label="Reviews" value={reviews.length} />
      </div>
    </div>
  );
}

function AdminThumb({ bookId }) {
  const src = useCoverImage(bookId);
  if (!src) return <div className="w-8 h-11 rounded-sm" style={{ background: "#E5DCC8" }} />;
  return <img src={src} alt="" className="w-8 h-11 object-cover rounded-sm" />;
}

function AdminBookList({ books, onAddNew, onEdit, onDelete, onDuplicate }) {
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [page, setPage] = useState(1);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const perPage = 10;

  useEffect(() => {
    setPage(1);
  }, [search, sortBy]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    let result = books.filter((b) => q === "" || b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q));
    result = [...result];
    if (sortBy === "newest") result.sort((a, b) => new Date(b.dateAdded) - new Date(a.dateAdded));
    else if (sortBy === "title") result.sort((a, b) => a.title.localeCompare(b.title));
    else if (sortBy === "category") result.sort((a, b) => (a.category || "").localeCompare(b.category || ""));
    return result;
  }, [books, search, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const pageItems = filtered.slice((page - 1) * perPage, page * perPage);
  const bookToDelete = books.find((b) => b.id === confirmDeleteId);

  return (
    <div>
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <h2 className="font-display text-2xl text-ink">Books ({books.length})</h2>
        <StampButton onClick={onAddNew}>+ Add New Book</StampButton>
      </div>

      <div className="flex gap-3 mb-4 flex-wrap">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by title or author..."
          className="border rounded-sm px-3 py-2 font-body text-ink text-sm bg-white flex-1"
          style={{ borderColor: "#B58A4A", minWidth: "200px" }}
        />
        <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="border rounded-sm px-3 py-2 font-body text-ink text-sm bg-white">
          <option value="newest">Newest</option>
          <option value="title">Title</option>
          <option value="category">Category</option>
        </select>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm font-body text-ink">
          <thead>
            <tr className="text-left border-b" style={{ borderColor: "#B58A4A" }}>
              <th className="py-2 pr-3"></th>
              <th className="py-2 pr-3">Title</th>
              <th className="py-2 pr-3">Author</th>
              <th className="py-2 pr-3">Category</th>
              <th className="py-2 pr-3">Price</th>
              <th className="py-2 pr-3">Flags</th>
              <th className="py-2 pr-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {pageItems.map((b) => (
              <tr key={b.id} className="border-b" style={{ borderColor: "#E5DCC8" }}>
                <td className="py-2 pr-3"><AdminThumb bookId={b.id} /></td>
                <td className="py-2 pr-3">{b.title}</td>
                <td className="py-2 pr-3 opacity-80">{b.author}</td>
                <td className="py-2 pr-3 opacity-80">{b.category}</td>
                <td className="py-2 pr-3">{formatPrice(b.price)}</td>
                <td className="py-2 pr-3 text-xs opacity-70">
                  {[b.featured && "Featured", b.newRelease && "New", b.recommended && "Rec."].filter(Boolean).join(", ") || "—"}
                </td>
                <td className="py-2 pr-3">
                  <div className="flex gap-2">
                    <button onClick={() => onEdit(b)} className="underline text-xs focus:outline-none">Edit</button>
                    <button onClick={() => onDuplicate(b)} className="underline text-xs focus:outline-none">Duplicate</button>
                    <button onClick={() => setConfirmDeleteId(b.id)} className="underline text-xs focus:outline-none" style={{ color: "#A73B2E" }}>Delete</button>
                  </div>
                </td>
              </tr>
            ))}
            {pageItems.length === 0 && (
              <tr><td colSpan={7} className="py-8 text-center opacity-60">No books match that search.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center gap-4 mt-4 font-type text-sm">
          <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1} className="disabled:opacity-30 focus:outline-none">Prev</button>
          <span>Page {page} of {totalPages}</span>
          <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="disabled:opacity-30 focus:outline-none">Next</button>
        </div>
      )}

      <ConfirmDialog
        open={!!confirmDeleteId}
        title="Delete this book?"
        message={bookToDelete ? '"' + bookToDelete.title + '" will be permanently removed. This can\'t be undone.' : ""}
        confirmLabel="Delete"
        onConfirm={() => { onDelete(confirmDeleteId); setConfirmDeleteId(null); }}
        onCancel={() => setConfirmDeleteId(null)}
      />
    </div>
  );
}

function AdminBookForm({ book, onSave, onCancel }) {
  const [form, setForm] = useState(book);
  const [preview, setPreview] = useState(null);
  const [existingCover, setExistingCover] = useState(null);
  const [processingImage, setProcessingImage] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    if (book.id) {
      loadCover(book.id).then((c) => { if (!cancelled) setExistingCover(c); });
    }
    return () => { cancelled = true; };
  }, [book.id]);

  function set(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleFile(e) {
    const file = e.target.files[0];
    if (!file) return;
    setProcessingImage(true);
    setError("");
    try {
      const dataUrl = await resizeImage(file);
      setPreview(dataUrl);
    } catch (err) {
      setError("Couldn't read that image, try a different file.");
    } finally {
      setProcessingImage(false);
    }
  }

  function handleSubmit() {
    if (!form.title.trim() || !form.author.trim()) {
      setError("Title and author are required.");
      return;
    }
    onSave(form, preview);
  }

  const coverToShow = preview || existingCover;

  return (
    <div className="max-w-2xl">
      <h2 className="font-display text-2xl text-ink mb-6">{book.id ? "Edit Book" : "Add New Book"}</h2>
      <div className="flex flex-col gap-4">
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Title" value={form.title} onChange={(v) => set("title", v)} full />
          <Field label="Author" value={form.author} onChange={(v) => set("author", v)} />
          <Field label="Category" value={form.category} onChange={(v) => set("category", v)} placeholder="e.g. Mystery" />
        </div>

        <div>
          <label className="font-type text-ink opacity-60 text-xs block mb-1">Description</label>
          <textarea
            value={form.description}
            onChange={(e) => set("description", e.target.value)}
            rows={4}
            className="w-full border rounded-sm p-2 font-body text-ink focus:outline-none bg-white"
            style={{ borderColor: "#B58A4A" }}
          />
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Price (USD)" value={String(form.price)} onChange={(v) => set("price", parseFloat(v) || 0)} type="number" />
        </div>

        <div>
          <label className="font-type text-ink opacity-60 text-xs block mb-2">Cover Image</label>
          <div className="flex items-center gap-4">
            {coverToShow ? (
              <img src={coverToShow} alt="Cover preview" className="w-20 h-28 object-cover rounded-sm shadow" />
            ) : (
              <div className="w-20 h-28 rounded-sm flex items-center justify-center text-xs opacity-50 font-body text-center" style={{ background: "#E5DCC8", color: "#2B2117" }}>
                No cover
              </div>
            )}
            <div>
              <input type="file" accept="image/*" onChange={handleFile} className="font-body text-sm" />
              {processingImage && <p className="font-body text-xs opacity-60 mt-1">Processing image…</p>}
            </div>
          </div>
        </div>

        <div>
          <p className="font-type text-ink opacity-60 text-xs mb-2 uppercase">Retailer Links (optional)</p>
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Amazon" value={form.amazonLink} onChange={(v) => set("amazonLink", v)} placeholder="https://amazon.com/..." />
            <Field label="Apple Books" value={form.appleBooksLink} onChange={(v) => set("appleBooksLink", v)} placeholder="https://books.apple.com/..." />
            <Field label="Kobo" value={form.koboLink} onChange={(v) => set("koboLink", v)} placeholder="https://kobo.com/..." />
            <Field label="Gumroad" value={form.gumroadLink} onChange={(v) => set("gumroadLink", v)} placeholder="https://gumroad.com/..." />
            <Field label="Payhip" value={form.payhipLink} onChange={(v) => set("payhipLink", v)} placeholder="https://payhip.com/..." />
          </div>
        </div>

        <div className="flex gap-6 flex-wrap">
          <label className="flex items-center gap-2 font-body text-ink text-sm">
            <input type="checkbox" checked={!!form.featured} onChange={(e) => set("featured", e.target.checked)} /> Featured
          </label>
          <label className="flex items-center gap-2 font-body text-ink text-sm">
            <input type="checkbox" checked={!!form.newRelease} onChange={(e) => set("newRelease", e.target.checked)} /> New Release
          </label>
          <label className="flex items-center gap-2 font-body text-ink text-sm">
            <input type="checkbox" checked={!!form.recommended} onChange={(e) => set("recommended", e.target.checked)} /> Recommended
          </label>
        </div>

        {error && <p className="font-body text-sm" style={{ color: "#A73B2E" }}>{error}</p>}

        <div className="flex gap-3 mt-2">
          <StampButton onClick={handleSubmit}>Save Book</StampButton>
          <button onClick={onCancel} className="font-type text-ink text-sm px-4 py-2 focus:outline-none">Cancel</button>
        </div>
      </div>
    </div>
  );
}

function AdminHomepageManager({ books, onToggle }) {
  const [search, setSearch] = useState("");
  const filtered = books.filter((b) => search.trim() === "" || b.title.toLowerCase().includes(search.trim().toLowerCase()));
  return (
    <div>
      <h2 className="font-display text-2xl text-ink mb-2">Homepage Sections</h2>
      <p className="font-body text-ink opacity-70 text-sm mb-4">Check a box to feature a book in that section on your homepage.</p>
      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search books..."
        className="border rounded-sm px-3 py-2 font-body text-ink text-sm mb-4 bg-white"
        style={{ borderColor: "#B58A4A" }}
      />
      <div className="overflow-x-auto">
        <table className="w-full text-sm font-body text-ink">
          <thead>
            <tr className="text-left border-b" style={{ borderColor: "#B58A4A" }}>
              <th className="py-2 pr-4">Book</th>
              <th className="py-2 px-2 text-center">Featured</th>
              <th className="py-2 px-2 text-center">New Release</th>
              <th className="py-2 px-2 text-center">Recommended</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((b) => (
              <tr key={b.id} className="border-b" style={{ borderColor: "#E5DCC8" }}>
                <td className="py-2 pr-4">{b.title}</td>
                <td className="py-2 px-2 text-center"><input type="checkbox" checked={!!b.featured} onChange={() => onToggle(b.id, "featured")} /></td>
                <td className="py-2 px-2 text-center"><input type="checkbox" checked={!!b.newRelease} onChange={() => onToggle(b.id, "newRelease")} /></td>
                <td className="py-2 px-2 text-center"><input type="checkbox" checked={!!b.recommended} onChange={() => onToggle(b.id, "recommended")} /></td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={4} className="py-6 text-center opacity-60">No books match that search.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function AdminBackup({ books, reviews, updateBooks, updateReviews }) {
  const [importData, setImportData] = useState(null);
  const [error, setError] = useState("");
  const [exporting, setExporting] = useState(false);

  async function handleExport() {
    setExporting(true);
    try {
      await exportBackup(books, reviews);
    } finally {
      setExporting(false);
    }
  }

  async function handleFileSelect(e) {
    const file = e.target.files[0];
    if (!file) return;
    setError("");
    try {
      const text = await file.text();
      const data = JSON.parse(text);
      if (!data || !Array.isArray(data.books)) throw new Error("bad shape");
      setImportData(data);
    } catch (err) {
      setError("That file doesn't look like a valid Dave's Bookstore backup.");
    }
    e.target.value = "";
  }

  async function confirmImport() {
    await updateBooks(importData.books || []);
    await updateReviews(importData.reviews || []);
    if (importData.covers) {
      await Promise.all(Object.entries(importData.covers).map(([id, dataUrl]) => saveCover(id, dataUrl)));
    }
    setImportData(null);
  }

  return (
    <div className="flex flex-col gap-8 max-w-lg">
      <section>
        <h2 className="font-display text-2xl text-ink mb-4">Backup &amp; Restore</h2>
        <h3 className="font-display text-ink text-lg mb-2">Export Backup</h3>
        <p className="font-body text-ink opacity-70 text-sm mb-3">Downloads everything — books, covers, and reviews — as one JSON file.</p>
        <StampButton onClick={handleExport} disabled={exporting}>{exporting ? "Preparing..." : "Export Backup"}</StampButton>
      </section>
      <section>
        <h3 className="font-display text-ink text-lg mb-2">Import Backup</h3>
        <p className="font-body text-ink opacity-70 text-sm mb-3">Choose a previously exported JSON file. This replaces your current catalog.</p>
        <input type="file" accept="application/json" onChange={handleFileSelect} className="font-body text-ink text-sm" />
        {error && <p className="font-body text-sm mt-2" style={{ color: "#A73B2E" }}>{error}</p>}
      </section>
      <ConfirmDialog
        open={!!importData}
        title="Replace current data?"
        message={importData ? "This will replace your current " + books.length + " books and " + reviews.length + " reviews with " + importData.books.length + " books and " + ((importData.reviews && importData.reviews.length) || 0) + " reviews from this backup. This can't be undone." : ""}
        confirmLabel="Replace Data"
        onConfirm={confirmImport}
        onCancel={() => setImportData(null)}
      />
    </div>
  );
}

function AdminSettings({ currentPassword, onChangePassword, onLogout }) {
  const [oldPw, setOldPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [confirmPw, setConfirmPw] = useState("");
  const [message, setMessage] = useState("");

  function handleSubmit() {
    if (oldPw !== currentPassword) {
      setMessage("Current password is incorrect.");
      return;
    }
    if (newPw.length < 4) {
      setMessage("New password should be at least 4 characters.");
      return;
    }
    if (newPw !== confirmPw) {
      setMessage("New passwords don't match.");
      return;
    }
    onChangePassword(newPw);
    setMessage("Password updated.");
    setOldPw("");
    setNewPw("");
    setConfirmPw("");
  }

  return (
    <div className="max-w-sm">
      <h2 className="font-display text-2xl text-ink mb-6">Settings</h2>
      <p className="font-body text-ink opacity-70 text-sm mb-4">
        Heads up: this password keeps out casual visitors, but this site has no real server, so it isn't secure against someone determined to bypass it. Don't store real customer or payment data here.
      </p>
      <div className="flex flex-col gap-3">
        <Field label="Current password" value={oldPw} onChange={setOldPw} type="password" />
        <Field label="New password" value={newPw} onChange={setNewPw} type="password" />
        <Field label="Confirm new password" value={confirmPw} onChange={setConfirmPw} type="password" />
      </div>
      <StampButton onClick={handleSubmit} className="mt-4">Update Password</StampButton>
      {message && <p className="font-body text-sm mt-3 text-ink">{message}</p>}
    </div>
  );
}

/* =========================================================
   MAIN APP
========================================================= */
export default function DavesBookstore() {
  const [dataLoaded, setDataLoaded] = useState(false);
  const [books, setBooks] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [settings, setSettings] = useState({ password: DEFAULT_PASSWORD });

  const [section, setSection] = useState("store");
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [adminTab, setAdminTab] = useState("dashboard");
  const [editingBook, setEditingBook] = useState(null);

  const [view, setView] = useState("catalog");
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("featured");
  const [catalogPage, setCatalogPage] = useState(1);
  const [selectedBookId, setSelectedBookId] = useState(null);
  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [orderNumber, setOrderNumber] = useState(null);
  const [checkoutForm, setCheckoutForm] = useState({ name: "", address: "", city: "", zip: "" });
  const catalogPerPage = 9;

  useEffect(() => {
    (async () => {
      const [loadedBooks, loadedReviews, loadedSettings] = await Promise.all([
        loadBooks(),
        loadReviews(),
        loadSettings(),
      ]);
      const session = localStorage.getItem("daves-admin-session");
      let finalBooks = loadedBooks;
      if (!finalBooks) {
        finalBooks = SEED_BOOKS;
        await saveBooks(SEED_BOOKS);
      }
      let finalReviews = loadedReviews;
      if (!finalReviews) {
        finalReviews = SEED_REVIEWS;
        await saveReviews(SEED_REVIEWS);
      }
      setBooks(finalBooks);
      setReviews(finalReviews);
      setSettings(loadedSettings || { password: DEFAULT_PASSWORD });
      if (session === "true") setIsAuthenticated(true);
      setDataLoaded(true);
    })();
  }, []);

  async function updateBooks(newBooks) {
    setBooks(newBooks);
    await saveBooks(newBooks);
  }
  async function updateReviews(newReviews) {
    setReviews(newReviews);
    await saveReviews(newReviews);
  }
  async function updatePassword(newPassword) {
    const newSettings = { ...settings, password: newPassword };
    setSettings(newSettings);
    await saveSettings(newSettings);
  }

  function handleLogin(attempt) {
    if (attempt === settings.password) {
      setIsAuthenticated(true);
      localStorage.setItem("daves-admin-session", "true");
      return true;
    }
    return false;
  }
  function handleLogout() {
    setIsAuthenticated(false);
    localStorage.removeItem("daves-admin-session");
  }

  function handleAddNew() {
    setEditingBook({
      id: null, title: "", author: "", description: "", category: "",
      price: 0, note: "", amazonLink: "", appleBooksLink: "", koboLink: "", gumroadLink: "", payhipLink: "",
      featured: false, newRelease: false, recommended: false, dateAdded: new Date().toISOString(),
    });
    setAdminTab("bookform");
  }
  function handleEdit(book) {
    setEditingBook({ ...book });
    setAdminTab("bookform");
  }
  async function handleSaveBook(bookData, newCoverDataUrl) {
    let newBooks;
    let id = bookData.id;
    if (id) {
      newBooks = books.map((b) => (b.id === id ? { ...bookData } : b));
    } else {
      id = Date.now() + Math.floor(Math.random() * 1000);
      newBooks = [...books, { ...bookData, id, dateAdded: new Date().toISOString() }];
    }
    if (newCoverDataUrl) await saveCover(id, newCoverDataUrl);
    await updateBooks(newBooks);
    setEditingBook(null);
    setAdminTab("books");
  }
  async function handleDeleteBook(id) {
    await updateBooks(books.filter((b) => b.id !== id));
    await deleteCover(id);
  }
  async function handleDuplicateBook(book) {
    const newId = Date.now() + Math.floor(Math.random() * 1000);
    const clone = { ...book, id: newId, title: book.title + " (Copy)", dateAdded: new Date().toISOString() };
    await updateBooks([...books, clone]);
    const cover = await loadCover(book.id);
    if (cover) await saveCover(newId, cover);
  }
  async function handleToggleFlag(id, flag) {
    const newBooks = books.map((b) => (b.id === id ? { ...b, [flag]: !b[flag] } : b));
    await updateBooks(newBooks);
  }
  async function handleAddReview(review) {
    await updateReviews([...reviews, review]);
  }

  const categories = useMemo(() => {
    const set = new Set(books.map((b) => b.category).filter(Boolean));
    return ["All", ...Array.from(set).sort()];
  }, [books]);

  const filteredBooks = useMemo(() => {
    const q = search.trim().toLowerCase();
    let result = books.filter(
      (b) =>
        (category === "All" || b.category === category) &&
        (q === "" || b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q))
    );
    result = [...result];
    if (sortBy === "title") result.sort((a, b) => a.title.localeCompare(b.title));
    else if (sortBy === "price-low") result.sort((a, b) => a.price - b.price);
    else if (sortBy === "price-high") result.sort((a, b) => b.price - a.price);
    else if (sortBy === "newest") result.sort((a, b) => new Date(b.dateAdded) - new Date(a.dateAdded));
    else result.sort((a, b) => (b.featured === a.featured ? 0 : b.featured ? 1 : -1));
    return result;
  }, [books, category, search, sortBy]);

  useEffect(() => {
    setCatalogPage(1);
  }, [category, search, sortBy]);

  const totalCatalogPages = Math.max(1, Math.ceil(filteredBooks.length / catalogPerPage));
  const pagedBooks = filteredBooks.slice((catalogPage - 1) * catalogPerPage, catalogPage * catalogPerPage);

  const cartCount = cart.reduce((s, i) => s + i.qty, 0);
  const cartItems = cart.map((i) => ({ ...i, book: books.find((b) => b.id === i.id) })).filter((i) => i.book);
  const subtotal = cartItems.reduce((s, i) => s + i.book.price * i.qty, 0);
  const shipping = cartItems.length ? 3.5 : 0;
  const total = subtotal + shipping;
  const selectedBook = books.find((b) => b.id === selectedBookId) || null;

  function addToCart(id) {
    setCart((prev) => {
      const found = prev.find((i) => i.id === id);
      if (found) return prev.map((i) => (i.id === id ? { ...i, qty: i.qty + 1 } : i));
      return [...prev, { id, qty: 1 }];
    });
  }
  function changeQty(id, delta) {
    setCart((prev) => prev.map((i) => (i.id === id ? { ...i, qty: i.qty + delta } : i)).filter((i) => i.qty > 0));
  }
  function removeItem(id) {
    setCart((prev) => prev.filter((i) => i.id !== id));
  }
  function goToBook(book) {
    setSelectedBookId(book.id);
    setView("detail");
    if (typeof window !== "undefined" && window.scrollTo) window.scrollTo(0, 0);
  }
  function goToCatalog(cat) {
    if (cat) setCategory(cat);
    setView("catalog");
    setSelectedBookId(null);
    if (typeof window !== "undefined" && window.scrollTo) window.scrollTo(0, 0);
  }
  function openCheckout() {
    setCartOpen(false);
    setView("checkout");
    if (typeof window !== "undefined" && window.scrollTo) window.scrollTo(0, 0);
  }
  function placeOrder() {
    const num = "D-" + Math.floor(100000 + Math.random() * 900000);
    setOrderNumber(num);
    setCart([]);
    setView("confirmation");
    if (typeof window !== "undefined" && window.scrollTo) window.scrollTo(0, 0);
  }

  const showFullHeader = view === "catalog" || view === "detail";

  if (!dataLoaded) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "#24352B", color: "#F0E6D2" }}>
        <p className="font-display italic text-xl">Opening the stacks…</p>
      </div>
    );
  }

  const styleBlock = (
    <style>{`
      @import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,wght@0,400;0,600;1,500&family=Newsreader:ital,wght@0,400;0,500;1,400&family=Special+Elite&family=Caveat:wght@500;700&display=swap');
      .bg-page { background-color: #24352B; }
      .bg-page-dark { background-color: #1B2820; }
      .bg-card { background-color: #F0E6D2; }
      .text-ink { color: #2B2117; }
      .text-stamp { color: #A73B2E; }
      .font-display { font-family: 'Fraunces', serif; }
      .font-body { font-family: 'Newsreader', serif; }
      .font-type { font-family: 'Special Elite', monospace; }
      .font-hand { font-family: 'Caveat', cursive; }
      .stamp-btn { font-family: 'Special Elite', monospace; border: 2px solid #A73B2E; color: #A73B2E; background: transparent; letter-spacing: 0.06em; }
      .stamp-btn:hover:not(:disabled) { background: #A73B2E; color: #F0E6D2; }
      .drawer-tab { font-family: 'Special Elite', monospace; font-size: 0.7rem; letter-spacing: 0.05em; text-transform: uppercase; padding: 0.4rem 0.8rem; background: #DCCBA3; color: #2B2117; border: 1px solid #B58A4A; border-bottom: none; border-radius: 3px 3px 0 0; cursor: pointer; transform: translateY(5px); transition: transform 0.15s ease, background 0.15s ease; }
      .drawer-tab.active { transform: translateY(0); background: #F0E6D2; box-shadow: 0 -3px 8px rgba(0,0,0,0.15); }
      .drawer-tab:hover { transform: translateY(2px); }
      button:focus-visible, input:focus-visible, a:focus-visible, select:focus-visible, textarea:focus-visible { outline: 2px solid #B58A4A; outline-offset: 2px; }
      @media (prefers-reduced-motion: reduce) { * { transition: none !important; animation: none !important; } }
    `}</style>
  );

  if (section === "admin") {
    if (!isAuthenticated) {
      return (
        <>
          {styleBlock}
          <AdminLogin onLogin={handleLogin} onViewStore={() => setSection("store")} />
        </>
      );
    }
    return (
      <>
        {styleBlock}
        <AdminLayout
          tab={adminTab}
          setTab={(t) => { setAdminTab(t); if (t !== "bookform") setEditingBook(null); }}
          onLogout={handleLogout}
          onViewStore={() => setSection("store")}
        >
          {adminTab === "dashboard" && <AdminDashboard books={books} reviews={reviews} />}
          {adminTab === "books" && (
            <AdminBookList books={books} onAddNew={handleAddNew} onEdit={handleEdit} onDelete={handleDeleteBook} onDuplicate={handleDuplicateBook} />
          )}
          {adminTab === "bookform" && editingBook && (
            <AdminBookForm book={editingBook} onSave={handleSaveBook} onCancel={() => { setEditingBook(null); setAdminTab("books"); }} />
          )}
          {adminTab === "homepage" && <AdminHomepageManager books={books} onToggle={handleToggleFlag} />}
          {adminTab === "backup" && <AdminBackup books={books} reviews={reviews} updateBooks={updateBooks} updateReviews={updateReviews} />}
          {adminTab === "settings" && <AdminSettings currentPassword={settings.password} onChangePassword={updatePassword} onLogout={handleLogout} />}
        </AdminLayout>
      </>
    );
  }

  return (
    <div className="marginalia-root min-h-screen bg-page font-body" style={{ color: "#F0E6D2" }}>
      {styleBlock}

      <header className="sticky top-0 z-30 bg-page" style={{ borderBottom: "1px solid rgba(181,138,74,0.4)" }}>
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between gap-4 flex-wrap">
          <button onClick={() => goToCatalog("All")} className="font-display italic text-xl sm:text-2xl focus:outline-none" style={{ color: "#F0E6D2" }}>
            Dave's Bookstore
          </button>

          {showFullHeader && (
            <nav className="flex flex-wrap gap-1" aria-label="Categories">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => goToCatalog(cat)}
                  className={"drawer-tab " + (view === "catalog" && category === cat ? "active" : "")}
                >
                  {cat}
                </button>
              ))}
            </nav>
          )}

          <div className="flex items-center gap-3">
            {showFullHeader && (
              <div className="flex items-center gap-2 border-b" style={{ borderColor: "#B58A4A" }}>
                <Search size={14} color="#B58A4A" />
                <input
                  value={search}
                  onChange={(e) => { setSearch(e.target.value); setView("catalog"); }}
                  placeholder="Search the stacks"
                  aria-label="Search books"
                  className="bg-transparent focus:outline-none text-sm py-1 font-body w-24 sm:w-40"
                  style={{ color: "#F0E6D2" }}
                />
              </div>
            )}
            <button onClick={() => setCartOpen(true)} className="relative p-2 focus:outline-none" aria-label="Open cart">
              <ShoppingBag size={22} color="#F0E6D2" />
              {cartCount > 0 && (
                <span
                  className="absolute -top-1 -right-1 bg-stamp text-white rounded-full flex items-center justify-center font-type"
                  style={{ width: "1.1rem", height: "1.1rem", fontSize: "0.6rem" }}
                >
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-10">
        {view === "catalog" && (
          <>
            <section className="grid sm:grid-cols-2 gap-10 items-center mb-14">
              <div>
                <h1 className="font-display italic text-4xl sm:text-5xl leading-tight" style={{ color: "#F0E6D2" }}>The stacks are open.</h1>
                <p className="font-body mt-4 text-base opacity-80 max-w-md" style={{ color: "#F0E6D2" }}>
                  Books we keep coming back to, at prices that don't feel like a museum gift shop. Add your own notes in the margins, we won't mind.
                </p>
              </div>
              <div className="bg-card rounded-sm shadow-lg p-5 -rotate-2 relative mx-auto" style={{ maxWidth: "260px", minHeight: "160px" }}>
                <Grommet />
                <p className="font-type text-ink text-xs opacity-70">DAVE'S BOOKSTORE — GENERAL COLLECTION</p>
                <p className="font-display italic text-ink text-xl mt-3">est. today, for you</p>
                <p className="font-hand text-stamp text-lg mt-4">browse the stacks, keep the book</p>
              </div>
            </section>

            {category === "All" && search.trim() === "" && (
              <>
                <HomeSection title="Featured" books={books.filter((b) => b.featured)} reviews={reviews} onSelect={goToBook} onAdd={addToCart} />
                <HomeSection title="New Releases" books={books.filter((b) => b.newRelease)} reviews={reviews} onSelect={goToBook} onAdd={addToCart} />
                <HomeSection title="Recommended" books={books.filter((b) => b.recommended)} reviews={reviews} onSelect={goToBook} onAdd={addToCart} />
              </>
            )}

            <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
              <h2 className="font-display italic text-2xl" style={{ color: "#F0E6D2" }}>
                {category === "All" ? "All Books" : category}
              </h2>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="font-type text-xs uppercase px-2 py-1 rounded-sm"
                style={{ background: "#F0E6D2", color: "#2B2117", border: "1px solid #B58A4A" }}
              >
                <option value="featured">Sort: Featured First</option>
                <option value="title">Sort: Title A-Z</option>
                <option value="price-low">Sort: Price Low to High</option>
                <option value="price-high">Sort: Price High to Low</option>
                <option value="newest">Sort: Newest</option>
              </select>
            </div>

            {pagedBooks.length === 0 ? (
              <p className="font-body opacity-70 text-center py-16" style={{ color: "#F0E6D2" }}>Nothing on the shelf matches that. Try another search or category.</p>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 pt-2">
                  {pagedBooks.map((book) => (
                    <BookCard key={book.id} book={book} reviews={reviews} onSelect={goToBook} onAdd={addToCart} />
                  ))}
                </div>
                {totalCatalogPages > 1 && (
                  <div className="flex items-center justify-center gap-4 mt-10 font-type text-sm" style={{ color: "#F0E6D2" }}>
                    <button onClick={() => setCatalogPage((p) => Math.max(1, p - 1))} disabled={catalogPage === 1} className="disabled:opacity-30 focus:outline-none">Prev</button>
                    <span>Page {catalogPage} of {totalCatalogPages}</span>
                    <button onClick={() => setCatalogPage((p) => Math.min(totalCatalogPages, p + 1))} disabled={catalogPage === totalCatalogPages} className="disabled:opacity-30 focus:outline-none">Next</button>
                  </div>
                )}
              </>
            )}
          </>
        )}

        {view === "detail" && selectedBook && (
          <DetailView book={selectedBook} books={books} reviews={reviews} onBack={() => goToCatalog()} onAdd={addToCart} onSelect={goToBook} onAddReview={handleAddReview} />
        )}

        {view === "checkout" && (
          <CheckoutView
            items={cartItems}
            subtotal={subtotal}
            shipping={shipping}
            total={total}
            form={checkoutForm}
            setForm={setCheckoutForm}
            onBack={() => { setView("catalog"); setCartOpen(true); }}
            onPlaceOrder={placeOrder}
          />
        )}

        {view === "confirmation" && <ConfirmationView orderNumber={orderNumber} onContinue={() => goToCatalog("All")} />}
      </main>

      <footer className="mt-10 py-8 text-center font-type text-xs opacity-50" style={{ color: "#F0E6D2", borderTop: "1px solid rgba(181,138,74,0.3)" }}>
        <p>Dave's Bookstore</p>
        <button onClick={() => setSection("admin")} className="underline mt-2 focus:outline-none">Admin</button>
      </footer>

      {cartOpen && (
        <div className="fixed inset-0 z-40 flex justify-end">
          <div className="absolute inset-0" style={{ background: "rgba(0,0,0,0.5)" }} onClick={() => setCartOpen(false)} />
          <div className="relative bg-page-dark w-full sm:w-96 h-full shadow-2xl p-6 overflow-y-auto" style={{ color: "#F0E6D2" }}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-display italic text-2xl">Your Borrowing Slip</h2>
              <button onClick={() => setCartOpen(false)} aria-label="Close cart" className="focus:outline-none">
                <X size={20} color="#F0E6D2" />
              </button>
            </div>

            {cartItems.length === 0 ? (
              <div className="text-center py-16 opacity-70">
                <BookOpen size={28} color="#F0E6D2" className="mx-auto mb-3" />
                <p className="font-body text-sm">Nothing checked out yet. The stacks are right there.</p>
              </div>
            ) : (
              <>
                <div className="flex flex-col gap-4">
                  {cartItems.map(({ book, qty }) => (
                    <div key={book.id} className="flex gap-3 bg-card rounded-sm p-3">
                      <div className="flex-1">
                        <p className="font-type text-ink uppercase" style={{ fontSize: "0.65rem", opacity: 0.6 }}>{book.category}</p>
                        <p className="font-display text-ink text-sm leading-tight">{book.title}</p>
                        <p className="font-body text-ink text-xs opacity-70 italic">{book.author}</p>
                        <div className="flex items-center justify-between mt-2">
                          <QuantityStepper qty={qty} onIncrement={() => changeQty(book.id, 1)} onDecrement={() => changeQty(book.id, -1)} />
                          <span className="font-type text-ink text-sm">{formatPrice(book.price * qty)}</span>
                        </div>
                      </div>
                      <button onClick={() => removeItem(book.id)} aria-label={"Remove " + book.title} className="opacity-50 hover:opacity-100 focus:outline-none self-start">
                        <X size={16} color="#2B2117" />
                      </button>
                    </div>
                  ))}
                </div>

                <div className="mt-6 pt-4" style={{ borderTop: "1px solid rgba(181,138,74,0.4)" }}>
                  <div className="flex justify-between font-type text-sm mb-4">
                    <span>Subtotal</span>
                    <span>{formatPrice(subtotal)}</span>
                  </div>
                  <StampButton onClick={openCheckout} className="w-full">Proceed to Checkout</StampButton>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
