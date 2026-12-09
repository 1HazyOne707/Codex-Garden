import { useState } from "react";

const BOOKS = [
  { id: "01", width: "94%", leather: "#090909", foil: "#d9b65f", bands: [13, 86], style: "panel" },
  {
    id: "02",
    width: "82%",
    leather: "#11100d",
    foil: "#f0d78a",
    bands: [18, 49, 81],
    style: "crest",
  },
  {
    id: "03",
    width: "100%",
    leather: "#050505",
    foil: "#c9a64e",
    bands: [10, 31, 69, 90],
    style: "panel",
  },
  { id: "04", width: "88%", leather: "#0c0b09", foil: "#e7c66d", bands: [15, 84], style: "ornate" },
  {
    id: "05",
    width: "97%",
    leather: "#14120d",
    foil: "#d4b45e",
    bands: [12, 43, 87],
    style: "crest",
  },
  {
    id: "06",
    width: "84%",
    leather: "#070707",
    foil: "#f0d78a",
    bands: [9, 27, 73, 91],
    style: "ornate",
  },
  { id: "07", width: "92%", leather: "#0b0a08", foil: "#c9a64e", bands: [14, 86], style: "panel" },
] as const;

/** Seven antique leather volumes stacked flat, spine-out, from top to bottom. */
export function ScribeBookStack() {
  const [selectedBook, setSelectedBook] = useState<string | null>(null);

  return (
    <nav
      aria-label="Scribe library"
      data-testid="scribe-book-stack"
      className="pointer-events-auto absolute bottom-3 left-3 top-3 flex w-[8.5rem] flex-col items-start justify-between gap-1.5 sm:left-[max(1rem,calc((100vw-80rem)/2+1rem))] sm:w-40 sm:gap-2"
    >
      {BOOKS.map((book, index) => {
        const selected = selectedBook === book.id;
        const gold = `linear-gradient(180deg, #765824, ${book.foil}, #fff0b5, ${book.foil}, #765824)`;
        return (
          <button
            key={book.id}
            type="button"
            aria-label={`Book ${index + 1}`}
            aria-pressed={selected}
            onClick={() => setSelectedBook(selected ? null : book.id)}
            className="group relative min-h-0 flex-1 shrink-0 text-left transition duration-200 hover:-translate-y-0.5 hover:brightness-125 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f2d987]"
            style={{
              width: book.width,
              marginLeft: index % 2 === 0 ? "0" : "auto",
              transform: `rotate(${index % 2 === 0 ? "-0.7deg" : "0.8deg"})`,
              filter: selected
                ? `drop-shadow(0 0 5px ${book.foil}99)`
                : "drop-shadow(2px 4px 3px #000d)",
            }}
          >
            {/* The page block peeks out beneath the rounded leather spine. */}
            <span
              aria-hidden="true"
              className="absolute inset-x-[5px] bottom-0 top-[17%] rounded-b-[4px] border-x border-b"
              style={{
                borderColor: "#9a7a3e",
                background:
                  "repeating-linear-gradient(180deg, #f1e5c2 0px, #9d875b 1px, #e5d7ae 2px, #75613d 3px, #e9ddb9 4px)",
                boxShadow: "0 3px 3px #000",
              }}
            />
            {/* A slight top-board reveal gives each volume real thickness. */}
            <span
              aria-hidden="true"
              className="absolute inset-x-[3px] top-[2px] h-[24%] rounded-t-[5px]"
              style={{
                background: "linear-gradient(180deg, #3b3020, #100e0a 70%, #050505)",
                borderTop: `1px solid ${book.foil}`,
              }}
            />
            {/* Rounded, padded spine with leather grain-like lighting and worn edges. */}
            <span
              aria-hidden="true"
              className="absolute inset-x-0 top-[12%] bottom-[12%] overflow-hidden rounded-[9px] border"
              style={{
                borderColor: book.foil,
                background: `linear-gradient(180deg, #3a3021 0%, ${book.leather} 17%, #171512 48%, #050505 79%, #211a0e 100%)`,
                boxShadow: "inset 0 3px 5px #ffffff24, inset 0 -4px 5px #000, 0 2px 3px #000",
              }}
            />
            {/* Raised bands wrap around the curved spine like real bound volumes. */}
            {book.bands.map((position) => (
              <span
                key={position}
                aria-hidden="true"
                className="absolute top-[15%] bottom-[15%] w-[5px] rounded-full"
                style={{
                  left: `${position}%`,
                  background: gold,
                  boxShadow: "0 0 2px #000, 1px 0 2px #fff5, -1px 0 2px #000",
                }}
              />
            ))}
            {/* Spine panels vary by volume rather than repeating one generic badge. */}
            {book.style === "panel" && (
              <span
                aria-hidden="true"
                className="absolute left-[25%] right-[25%] top-[27%] bottom-[27%] rounded-[3px] border"
                style={{
                  borderColor: book.foil,
                  boxShadow: `inset 0 0 0 2px #000, inset 0 0 0 3px ${book.foil}66`,
                }}
              >
                <span className="absolute inset-[3px] border border-[#b8954c]/50 rounded-[2px]" />
              </span>
            )}
            {book.style === "crest" && (
              <span
                aria-hidden="true"
                className="absolute left-1/2 top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rotate-45 border"
                style={{
                  borderColor: book.foil,
                  background: "linear-gradient(135deg, #050505, #302414)",
                  boxShadow: `0 0 3px ${book.foil}88`,
                }}
              >
                <span className="absolute inset-1 border border-[#d9b65f]/70" />
              </span>
            )}
            {book.style === "ornate" && (
              <>
                <span
                  aria-hidden="true"
                  className="absolute left-[27%] right-[27%] top-[24%] bottom-[24%] rounded-full border"
                  style={{
                    borderColor: book.foil,
                    boxShadow: `inset 0 0 0 2px #000, inset 0 0 0 3px ${book.foil}66`,
                  }}
                />
                <span
                  aria-hidden="true"
                  className="absolute left-1/2 top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rotate-45 border"
                  style={{ borderColor: book.foil, background: "#090806" }}
                />
              </>
            )}
            {/* Gold end caps and fine tooling catch light at the fore-edge. */}
            <span
              aria-hidden="true"
              className="absolute left-[3px] top-[19%] bottom-[19%] w-[3px] rounded-full"
              style={{ background: gold }}
            />
            <span
              aria-hidden="true"
              className="absolute right-[3px] top-[19%] bottom-[19%] w-[3px] rounded-full"
              style={{ background: gold }}
            />
            <span
              aria-hidden="true"
              className="absolute inset-x-[5px] top-[12%] h-px"
              style={{ background: `${book.foil}99` }}
            />
            <span
              aria-hidden="true"
              className="absolute inset-x-[5px] bottom-[12%] h-px"
              style={{ background: `${book.foil}99` }}
            />
          </button>
        );
      })}
    </nav>
  );
}
