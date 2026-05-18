/* ============================================================
   VESSEL OF LIGHT — Interactions
   Lenis smooth scroll + GSAP + Swiper
============================================================ */

document.addEventListener("DOMContentLoaded", () => {
    /* ---------- Kill native scroll-behavior (conflicts with Lenis) ---------- */
    document.documentElement.style.scrollBehavior = "auto";
    document.body.style.scrollBehavior = "auto";

    /* ---------- Preloader ---------- */
    const pl = document.querySelector(".preloader");
    if (pl) {
        window.addEventListener("load", () => {
            setTimeout(() => pl.classList.add("gone"), 1700);
        });
        // safety fallback
        setTimeout(() => pl && pl.classList.add("gone"), 2400);
    }

    /* ---------- Footer year ---------- */
    const y = document.getElementById("year");
    if (y) y.textContent = new Date().getFullYear();

    /* ---------- Custom cursor ---------- */
    const dot = document.querySelector(".cursor-dot");
    const ring = document.querySelector(".cursor-ring");
    if (dot && ring && window.matchMedia("(min-width: 993px)").matches) {
        let mx = 0, my = 0, rx = 0, ry = 0;
        document.addEventListener("mousemove", (e) => {
            mx = e.clientX; my = e.clientY;
            dot.style.transform = `translate(${mx}px, ${my}px) translate(-50%, -50%)`;
        });
        const loop = () => {
            rx += (mx - rx) * 0.15;
            ry += (my - ry) * 0.15;
            ring.style.transform = `translate(${rx}px, ${ry}px) translate(-50%, -50%)`;
            requestAnimationFrame(loop);
        };
        loop();
        document.querySelectorAll("a, button, .hov, input, select, textarea").forEach(el => {
            el.addEventListener("mouseenter", () => ring.classList.add("hover"));
            el.addEventListener("mouseleave", () => ring.classList.remove("hover"));
        });
    }

    /* ---------- Mobile menu ---------- */
    const burger = document.querySelector(".burger");
    const mobileMenu = document.querySelector(".mobile-menu");
    if (burger && mobileMenu) {
        burger.addEventListener("click", () => {
            burger.classList.toggle("open");
            mobileMenu.classList.toggle("open");
            document.body.style.overflow = mobileMenu.classList.contains("open") ? "hidden" : "";
        });
        mobileMenu.querySelectorAll("a").forEach(a => {
            a.addEventListener("click", () => {
                burger.classList.remove("open");
                mobileMenu.classList.remove("open");
                document.body.style.overflow = "";
            });
        });
    }

    /* ---------- Lenis + GSAP sync (fixes stutter) ---------- */
    let lenis;
    // Register plugins first so Lenis can hook ScrollTrigger
    if (window.gsap && window.ScrollTrigger) {
        gsap.registerPlugin(ScrollTrigger);
        if (window.SplitText) gsap.registerPlugin(SplitText);
    }
    if (window.Lenis) {
        lenis = new Lenis({
            duration: 1.15,
            easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
            smoothWheel: true,
            wheelMultiplier: 1.0,
            touchMultiplier: 1.5,
            lerp: 0.1,
        });
        if (window.gsap && window.ScrollTrigger) {
            lenis.on("scroll", ScrollTrigger.update);
            gsap.ticker.add((time) => { lenis.raf(time * 1000); });
            gsap.ticker.lagSmoothing(0);
        } else {
            const raf = (time) => { lenis.raf(time); requestAnimationFrame(raf); };
            requestAnimationFrame(raf);
        }
        // Smooth anchor jumps via Lenis
        document.querySelectorAll('a[href^="#"]').forEach((a) => {
            a.addEventListener("click", (e) => {
                const id = a.getAttribute("href");
                if (id && id.length > 1) {
                    const tgt = document.querySelector(id);
                    if (tgt) { e.preventDefault(); lenis.scrollTo(tgt, { offset: -80 }); }
                }
            });
        });
    }

    /* ---------- Nav state ---------- */
    const nav = document.querySelector(".nav");
    const onScroll = () => {
        if (!nav) return;
        if (window.scrollY > 50) nav.classList.add("scrolled");
        else nav.classList.remove("scrolled");
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    /* ---------- GSAP animations (awwwards-style) ---------- */
    if (window.gsap) {
        const EASE = "expo.out";
        const EASE_SLOW = "power4.out";

        // helper: wrap each line of a SplitText with overflow:hidden mask
        const maskLines = (el) => {
            if (!window.SplitText) return null;
            const split = new SplitText(el, { type: "lines, words", linesClass: "split-line" });
            split.lines.forEach((line) => {
                const inner = document.createElement("span");
                inner.className = "split-line-inner";
                inner.style.display = "inline-block";
                inner.style.willChange = "transform";
                while (line.firstChild) inner.appendChild(line.firstChild);
                line.appendChild(inner);
                // line.style.overflow = "hidden";
                // line.style.display = "block";
            });
            return split;
        };

        const runHero = () => {
            const heroH1 = document.querySelector(".hero h1");
            if (!heroH1) return;
            // wrap each .line span content with inner for mask reveal
            heroH1.querySelectorAll(".line").forEach((line) => {
                // line.style.overflow = "hidden";
                // line.style.display = "block";
                if (!line.querySelector(".line-inner")) {
                    const inner = document.createElement("span");
                    inner.className = "line-inner";
                    inner.style.display = "inline-block";
                    inner.style.willChange = "transform";
                    while (line.firstChild) inner.appendChild(line.firstChild);
                    line.appendChild(inner);
                }
            });

            const tl = gsap.timeline({ delay: 1.5 });
            tl.fromTo(".hero-eyebrow",
                { y: 24, opacity: 0 },
                { y: 0, opacity: 1, duration: 1, ease: EASE })
              .fromTo(".hero h1 .line-inner",
                { yPercent: 110 },
                { yPercent: 0, duration: 1.3, stagger: 0.08, ease: EASE_SLOW }, "-=0.6")
              .fromTo(".hero-sub",
                { y: 28, opacity: 0 },
                { y: 0, opacity: 1, duration: 1, ease: EASE }, "-=0.8")
              .fromTo(".hero-meta > div",
                { y: 22, opacity: 0 },
                { y: 0, opacity: 1, duration: 0.8, stagger: 0.1, ease: EASE }, "-=0.6")
              .fromTo(".hero-actions > *",
                { y: 22, opacity: 0 },
                { y: 0, opacity: 1, duration: 0.8, stagger: 0.1, ease: EASE }, "-=0.6")
              .fromTo(".hero-book",
                { x: 100, opacity: 0, scale: 0.95 },
                { x: 0, opacity: 1, scale: 1, duration: 1.6, ease: EASE_SLOW }, "-=1.4")
              .fromTo(".scroll-ind",
                { y: 16, opacity: 0 },
                { y: 0, opacity: 1, duration: 0.6 }, "-=0.4");
        };

        const initRevealAnimations = () => {
            if (!window.ScrollTrigger) return;

            // Section titles — line-mask reveal
            document.querySelectorAll(".sec-title, .subhero h1").forEach((el) => {
                if (window.SplitText) {
                    const split = maskLines(el);
                    if (split && split.lines.length) {
                        gsap.fromTo(el.querySelectorAll(".split-line-inner"),
                            { yPercent: 110 },
                            {
                                yPercent: 0, duration: 1.2, stagger: 0.08, ease: EASE_SLOW,
                                scrollTrigger: { trigger: el, start: "top 88%", once: true }
                            });
                        return;
                    }
                }
                gsap.fromTo(el,
                    { y: 40, opacity: 0 },
                    { y: 0, opacity: 1, duration: 1, ease: EASE,
                      scrollTrigger: { trigger: el, start: "top 88%", once: true } });
            });

            // Eyebrows + leads + paragraphs above-the-fold reveal
            document.querySelectorAll(".eyebrow, .sec-lead, .aboutbook-body p, .author-body p, .upbook-body p, .blog-post p, .blog-post h2, .blog-post blockquote").forEach((el) => {
                gsap.fromTo(el,
                    { y: 30, opacity: 0 },
                    { y: 0, opacity: 1, duration: 1, ease: EASE,
                      scrollTrigger: { trigger: el, start: "top 92%", once: true } });
            });

            // [data-reveal]
            document.querySelectorAll("[data-reveal]").forEach((el) => {
                gsap.fromTo(el,
                    { y: 50, opacity: 0 },
                    { y: 0, opacity: 1, duration: 1.1, ease: EASE,
                      delay: parseFloat(el.dataset.delay || 0),
                      scrollTrigger: { trigger: el, start: "top 90%", once: true } });
            });

            // [data-stagger] — children
            document.querySelectorAll("[data-stagger]").forEach((parent) => {
                gsap.fromTo(parent.children,
                    { y: 50, opacity: 0 },
                    { y: 0, opacity: 1, duration: 1, ease: EASE, stagger: 0.1,
                      scrollTrigger: { trigger: parent, start: "top 88%", once: true } });
            });

            // Image clip-path reveal (awwwards-style)
            document.querySelectorAll(".book-frame, .author-img-wrap, .upbook-visual, .trio-card.feature").forEach((el) => {
                gsap.fromTo(el,
                    { clipPath: "inset(0 0 100% 0)" },
                    { clipPath: "inset(0 0 0% 0)", duration: 1.4, ease: EASE_SLOW,
                      scrollTrigger: { trigger: el, start: "top 85%", once: true } });
            });

            // Parallax
            document.querySelectorAll("[data-parallax]").forEach((el) => {
                gsap.to(el, {
                    yPercent: -10, ease: "none",
                    scrollTrigger: { trigger: el, scrub: 1 }
                });
            });

            ScrollTrigger.refresh();
        };

        if (document.fonts && document.fonts.ready) {
            document.fonts.ready.then(() => { runHero(); initRevealAnimations(); });
        } else {
            runHero(); initRevealAnimations();
        }

        // Book hover tilt
        const bf = document.querySelector(".book-frame img");
        if (bf) {
            const parent = bf.parentElement;
            parent.addEventListener("mousemove", (e) => {
                const r = parent.getBoundingClientRect();
                const x = (e.clientX - r.left) / r.width - 0.5;
                const y = (e.clientY - r.top) / r.height - 0.5;
                bf.style.transform = `translate(${x * 12}px, ${y * 12}px) scale(1.02)`;
            });
            parent.addEventListener("mouseleave", () => bf.style.transform = "");
            bf.style.transition = "transform .35s cubic-bezier(.2,.7,.2,1)";
        }

        // Magnetic buttons (awwwards-style)
        if (window.matchMedia("(min-width: 993px)").matches) {
            document.querySelectorAll(".btn, .nav-cta").forEach((btn) => {
                btn.addEventListener("mousemove", (e) => {
                    const r = btn.getBoundingClientRect();
                    const x = e.clientX - r.left - r.width / 2;
                    const y = e.clientY - r.top - r.height / 2;
                    btn.style.transform = `translate(${x * 0.25}px, ${y * 0.35}px)`;
                });
                btn.addEventListener("mouseleave", () => { btn.style.transform = ""; });
                btn.style.transition = "transform .45s cubic-bezier(.2,.7,.2,1), color .3s ease, background .3s ease, border-color .3s ease";
            });
        }
    }

    /* ---------- Swiper ---------- */
    if (window.Swiper && document.querySelector(".testi-swiper")) {
        new Swiper(".testi-swiper", {
            slidesPerView: 1,
            spaceBetween: 24,
            loop: true,
            speed: 700,
            autoplay: { delay: 5000, disableOnInteraction: false },
            breakpoints: {
                640: { slidesPerView: 2 },
                992: { slidesPerView: 3 }
            },
            navigation: {
                nextEl: ".testi-next",
                prevEl: ".testi-prev"
            }
        });
    }

    /* ---------- Active nav link ---------- */
    const here = (location.pathname.split("/").pop() || "index.html").toLowerCase();
    document.querySelectorAll(".nav-links a, .mobile-menu a").forEach(a => {
        const target = (a.getAttribute("href") || "").toLowerCase();
        if (target === here || (here === "" && target === "index.html")) {
            a.classList.add("active");
        }
    });

    /* ---------- Lightbox (video) ---------- */
    const lbTriggers = document.querySelectorAll("[data-lightbox]");
    const lb = document.querySelector(".lightbox");
    if (lbTriggers.length && lb) {
        const lbBody = lb.querySelector(".lightbox-body");
        const lbClose = lb.querySelector(".lightbox-close");
        const openLb = (src) => {
            lbBody.innerHTML = `<video controls autoplay playsinline preload="auto" style="width:100%;height:auto;max-height:80vh;background:#000;"><source src="${src}" type="video/mp4">Your browser does not support video.</video>`;
            lb.classList.add("open");
            if (lenis) lenis.stop();
            document.body.style.overflow = "hidden";
        };
        const closeLb = () => {
            lb.classList.remove("open");
            lbBody.innerHTML = "";
            if (lenis) lenis.start();
            document.body.style.overflow = "";
        };
        lbTriggers.forEach((t) => t.addEventListener("click", (e) => {
            e.preventDefault();
            openLb(t.getAttribute("data-lightbox"));
        }));
        lbClose.addEventListener("click", closeLb);
        lb.addEventListener("click", (e) => { if (e.target === lb) closeLb(); });
        document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeLb(); });
    }

    /* ---------- Refresh ScrollTrigger after full load (images) ---------- */
    window.addEventListener("load", () => {
        if (window.ScrollTrigger) ScrollTrigger.refresh();
    });
});