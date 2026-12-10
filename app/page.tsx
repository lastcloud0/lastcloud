"use client";

import dynamic from "next/dynamic";
import { useEffect } from "react";

const GradientOrb = dynamic(() => import("@/components/GradientOrb"), { ssr: false });

const WORK = [
  { img: "/work/1.jpg", name: "Pledis Keyring", cat: "BX" },
  { img: "/work/2.jpg", name: "QLO App", cat: "UX" },
  { img: "/work/3.jpg", name: "Lazy Night", cat: "UI" },
  { img: "/reveshot/assets/cover.jpg", name: "ReveShot", cat: "Detail Page", href: "/reveshot.html" },
  { img: "/cypress/hero.jpg", name: "CypressADS", cat: "UX/UI", href: "/cypress.html" },
  { img: "/asfa/logo-white.jpg", name: "ASFA Golf Federation", cat: "BX", href: "/asfa.html" },
];

export default function Home() {
  useEffect(() => {
    const els = document.querySelectorAll(".reveal");
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.12 },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <>
      <header className="topbar">
        <a className="brand" href="#top">
          <img className="brand__mark" src="/logo.svg" alt="" aria-hidden="true" />
          <b>lastcloud</b>
        </a>
        <nav>
          <a href="#omni">OMNI</a>
          <a href="#work">Work</a>
          <a href="#contact">Contact</a>
        </nav>
      </header>

      <main className="wrap">
        {/* HERO */}
        <section className="hero">
          <div className="reveal">
            <p className="hero__kicker">AI · Design · Creative Technology</p>
            <h1 className="hero__title">
              Beyond<br />the <span className="thin">Clouds</span>
            </h1>
          </div>
          <div className="hero__foot reveal">
            <p className="hero__lede">
              lastcloud는 전호영의 창작 베이스캠프입니다. AI 프로덕트, 디자인, 콘텐츠를 경계 없이 만듭니다.
            </p>
            <span className="hero__scroll">Scroll</span>
          </div>
        </section>

        {/* 01 — ABOUT */}
        <section className="section">
          <div className="section__head reveal">
            <span className="section__num">01 — Index</span>
          </div>
          <div className="cols reveal">
            <span className="label">About</span>
            <div>
              <p className="lede">
                흩어진 아이디어를, <span className="muted">하나의 형태로.</span>
              </p>
              <p className="body">
                AI 프로덕트, 디자인, 영상 — 서로 다른 작업들을 한 곳에 모아 경험으로 연결합니다.
                만들고, 잇고, 보여주는 모든 과정을 직접 설계합니다.
              </p>
            </div>
          </div>
        </section>

        {/* 02 — OMNI */}
        <section className="section" id="omni">
          <div className="section__head reveal">
            <span className="section__num">02 — OMNI</span>
            <h2 className="section__title">Your Universal<br />AI Assistant</h2>
          </div>
          <div className="omni reveal">
            <div className="omni__orb">
              <GradientOrb config={{ background: "#0b0b0c", rotationSpeed: 0.3 }} />
            </div>
            <div>
              <p className="body" style={{ maxWidth: "46ch", fontSize: "1.15rem" }}>
                OMNI는 더 직관적인 AI 경험을 위해 설계된 멀티모달 AI 비서입니다.
                Vision과 Chat, 여러 AI 기능을 하나의 입구로 모았습니다.
              </p>
              <a className="linkbtn" href="https://omni-teal.vercel.app/" target="_blank" rel="noreferrer">
                Open OMNI <span className="arr">→</span>
              </a>
            </div>
          </div>
        </section>

        {/* 03 — WORK */}
        <section className="section" id="work">
          <div className="section__head reveal">
            <span className="section__num">03 — Work</span>
            <h2 className="section__title">Selected Work</h2>
          </div>
          <div className="work-grid reveal">
            {WORK.map((w) => {
              const inner = (
                <>
                  {w.img && <img src={w.img} alt={w.name} loading="lazy" />}
                  <div className="work-item__meta">
                    <span>{w.name}</span>
                    <span className="cat">{w.cat}</span>
                  </div>
                </>
              );
              return "href" in w && w.href ? (
                <a className="work-item" key={w.name} href={w.href}>
                  {inner}
                </a>
              ) : (
                <div className="work-item" key={w.name}>
                  {inner}
                </div>
              );
            })}
          </div>
        </section>

        {/* 04 — CHANNELS */}
        <section className="section">
          <div className="section__head reveal">
            <span className="section__num">04 — Channels</span>
          </div>
          <div className="reveal">
            <div className="stat">
              3,388,875<small>Total Views</small>
            </div>
            <div className="channels">
              <a className="channel" href="https://www.youtube.com/@lastcloud" target="_blank" rel="noreferrer">
                YouTube <span className="arr">→</span>
              </a>
              <a className="channel" href="https://www.instagram.com/lastcloud_official/" target="_blank" rel="noreferrer">
                Instagram <span className="arr">→</span>
              </a>
            </div>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="footer wrap" id="contact">
        <div className="reveal">
          <h2 className="footer__big">Let&apos;s build<br />what&apos;s next.</h2>
          <div className="footer__row">
            <div className="footer__links">
              <a href="mailto:jhy0219@gmail.com">Email</a>
              <a href="https://www.instagram.com/lastcloud_official/" target="_blank" rel="noreferrer">Instagram</a>
            </div>
            <p className="footer__copy">© 2026 lastcloud</p>
          </div>
        </div>
      </footer>
    </>
  );
}
