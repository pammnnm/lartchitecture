"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Document, Page, pdfjs } from "react-pdf";
import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";

// Worker pdf.js chargé depuis un CDN, version alignée automatiquement sur
// celle de pdfjs-dist installée avec react-pdf.
pdfjs.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

const MAX_WIDTH = 1600;

export default function PortfolioViewer() {
  const [numPages, setNumPages] = useState(0);
  const [current, setCurrent] = useState(1);
  const [width, setWidth] = useState(0);
  const pageRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    function updateWidth() {
      setWidth(Math.min(window.innerWidth, MAX_WIDTH));
    }
    updateWidth();
    window.addEventListener("resize", updateWidth);
    return () => window.removeEventListener("resize", updateWidth);
  }, []);

  useEffect(() => {
    if (!numPages) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const idx = pageRefs.current.findIndex((el) => el === entry.target);
            if (idx !== -1) setCurrent(idx + 1);
          }
        });
      },
      { threshold: 0.6 }
    );
    pageRefs.current.forEach((el) => el && observer.observe(el));
    return () => observer.disconnect();
  }, [numPages]);

  return (
    <div className="min-h-screen bg-neutral-950">
      <Link
        href="/"
        className="fixed top-4 left-4 z-50 text-xs sm:text-sm italic text-white/70 hover:text-white bg-black/30 backdrop-blur px-3 py-1.5 rounded-full transition-colors"
      >
        ← Galerie photo
      </Link>

      {numPages > 0 && (
        <div className="fixed bottom-4 right-4 z-50 text-xs sm:text-sm italic text-white/70 bg-black/30 backdrop-blur px-3 py-1.5 rounded-full">
          {current} / {numPages}
        </div>
      )}

      <div className="h-screen overflow-y-auto snap-y snap-mandatory scroll-smooth">
        <Document
          file="/portfolio.pdf"
          onLoadSuccess={({ numPages }) => setNumPages(numPages)}
          loading={
            <div className="h-screen flex items-center justify-center text-white/60 text-sm italic">
              Chargement du portfolio…
            </div>
          }
        >
          {Array.from({ length: numPages }, (_, i) => (
            <div
              key={i}
              ref={(el) => {
                pageRefs.current[i] = el;
              }}
              className="min-h-screen w-full flex items-center justify-center snap-start snap-always px-4"
            >
              {width > 0 && (
                <Page
                  pageNumber={i + 1}
                  width={width}
                  renderTextLayer={false}
                  renderAnnotationLayer={false}
                  className="shadow-2xl"
                  loading=""
                />
              )}
            </div>
          ))}
        </Document>
      </div>
    </div>
  );
}
