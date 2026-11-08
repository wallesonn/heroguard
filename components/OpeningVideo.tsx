"use client";

/*
 * Experiência de abertura com o vídeo de apresentação (docs/landing-page.md, 8.2).
 * O vídeo entra em primeiro plano numa camada fixa; a landing page continua
 * visível atrás, escurecida e translúcida; rolagem bloqueada (sem prender foco
 * nem leitores de tela).
 *
 * Estados:
 * - opening: camada fixa em primeiro plano, vídeo tocando mudo.
 * - revealed: camada encerrada; o vídeo fica no hero, antes do título, em
 *   pausa, com o botão "assistir novamente".
 *
 * Autoplay só é permitido mudo; o som é opcional e ativado por gesto do
 * usuário. Com `prefers-reduced-motion`, a abertura não toca sozinha: a página
 * entra liberada e o vídeo fica em pausa no hero.
 */

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

const LEAVE_MS = 450;
const POSTER = "/videos/hero-poster.jpg";
const VIDEO_HD = "/videos/hero-1080p.mp4";
const VIDEO_SD = "/videos/hero-720p.mp4";
const MOBILE_QUERY = "(max-width: 650px)";

type Phase = "opening" | "leaving" | "revealed";
type ReleaseReason = "end" | "skip" | "focus" | "anchor";

const SCROLL_KEYS = new Set([
  "ArrowDown",
  "ArrowUp",
  "PageDown",
  "PageUp",
  "Home",
  "End",
  " ",
  "Spacebar",
]);

function formatClock(seconds: number): string {
  const total = Math.max(0, Math.ceil(seconds));
  const minutes = Math.floor(total / 60);
  const rest = total % 60;
  return `${String(minutes).padStart(2, "0")}:${String(rest).padStart(2, "0")}`;
}

export default function OpeningVideo() {
  const [phase, setPhase] = useState<Phase>("opening");
  const [muted, setMuted] = useState(true);
  const [duration, setDuration] = useState(0);
  // Escolhido no cliente: o celular baixa a versão 720p.
  const [src, setSrc] = useState<string | null>(null);
  // A camada de abertura sai do `.hero` (que tem `isolation: isolate`) e é
  // renderizada no <body>, para escurecer também o cabeçalho fixo.
  const [mounted, setMounted] = useState(false);

  const openingVideoRef = useRef<HTMLVideoElement | null>(null);
  const heroVideoRef = useRef<HTMLVideoElement | null>(null);
  const skipBtnRef = useRef<HTMLButtonElement | null>(null);
  const replayRef = useRef<HTMLButtonElement | null>(null);
  const statusRef = useRef<HTMLParagraphElement | null>(null);
  const fillRef = useRef<HTMLSpanElement | null>(null);
  const clockRef = useRef<HTMLSpanElement | null>(null);
  const replayActionRef = useRef<(() => void) | null>(null);
  const skipActionRef = useRef<(() => void) | null>(null);
  const releaseRef = useRef<(reason: ReleaseReason) => void>(() => {});
  const mutedRef = useRef(true);

  useEffect(() => {
    mutedRef.current = muted;
  }, [muted]);

  useEffect(() => {
    setSrc(window.matchMedia(MOBILE_QUERY).matches ? VIDEO_SD : VIDEO_HD);
  }, []);

  useEffect(() => {
    setMounted(true);
  }, []);
  // Ciclo de vida da abertura: bloqueio de rolagem, liberação e foco.
  useEffect(() => {
    const root = document.documentElement;
    const hero = document.querySelector(".hero");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    let released = false;
    let disposed = false;
    let leaveId = 0;
    let focusId = 0;

    const isInteractive = (el: EventTarget | null): boolean =>
      el instanceof Element &&
      el.closest(
        "button, a, input, select, textarea, [contenteditable], [tabindex]",
      ) !== null;

    const blockWheel = (event: WheelEvent) => {
      if (!event.ctrlKey) event.preventDefault();
    };
    // Bloqueia só arraste com um dedo; pinça para zoom continua livre.
    const blockTouch = (event: TouchEvent) => {
      if (event.touches.length === 1) event.preventDefault();
    };
    const blockKeys = (event: KeyboardEvent) => {
      if (!SCROLL_KEYS.has(event.key) || event.altKey || event.ctrlKey || event.metaKey) return;
      if ((event.key === " " || event.key === "Spacebar") && isInteractive(event.target)) return;
      event.preventDefault();
    };

    // Foco que sai do hero (teclado/leitor de tela) libera a página em vez de
    // deixar o foco preso atrás da camada de abertura.
    const releaseOnFocusAway = (event: FocusEvent) => {
      const el = event.target;
      if (
        !(el instanceof Element) ||
        (hero && hero.contains(el)) ||
        el.closest(".site-header, .skip-link, .intro-overlay")
      ) {
        return;
      }
      release("focus");
    };

    // Ativar âncora interna para fora do hero é navegação explícita: libera.
    const releaseOnAnchor = (event: MouseEvent) => {
      const link =
        event.target instanceof Element &&
        event.target.closest('a[href^="#"]');
      if (!link || !(link instanceof HTMLAnchorElement)) return;
      const target = document.getElementById(
        decodeURIComponent(link.hash.slice(1)),
      );
      if (target && (!hero || !hero.contains(target))) release("anchor");
    };

    const lock = () => {
      root.classList.add("is-scroll-locked");
      window.addEventListener("wheel", blockWheel, { passive: false });
      window.addEventListener("touchmove", blockTouch, { passive: false });
      window.addEventListener("keydown", blockKeys);
      document.addEventListener("focusin", releaseOnFocusAway);
      document.addEventListener("click", releaseOnAnchor, true);
    };

    const unlock = () => {
      root.classList.remove("is-scroll-locked");
      window.removeEventListener("wheel", blockWheel);
      window.removeEventListener("touchmove", blockTouch);
      window.removeEventListener("keydown", blockKeys);
      document.removeEventListener("focusin", releaseOnFocusAway);
      document.removeEventListener("click", releaseOnAnchor, true);
    };

    function release(reason: ReleaseReason) {
      if (released || disposed) return;
      released = true;
      openingVideoRef.current?.pause();
      unlock();
      setPhase("leaving");
      if (statusRef.current) {
        statusRef.current.textContent =
          "Navegação liberada. Role para continuar a história.";
      }
      leaveId = window.setTimeout(() => {
        if (disposed) return;
        setPhase("revealed");
        if (reason === "skip" || reason === "end") {
          // O botão "assistir novamente" só existe depois da renderização.
          focusId = window.setTimeout(() => {
            if (!disposed) {
              replayRef.current?.focus({ preventScroll: true });
            }
          }, 60);
        }
      }, LEAVE_MS);
    }

    releaseRef.current = release;

    const startOpening = () => {
      released = false;
      window.clearTimeout(leaveId);
      window.clearTimeout(focusId);
      if ("scrollRestoration" in history) history.scrollRestoration = "manual";
      window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
      lock();
      setPhase("opening");
      if (statusRef.current) {
        statusRef.current.textContent =
          "Vídeo de apresentação em reprodução. A rolagem é liberada ao final ou pelo botão ir para a pagina.";
      }
      // O botão de pular é o controle principal da camada: recebe o foco.
      // O atraso espera o React montar a camada (no replay ela ainda não existe).
      focusId = window.setTimeout(() => {
        if (!disposed && !released) {
          skipBtnRef.current?.focus({ preventScroll: true });
        }
      }, 60);
    };

    replayActionRef.current = startOpening;
    skipActionRef.current = () => release("skip");

    // Abrir/recarregar com âncora na URL não bloqueia: página liberada e vídeo
    // pausado. Quem prefere menos movimento também entra direto na página.
    if (window.location.hash.length > 1 || reducedMotion.matches) {
      released = true;
      setPhase("revealed");
      if (statusRef.current) {
        statusRef.current.textContent =
          "Vídeo pausado. Use assistir novamente para rever a abertura.";
      }
    } else {
      startOpening();
    }

    return () => {
      disposed = true;
      released = true;
      window.clearTimeout(leaveId);
      window.clearTimeout(focusId);
      unlock();
    };
    // Executa uma vez por carga da página; replay passa por startOpening via ref.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Reprodução: recomeça do zero sempre que a camada de abertura entra.
  useEffect(() => {
    if (phase !== "opening") return;
    const video = openingVideoRef.current;
    if (!video || !src) return;
    video.currentTime = 0;
    video.muted = mutedRef.current;
    // Autoplay mudo pode ser bloqueado pelo navegador: nesse caso a página
    // não fica presa — libera como se o visitante tivesse pulado.
    void video.play().catch(() => releaseRef.current("skip"));
    // `mounted` entra nas dependências porque a camada é remontada quando
    // passa a ser renderizada no <body>.
  }, [phase, src, mounted]);

  // Barra de progresso e contador seguem o tempo real do vídeo.
  useEffect(() => {
    if (phase !== "opening") return;
    let rafId = 0;
    const tick = () => {
      const video = openingVideoRef.current;
      if (video && video.duration > 0) {
        const ratio = Math.min(1, video.currentTime / video.duration);
        if (fillRef.current) {
          fillRef.current.style.transform = `scaleX(${ratio})`;
        }
        if (clockRef.current) {
          clockRef.current.textContent = formatClock(video.duration - video.currentTime);
        }
      }
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [phase]);

  useEffect(() => {
    if (openingVideoRef.current) openingVideoRef.current.muted = muted;
    if (heroVideoRef.current) heroVideoRef.current.muted = muted;
  }, [muted, phase, src]);

  const opening = phase === "opening" || phase === "leaving";

  const overlay = opening ? (
    <div className={`intro-overlay${phase === "leaving" ? " is-leaving" : ""}`}>
      <div
        className="hero-screen intro-foreground"
        role="group"
        aria-label="Abertura: vídeo de apresentação"
      >
        <video
          ref={openingVideoRef}
          className="hero-video"
          src={src ?? undefined}
          poster={POSTER}
          preload="auto"
          playsInline
          muted={muted}
          onLoadedMetadata={(event) => {
            if (event.currentTarget.duration) setDuration(event.currentTarget.duration);
          }}
          onEnded={() => releaseRef.current("end")}
        />
        <div className="screen-vignette" aria-hidden="true"></div>
        <div className="screen-caption">
          <span className="caption-line"></span>
          <span>Uma história sobre estar por perto</span>
        </div>
        <div className="sim-timer">
          <span className="sim-state">Reprodução</span>
          <span className="sim-count" ref={clockRef}>
            {duration > 0 ? formatClock(duration) : "--:--"}
          </span>
        </div>
        <div className="sim-progress">
          <span ref={fillRef}></span>
        </div>
        <div className="sim-controls">
          <button
            className="sim-skip sim-sound"
            type="button"
            aria-pressed={!muted}
            onClick={() => setMuted((value) => !value)}
          >
            {muted ? "ativar som" : "desativar som"}
          </button>
          <button
            className="sim-skip"
            type="button"
            ref={skipBtnRef}
            onClick={() => skipActionRef.current?.()}
          >
            ir para a pagina
          </button>
        </div>
      </div>
    </div>
  ) : null;

  return (
    <>
      <div
        className="hero-screen"
        role="group"
        aria-label="Vídeo de apresentação"
        aria-hidden={opening}
      >
        <video
          ref={heroVideoRef}
          className="hero-video"
          src={src ?? undefined}
          poster={POSTER}
          preload="metadata"
          playsInline
          muted={muted}
          aria-hidden="true"
          tabIndex={-1}
          onLoadedMetadata={(event) => {
            if (event.currentTarget.duration) setDuration(event.currentTarget.duration);
          }}
        />
        <div className="screen-vignette" aria-hidden="true"></div>
        <div className="screen-caption">
          <span className="caption-line"></span>
          <span>Uma história sobre estar por perto</span>
        </div>
        {phase === "revealed" && (
          <>
            <div className="sim-timer is-sim-paused">
              <span className="sim-state">Vídeo pausado</span>
              <span className="sim-count">{duration > 0 ? formatClock(duration) : "--:--"}</span>
            </div>
            <div className="sim-progress">
              <span style={{ transform: "scaleX(0)" }}></span>
            </div>
            <button
              className="sim-replay"
              type="button"
              ref={replayRef}
              onClick={() => replayActionRef.current?.()}
            >
              assistir novamente
            </button>
          </>
        )}
      </div>

      <p
        ref={statusRef}
        className="visually-hidden"
        data-sim-status
        aria-live="polite"
      ></p>

      {overlay && (mounted ? createPortal(overlay, document.body) : overlay)}
    </>
  );
}
