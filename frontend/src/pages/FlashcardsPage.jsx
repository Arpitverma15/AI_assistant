import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import TopBar from "../components/TopBar";
import { CardIcon, DocIcon } from "../components/Icons";
import { listAllDocuments, getFlashcards } from "../services/api";

export default function FlashcardsPage() {
  const [groups, setGroups] = useState([]); // [{ doc, flashcards }]
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [openId, setOpenId] = useState(null);

  useEffect(() => {
    let mounted = true;

    async function load() {
      try {
        const all = await listAllDocuments();

        const withCards = all.filter((d) => d.flashcardCount > 0);

        const results = await Promise.all(
          withCards.map(async (doc) => {
            try {
              const data = await getFlashcards(doc._id);
              return { doc, flashcards: data.flashcards };
            } catch {
              return { doc, flashcards: [] };
            }
          })
        );

        if (mounted) {
          setGroups(results);
          if (results.length > 0) setOpenId(results[0].doc._id);
        }
      } catch (err) {
        if (mounted) setError(err.message);
      } finally {
        if (mounted) setLoading(false);
      }
    }

    load();
    return () => {
      mounted = false;
    };
  }, []);

  const totalCards = groups.reduce((sum, g) => sum + g.flashcards.length, 0);

  return (
    <div className="animate-fade-in text-slate-100">
      <TopBar title="Flashcards" subtitle={totalCards > 0 ? `${totalCards} flashcards across ${groups.length} document${groups.length === 1 ? "" : "s"}` : "All your flashcards in one place"} />

      <div className="px-8 pb-10">

        {error && (
          <div className="mb-6 bg-red-950/20 border border-red-900/30 text-red-400 text-sm rounded-xl px-4 py-3">
            {error}
          </div>
        )}

        {loading && <p className="text-sm text-slate-400">Loading...</p>}

        {!loading && groups.length === 0 && !error && (
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-12 text-center shadow-sm">
            <div className="w-12 h-12 rounded-xl bg-slate-800 border border-slate-700/80 flex items-center justify-center mx-auto mb-4 text-indigo-400 shadow-sm">
              <CardIcon className="w-6 h-6" />
            </div>
            <p className="text-sm font-semibold text-slate-200 mb-1">No flashcards yet</p>
            <p className="text-xs text-slate-400 mb-5">
              Open a document and generate flashcards from its Flashcards tab.
            </p>
            <Link to="/documents" className="btn-primary inline-flex text-sm">
              Go to Documents
            </Link>
          </div>
        )}

        <div className="flex flex-col gap-4">
          {groups.map(({ doc, flashcards }) => {
            const isOpen = openId === doc._id;
            return (
              <div key={doc._id} className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-sm">
                <button
                  onClick={() => setOpenId(isOpen ? null : doc._id)}
                  className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-slate-800/40 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-lg bg-slate-800 border border-slate-700/80 flex items-center justify-center text-indigo-400 flex-shrink-0">
                      <DocIcon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-white truncate">{doc.name}</p>
                      <p className="text-xs text-slate-500">{flashcards.length} flashcards</p>
                    </div>
                  </div>
                  <ChevronDown className={`w-5 h-5 text-slate-500 flex-shrink-0 transition-transform ${isOpen ? "rotate-180" : ""}`} />
                </button>

                {isOpen && (
                  <div className="px-5 pb-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 border-t border-slate-800/60 pt-4">
                    {flashcards.map((card, i) => (
                      <FlashcardPreview key={i} card={card} />
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function FlashcardPreview({ card }) {
  const [flipped, setFlipped] = useState(false);
  return (
    <div onClick={() => setFlipped((f) => !f)} className="cursor-pointer select-none h-40" style={{ perspective: "1000px" }}>
      <div
        className="relative w-full h-full transition-transform duration-500"
        style={{ transformStyle: "preserve-3d", transform: flipped ? "rotateY(180deg)" : "rotateY(0deg)" }}
      >
        <div
          className="absolute inset-0 bg-slate-950 border border-slate-800 rounded-xl p-4 flex items-center justify-center text-center overflow-y-auto"
          style={{ backfaceVisibility: "hidden" }}
        >
          <p className="text-sm font-medium text-slate-100">{card.question}</p>
        </div>
        <div
          className="absolute inset-0 bg-slate-900 border-2 border-indigo-500/60 rounded-xl p-4 flex flex-col items-center justify-center text-center overflow-y-auto shadow-sm"
          style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}
        >
          <span className="text-[10px] uppercase tracking-wider font-semibold text-indigo-400 mb-1">Answer</span>
          <p className="text-sm font-medium text-slate-100">{card.answer}</p>
        </div>
      </div>
    </div>
  );
}

function ChevronDown(props) {
  return (
    <svg {...props} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
    </svg>
  );
}
