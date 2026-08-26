"use client";

import dynamic from "next/dynamic";

// react-pdf s'appuie sur des API navigateur (canvas, DOMMatrix) absentes côté
// serveur : on charge le viewer uniquement côté client pour éviter une
// erreur au build/prerender.
const PortfolioViewer = dynamic(() => import("./PortfolioViewer"), {
  ssr: false,
});

export default function PortfolioPage() {
  return <PortfolioViewer />;
}
