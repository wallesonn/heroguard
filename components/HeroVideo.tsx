"use client";

/*
 * Vídeo do hero (docs/landing-page.md, 8.2): roda sempre, em loop infinito,
 * mudo — o autoplay do navegador só é permitido assim. Clique/toque no vídeo
 * alterna o som (o desmute acontece dentro do gesto, de forma síncrona,
 * exigência do iOS/Safari). Sem camada de abertura, sem controles sobrepostos.
 */

import { useEffect, useRef, useState } from "react";

const POSTER = "/videos/hero-poster.jpg";
const VIDEO_HD = "/videos/hero-1080p.mp4";
const VIDEO_SD = "/videos/hero-720p.mp4";
const MOBILE_QUERY = "(max-width: 650px)";

export default function HeroVideo() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  // Escolhido no cliente: o celular baixa a versão 720p.
  const [src, setSrc] = useState<string | null>(null);

  useEffect(() => {
    setSrc(window.matchMedia(MOBILE_QUERY).matches ? VIDEO_SD : VIDEO_HD);
  }, []);

  // Garante o estado mudo no elemento (o atributo controlado do React nem
  // sempre é refletido na propriedade do DOM no primeiro render) e dá o
  // play() inicial, caso o autoplay do atributo tenha sido bloqueado.
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !src) return;
    video.muted = true;
    void video.play().catch(() => {
      /* Autoplay bloqueado: o poster fica visível e o primeiro clique
         (que é um gesto do usuário) retoma a reprodução. */
    });
  }, [src]);

  const toggleSound = () => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !video.muted;
    video.volume = 1;
    if (video.paused) void video.play().catch(() => {});
  };

  return (
    <div
      className="hero-screen"
      role="group"
      aria-label="Vídeo de apresentação — clique para ativar o som"
    >
      <video
        ref={videoRef}
        className="hero-video"
        src={src ?? undefined}
        poster={POSTER}
        preload="auto"
        playsInline
        autoPlay
        loop
        muted
        onClick={toggleSound}
      />
    </div>
  );
}
