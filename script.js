/* ==========================================================================
   Vadla Bharath Chary — Cinematic Portfolio Interactive & GSAP Engine
   ========================================================================== */

(() => {
    'use strict';

    const STORAGE_KEY_INQUIRIES = 'bharath_portal_submissions';
    const PREFERS_REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const HAS_GSAP = typeof window.gsap !== 'undefined';
    const HAS_SCROLL_TRIGGER = HAS_GSAP && typeof window.ScrollTrigger !== 'undefined';

    if (HAS_GSAP && HAS_SCROLL_TRIGGER) {
        window.gsap.registerPlugin(window.ScrollTrigger);
    }

    let toastTimer = null;

    /**
     * Show a brief floating notification pill at the bottom of the screen.
     */
    function showToast(message) {
        const toast = document.getElementById('cinematicToast');
        if (!toast) return;

        toast.textContent = message;
        toast.classList.add('is-visible');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => {
            toast.classList.remove('is-visible');
        }, 3200);
    }

    /**
     * Trigger a subtle CSS glitch slice pulse on a target element.
     */
    function triggerGlitch(el, duration = 420) {
        if (!el || PREFERS_REDUCED_MOTION) return;
        el.classList.remove('is-glitching');
        void el.offsetWidth;
        el.classList.add('is-glitching');
        setTimeout(() => el.classList.remove('is-glitching'), duration);
    }

    /**
     * Split element text content into individual character spans for staggered reveals.
     */
    function splitTextIntoChars(element, charClass, spaceClass) {
        if (!element) return [];
        const raw = element.textContent.trim();
        element.textContent = '';

        const spans = [];
        for (const ch of raw) {
            const span = document.createElement('span');
            if (ch === ' ') {
                span.className = `${charClass} ${spaceClass}`;
                span.innerHTML = '&nbsp;';
            } else {
                span.className = charClass;
                span.textContent = ch;
            }
            span.setAttribute('aria-hidden', 'true');
            element.appendChild(span);
            spans.push(span);
        }
        return spans;
    }

    /**
     * Split paragraph text into word spans for scroll-linked illumination.
     */
    function splitTextIntoWords(element) {
        if (!element) return [];
        const words = element.textContent.trim().split(/\s+/);
        element.textContent = '';

        return words.map((word, idx) => {
            const span = document.createElement('span');
            span.className = 'reveal-word';
            span.textContent = word;
            element.appendChild(span);
            if (idx < words.length - 1) {
                element.appendChild(document.createTextNode(' '));
            }
            return span;
        });
    }

    /* ======================================================================
       1. Cinematic Opening Title Sequence
       ====================================================================== */
    function initCinematicIntro(onComplete) {
        const overlay = document.getElementById('introOverlay');
        const skipBtn = document.getElementById('skipIntroBtn');
        const nameEl = document.getElementById('introName');
        const roleEl = document.getElementById('introRole');
        const logoWrap = document.getElementById('introLogoWrap');
        const megaFlashEl = document.getElementById('introMegaFlash');

        if (!overlay) {
            document.body.classList.remove('is-intro-locked');
            if (onComplete) onComplete();
            return;
        }

        let finished = false;
        let introTimeline = null;

        const completeIntro = (immediate = false) => {
            if (finished) return;
            finished = true;

            if (introTimeline) {
                introTimeline.kill();
            }

            if (immediate || !HAS_GSAP) {
                overlay.classList.add('is-hidden');
                document.body.classList.remove('is-intro-locked');
                if (onComplete) onComplete();
                return;
            }

            window.gsap.to(overlay, {
                yPercent: -100,
                duration: 0.78,
                ease: 'power4.inOut',
                onComplete: () => {
                    overlay.classList.add('is-hidden');
                    document.body.classList.remove('is-intro-locked');
                    if (onComplete) onComplete();
                }
            });
        };

        if (skipBtn) {
            skipBtn.addEventListener('click', () => completeIntro(false));
        }

        const chars = splitTextIntoChars(nameEl, 'intro-char', 'intro-char-space');

        if (PREFERS_REDUCED_MOTION) {
            completeIntro(true);
            return;
        }

        if (!HAS_GSAP) {
            overlay.classList.add('is-fallback-active');
            setTimeout(() => completeIntro(true), 2200);
            return;
        }

        introTimeline = window.gsap.timeline({
            onComplete: () => completeIntro(false)
        });

        introTimeline
            .to(logoWrap, { opacity: 1, y: 0, scale: 1, duration: 0.48, ease: 'power3.out' })
            .to(chars, {
                opacity: 1,
                y: '0%',
                duration: 0.42,
                stagger: 0.03,
                ease: 'power3.out'
            }, '-=0.14')
            .to(roleEl, {
                opacity: 1,
                y: 0,
                duration: 0.38,
                ease: 'power2.out',
                onStart: () => triggerGlitch(roleEl.querySelector('.glitch-text'), 450)
            }, '-=0.06')
            .to(megaFlashEl, {
                opacity: 1,
                scale: 1,
                duration: 0.48,
                ease: 'power3.out'
            }, '-=0.1')
            .to({}, { duration: 0.6 });
    }

    /* ======================================================================
       2. Hero Entrance & Dynamic Interactions
       ====================================================================== */
    function animateHeroEntrance() {
        const heroMega = document.getElementById('heroMarqueeParallax');
        const heroCard = document.getElementById('heroFocalCard');
        const heroMeta = document.querySelectorAll('[data-hero-reveal]');

        if (!HAS_GSAP || PREFERS_REDUCED_MOTION) return;

        const tl = window.gsap.timeline();
        if (heroMega) {
            tl.fromTo(
                heroMega,
                { opacity: 0, y: 20 },
                { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out' }
            );
        }

        if (heroCard) {
            tl.fromTo(
                heroCard,
                { opacity: 0, y: 36, scale: 0.94 },
                { opacity: 1, y: 0, scale: 1, duration: 0.85, ease: 'power3.out' },
                '-=0.65'
            );
        }

        if (heroMeta.length) {
            tl.fromTo(
                heroMeta,
                { opacity: 0, y: 18 },
                { opacity: 1, y: 0, duration: 0.6, stagger: 0.1, ease: 'power2.out' },
                '-=0.55'
            );
        }

        if (HAS_SCROLL_TRIGGER) {
            window.ScrollTrigger.refresh();
        }
    }

    function initHeroDynamics() {
        const cyclerEl = document.getElementById('heroRoleCycler');
        const roles = [
            'FULL STACK AI ENGINEER',
            'CREATIVE SOFTWARE DEVELOPER',
            'PYTHON & WEB ARCHITECT'
        ];
        let roleIndex = 0;

        // GSAP smooth horizontal marquee override when GSAP is available
        const marqueeTrack = document.querySelector('.hero-marquee-track');
        if (marqueeTrack && HAS_GSAP && !PREFERS_REDUCED_MOTION) {
            marqueeTrack.style.animation = 'none';
            window.gsap.to(marqueeTrack, {
                xPercent: -50,
                repeat: -1,
                duration: 18,
                ease: 'none'
            });
        }

        if (cyclerEl) {
            setInterval(() => {
                roleIndex = (roleIndex + 1) % roles.length;
                const nextRole = roles[roleIndex];
                cyclerEl.textContent = nextRole;
                cyclerEl.setAttribute('data-text', nextRole);
                triggerGlitch(cyclerEl, 400);
            }, 3400);
        }

        // Subtle magnetic tilt on desktop for the central portrait card
        const card = document.getElementById('heroFocalCard');
        const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
        if (card && canHover && HAS_GSAP && !PREFERS_REDUCED_MOTION) {
            const rotX = window.gsap.quickTo(card, 'rotationX', { duration: 0.45, ease: 'power2.out' });
            const rotY = window.gsap.quickTo(card, 'rotationY', { duration: 0.45, ease: 'power2.out' });

            card.addEventListener('mousemove', (e) => {
                const rect = card.getBoundingClientRect();
                const normX = (e.clientX - rect.left) / rect.width - 0.5;
                const normY = (e.clientY - rect.top) / rect.height - 0.5;
                rotX(-normY * 9);
                rotY(normX * 11);
            });

            card.addEventListener('mouseleave', () => {
                rotX(0);
                rotY(0);
            });
        }
    }

    /* ======================================================================
       3. Subtle 3D Floating Geometric Ambient Canvas (Inspired by Reference Video)
       ====================================================================== */
    function initHero3DBackground() {
        const canvas = document.getElementById('hero3dCanvas');
        if (!canvas || PREFERS_REDUCED_MOTION) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        let width = 0;
        let height = 0;
        let dpr = 1;
        let rafId = null;
        let isHeroVisible = true;
        const mouse = { tx: 0, ty: 0, cx: 0, cy: 0 };

        const PALETTES = [
            { highlight: '#f5f5f7', base: '#6e7582', dark: '#1a1d24', stroke: 'rgba(255,255,255,0.22)' },
            { highlight: '#ff4852', base: '#9e0b13', dark: '#290609', stroke: 'rgba(229,9,20,0.42)' },
            { highlight: '#c9cfd9', base: '#444954', dark: '#111318', stroke: 'rgba(184,190,201,0.24)' }
        ];

        function rotate3D(pt, rx, ry, rz) {
            let [x, y, z] = pt;
            const cy = Math.cos(rx), sy = Math.sin(rx);
            const y1 = y * cy - z * sy;
            const z1 = y * sy + z * cy;
            y = y1; z = z1;

            const cx = Math.cos(ry), sx = Math.sin(ry);
            const x2 = x * cx + z * sx;
            const z2 = -x * sx + z * cx;
            x = x2; z = z2;

            const cz = Math.cos(rz), sz = Math.sin(rz);
            return [x * cz - y * sz, x * sz + y * cz, z];
        }

        class GeoForm {
            constructor(type, xRatio, yRatio, size, palette) {
                this.type = type;
                this.xRatio = xRatio;
                this.yRatio = yRatio;
                this.size = size;
                this.palette = palette;
                this.rx = Math.random() * Math.PI;
                this.ry = Math.random() * Math.PI;
                this.rz = Math.random() * Math.PI;
                this.vx = (Math.random() - 0.5) * 0.006;
                this.vy = (Math.random() - 0.5) * 0.008;
                this.phase = Math.random() * Math.PI * 2;
                this.depth = 0.6 + Math.random() * 0.7;
            }

            update(t) {
                this.rx += this.vx;
                this.ry += this.vy;
                const floatY = Math.sin(t * 0.001 + this.phase) * 14;
                const x = this.xRatio * width + mouse.cx * 28 * this.depth;
                const y = this.yRatio * height + floatY + mouse.cy * 22 * this.depth;

                ctx.save();
                ctx.translate(x, y);
                ctx.globalAlpha = 0.55;

                if (this.type === 'sphere') this.drawSphere();
                else if (this.type === 'pyramid') this.drawPyramid();
                else this.drawRing();

                ctx.restore();
            }

            drawSphere() {
                const s = this.size;
                const g = ctx.createRadialGradient(-s * 0.3, -s * 0.3, s * 0.08, 0, 0, s);
                g.addColorStop(0, this.palette.highlight);
                g.addColorStop(0.45, this.palette.base);
                g.addColorStop(1, this.palette.dark);

                ctx.beginPath();
                ctx.arc(0, 0, s, 0, Math.PI * 2);
                ctx.fillStyle = g;
                ctx.fill();
                ctx.strokeStyle = this.palette.stroke;
                ctx.lineWidth = 1;
                ctx.stroke();
            }

            drawPyramid() {
                const s = this.size;
                const b = s * 0.78;
                const h = s * 0.62;
                const verts = [[-b, h, -b], [b, h, -b], [b, h, b], [-b, h, b], [0, -s * 0.9, 0]];
                const faces = [[4, 0, 1], [4, 1, 2], [4, 2, 3], [4, 3, 0]];
                const rot = verts.map((v) => rotate3D(v, this.rx, this.ry, this.rz));

                faces
                    .map((f) => {
                        const pts = f.map((i) => rot[i]);
                        const avgZ = (pts[0][2] + pts[1][2] + pts[2][2]) / 3;
                        return { pts, avgZ };
                    })
                    .sort((a, b) => a.avgZ - b.avgZ)
                    .forEach((f, idx) => {
                        ctx.beginPath();
                        ctx.moveTo(f.pts[0][0], f.pts[0][1]);
                        ctx.lineTo(f.pts[1][0], f.pts[1][1]);
                        ctx.lineTo(f.pts[2][0], f.pts[2][1]);
                        ctx.closePath();
                        ctx.fillStyle = idx % 2 === 0 ? this.palette.base : this.palette.dark;
                        ctx.fill();
                        ctx.strokeStyle = this.palette.stroke;
                        ctx.lineWidth = 1;
                        ctx.stroke();
                    });
            }

            drawRing() {
                const s = this.size * 1.1;
                ctx.rotate(this.rz);
                ctx.beginPath();
                ctx.ellipse(0, 0, s, Math.max(8, Math.abs(Math.sin(this.rx)) * s * 0.8), 0, 0, Math.PI * 2);
                ctx.strokeStyle = this.palette.highlight;
                ctx.lineWidth = 2.5;
                ctx.stroke();
            }
        }

        let forms = [];
        function setup() {
            width = canvas.clientWidth || window.innerWidth;
            height = canvas.clientHeight || window.innerHeight;
            dpr = Math.min(window.devicePixelRatio || 1, 2);
            canvas.width = width * dpr;
            canvas.height = height * dpr;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

            const isSmall = width < 768;
            const scale = isSmall ? 0.72 : 1;
            forms = [
                new GeoForm('sphere', 0.14, 0.28, 34 * scale, PALETTES[0]),
                new GeoForm('pyramid', 0.86, 0.25, 38 * scale, PALETTES[1]),
                new GeoForm('ring', 0.18, 0.74, 32 * scale, PALETTES[2]),
                new GeoForm('sphere', 0.84, 0.72, 26 * scale, PALETTES[1])
            ];
        }

        function tick(t) {
            if (isHeroVisible) {
                mouse.cx += (mouse.tx - mouse.cx) * 0.06;
                mouse.cy += (mouse.ty - mouse.cy) * 0.06;
                ctx.clearRect(0, 0, width, height);
                forms.forEach((f) => f.update(t));
            }
            rafId = requestAnimationFrame(tick);
        }

        const heroEl = document.getElementById('hero');
        if (heroEl && 'IntersectionObserver' in window) {
            const obs = new IntersectionObserver(
                (entries) => {
                    isHeroVisible = entries[0].isIntersecting;
                },
                { threshold: 0.05 }
            );
            obs.observe(heroEl);
        }

        window.addEventListener('mousemove', (e) => {
            mouse.tx = (e.clientX / window.innerWidth) * 2 - 1;
            mouse.ty = (e.clientY / window.innerHeight) * 2 - 1;
        });

        window.addEventListener('resize', setup);
        setup();
        rafId = requestAnimationFrame(tick);

        window.addEventListener('beforeunload', () => cancelAnimationFrame(rafId));
    }

    /* ======================================================================
       4. Custom Desktop Cursor
       ====================================================================== */
    function initCustomCursor() {
        const dot = document.getElementById('cursorDot');
        const ring = document.getElementById('cursorRing');
        const label = document.getElementById('cursorLabel');
        const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

        if (!dot || !ring || !canHover || PREFERS_REDUCED_MOTION) return;

        document.body.classList.add('has-custom-cursor');

        let mouseX = window.innerWidth / 2;
        let mouseY = window.innerHeight / 2;
        let ringX = mouseX;
        let ringY = mouseY;

        window.addEventListener('mousemove', (e) => {
            if (!document.body.classList.contains('cursor-moved')) {
                document.body.classList.add('cursor-moved');
            }
            mouseX = e.clientX;
            mouseY = e.clientY;
            dot.style.left = `${mouseX}px`;
            dot.style.top = `${mouseY}px`;
        });

        function renderRing() {
            ringX += (mouseX - ringX) * 0.3;
            ringY += (mouseY - ringY) * 0.3;
            ring.style.left = `${ringX}px`;
            ring.style.top = `${ringY}px`;
            requestAnimationFrame(renderRing);
        }
        requestAnimationFrame(renderRing);

        window.addEventListener('mousedown', () => document.body.classList.add('cursor-pressed'));
        window.addEventListener('mouseup', () => document.body.classList.remove('cursor-pressed'));

        document.querySelectorAll('[data-cursor]').forEach((target) => {
            target.addEventListener('mouseenter', () => {
                if (label) label.textContent = target.getAttribute('data-cursor') || '';
                document.body.classList.add('cursor-active');
            });
            target.addEventListener('mouseleave', () => {
                document.body.classList.remove('cursor-active');
            });
        });

        document.querySelectorAll('a, button').forEach((target) => {
            if (target.hasAttribute('data-cursor')) return;
            target.addEventListener('mouseenter', () => document.body.classList.add('cursor-link'));
            target.addEventListener('mouseleave', () => document.body.classList.remove('cursor-link'));
        });
    }

    /* ======================================================================
       5. Fixed Navigation, Transition Curtain & Scroll Spy
       ====================================================================== */
    function initNavigation() {
        const header = document.getElementById('siteHeader');
        const progressBar = document.getElementById('scrollProgress');
        const navToggle = document.getElementById('navToggle');
        const mobileDrawer = document.getElementById('mobileDrawer');
        const navLinks = document.querySelectorAll('.nav-link[data-section]');

        const setDrawerState = (open) => {
            if (!navToggle || !mobileDrawer) return;
            navToggle.classList.toggle('is-open', open);
            mobileDrawer.classList.toggle('is-open', open);
            navToggle.setAttribute('aria-expanded', String(open));
            mobileDrawer.setAttribute('aria-hidden', String(!open));
        };

        if (navToggle && mobileDrawer) {
            navToggle.addEventListener('click', () => {
                setDrawerState(!mobileDrawer.classList.contains('is-open'));
            });
        }

        const updateScrollUI = () => {
            const scrollTop = window.scrollY;
            if (header) header.classList.toggle('is-scrolled', scrollTop > 40);

            if (progressBar) {
                const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
                const pct = maxScroll > 0 ? Math.min(100, (scrollTop / maxScroll) * 100) : 0;
                progressBar.style.width = `${pct}%`;
            }
        };

        window.addEventListener('scroll', updateScrollUI, { passive: true });
        updateScrollUI();

        // Scroll-spy for nav active state
        const observedSections = document.querySelectorAll('section[id]');
        if ('IntersectionObserver' in window) {
            const spy = new IntersectionObserver(
                (entries) => {
                    entries.forEach((entry) => {
                        if (!entry.isIntersecting) return;
                        const id = entry.target.getAttribute('id');
                        navLinks.forEach((link) => {
                            link.classList.toggle('is-active', link.getAttribute('data-section') === id);
                        });
                    });
                },
                { rootMargin: '-32% 0px -52% 0px', threshold: 0 }
            );
            observedSections.forEach((sec) => spy.observe(sec));
        }

        // Smooth anchor navigation with fixed-header offset
        document.querySelectorAll('[data-transition-link]').forEach((anchor) => {
            anchor.addEventListener('click', (e) => {
                const href = anchor.getAttribute('href');
                if (!href || !href.startsWith('#')) return;
                const targetEl = document.querySelector(href);
                if (!targetEl) return;

                e.preventDefault();
                setDrawerState(false);

                const offsetTop = href === '#hero'
                    ? 0
                    : Math.max(0, targetEl.getBoundingClientRect().top + window.scrollY - 76);

                window.scrollTo({ top: offsetTop, behavior: 'smooth' });

                const sectionId = href.slice(1);
                navLinks.forEach((link) => {
                    link.classList.toggle('is-active', link.getAttribute('data-section') === sectionId);
                });

                if (HAS_SCROLL_TRIGGER) {
                    setTimeout(() => window.ScrollTrigger.refresh(), 550);
                }
            });
        });

        const backToTopBtn = document.getElementById('backToTopBtn');
        if (backToTopBtn) {
            backToTopBtn.addEventListener('click', () => {
                window.scrollTo({ top: 0, behavior: 'smooth' });
            });
        }
    }

    /* ======================================================================
       6. ScrollTrigger Choreography, Masked Reveals & Break Section
       ====================================================================== */
    function initScrollChoreography() {
        const aboutText = document.getElementById('aboutRevealText');
        const aboutWords = splitTextIntoWords(aboutText);

        // Interactive Skill Card Flip (tap/click + keyboard support across all devices)
        document.querySelectorAll('.skill-module-card').forEach((card) => {
            const toggleFlip = () => {
                const next = !card.classList.contains('is-flipped');
                card.classList.toggle('is-flipped', next);
                card.setAttribute('aria-pressed', String(next));
            };
            card.addEventListener('click', toggleFlip);
            card.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    toggleFlip();
                }
            });
        });

        // Break Section State Controller (Phase 1 <-> Phase 2)
        const phase1 = document.getElementById('breakPhase1');
        const phase2 = document.getElementById('breakPhase2');
        const btn1 = document.getElementById('breakBtn1');
        const btn2 = document.getElementById('breakBtn2');
        const fillEl = document.getElementById('breakProgressFill');
        let activeBreakPhase = 1;

        function setBreakPhase(phase) {
            if (!phase1 || !phase2 || activeBreakPhase === phase) return;
            activeBreakPhase = phase;

            if (btn1) btn1.classList.toggle('active', phase === 1);
            if (btn2) btn2.classList.toggle('active', phase === 2);
            if (fillEl) fillEl.style.width = phase === 1 ? '50%' : '100%';

            if (HAS_GSAP && !PREFERS_REDUCED_MOTION) {
                if (phase === 2) {
                    window.gsap.to(phase1, { opacity: 0, y: -24, scale: 0.96, duration: 0.42, ease: 'power2.inOut' });
                    window.gsap.to(phase2, {
                        opacity: 1,
                        y: 0,
                        scale: 1,
                        duration: 0.55,
                        delay: 0.14,
                        ease: 'power3.out',
                        onStart: () => triggerGlitch(phase2.querySelector('.pixel-mega-text'), 420)
                    });
                } else {
                    window.gsap.to(phase2, { opacity: 0, y: 24, scale: 0.96, duration: 0.42, ease: 'power2.inOut' });
                    window.gsap.to(phase1, {
                        opacity: 1,
                        y: 0,
                        scale: 1,
                        duration: 0.55,
                        delay: 0.14,
                        ease: 'power3.out',
                        onStart: () => triggerGlitch(phase1.querySelector('.pixel-mega-text'), 420)
                    });
                }
            } else {
                phase1.style.opacity = phase === 1 ? '1' : '0';
                phase2.style.opacity = phase === 2 ? '1' : '0';
                phase2.style.transform = phase === 2 ? 'translateY(0) scale(1)' : 'translateY(24px) scale(0.96)';
            }
        }

        if (btn1) btn1.addEventListener('click', () => setBreakPhase(1));
        if (btn2) btn2.addEventListener('click', () => setBreakPhase(2));

        // Ambient periodic glitch pulse on pixel typography when visible
        setInterval(() => {
            const target = activeBreakPhase === 1
                ? phase1 && phase1.querySelector('.glitch-pixel')
                : phase2 && phase2.querySelector('.pixel-mega-text');
            if (target) triggerGlitch(target, 320);
        }, 4200);

        if (!HAS_GSAP || !HAS_SCROLL_TRIGGER || PREFERS_REDUCED_MOTION) {
            return;
        }

        // Hero Mega Marquee Horizontal Scroll Acceleration
        const heroMarqueeParallax = document.getElementById('heroMarqueeParallax');
        if (heroMarqueeParallax) {
            window.gsap.to(heroMarqueeParallax, {
                x: -140,
                ease: 'none',
                scrollTrigger: {
                    trigger: '#hero',
                    start: 'top top',
                    end: 'bottom top',
                    scrub: true
                }
            });
        }

        // Masked Heading Reveals
        document.querySelectorAll('.reveal-heading').forEach((heading) => {
            const lines = heading.querySelectorAll('.line-inner');
            if (!lines.length) return;
            window.gsap.fromTo(
                lines,
                { yPercent: 110 },
                {
                    yPercent: 0,
                    duration: 0.85,
                    stagger: 0.12,
                    ease: 'power3.out',
                    scrollTrigger: {
                        trigger: heading,
                        start: 'top 95%',
                        once: true
                    }
                }
            );
        });

        // About Word-by-Word Scroll Illumination
        if (aboutWords.length) {
            window.gsap.fromTo(
                aboutWords,
                { color: '#525763' },
                {
                    color: '#f5f5f7',
                    stagger: 0.04,
                    ease: 'none',
                    scrollTrigger: {
                        trigger: aboutText,
                        start: 'top 84%',
                        end: 'bottom 52%',
                        scrub: 0.4
                    }
                }
            );
        }

        // Image Clip-Path Masking Reveals (Projects & Dossier)
        document.querySelectorAll('[data-reveal-mask]').forEach((wrap) => {
            const img = wrap.querySelector('img');
            window.gsap.fromTo(
                wrap,
                { clipPath: 'inset(16% 0% 16% 0%)', opacity: 0.35 },
                {
                    clipPath: 'inset(0% 0% 0% 0%)',
                    opacity: 1,
                    duration: 0.95,
                    ease: 'power3.out',
                    scrollTrigger: {
                        trigger: wrap,
                        start: 'top 95%',
                        once: true
                    }
                }
            );
            if (img) {
                window.gsap.fromTo(
                    img,
                    { scale: 1.12 },
                    {
                        scale: 1,
                        duration: 1.1,
                        ease: 'power3.out',
                        scrollTrigger: {
                            trigger: wrap,
                            start: 'top 94%',
                            once: true
                        }
                    }
                );
            }
        });

        // Staggered Skills Grid Entrance
        const skillCards = document.querySelectorAll('.skill-module-card');
        if (skillCards.length) {
            window.gsap.fromTo(
                skillCards,
                { opacity: 0, y: 34 },
                {
                    opacity: 1,
                    y: 0,
                    duration: 0.68,
                    stagger: 0.07,
                    ease: 'power3.out',
                    scrollTrigger: {
                        trigger: '.skills-interactive-grid',
                        start: 'top 94%',
                        once: true
                    }
                }
            );
        }

        // Break Section ScrollTrigger Choreography
        const breakSection = document.getElementById('break');
        if (breakSection && phase1 && phase2) {
            window.ScrollTrigger.create({
                trigger: breakSection,
                start: 'top top',
                end: 'bottom bottom',
                onUpdate: (self) => {
                    setBreakPhase(self.progress >= 0.42 ? 2 : 1);
                }
            });
        }
    }

    /* ======================================================================
       7. Contact Modal, Placeholder Links, Clipboard & Local Portal Storage
       ====================================================================== */
    function saveInquiryToLocalPortal(inquiry) {
        try {
            const raw = localStorage.getItem(STORAGE_KEY_INQUIRIES);
            const list = raw ? JSON.parse(raw) : [];
            list.unshift(inquiry);
            localStorage.setItem(STORAGE_KEY_INQUIRIES, JSON.stringify(list));
        } catch (err) {
            console.warn('Unable to store inquiry in localStorage:', err);
        }
    }

    function initContactAndPlaceholders() {
        // Placeholder Project Links
        document.querySelectorAll('.js-placeholder-link').forEach((link) => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const title = link.getAttribute('data-project-title') || 'Project';
                const kind = link.getAttribute('data-link-type') || 'Link';
                showToast(`Placeholder ${kind} for ${title} — replace href in index.html.`);
            });
        });

        // Copy Email Button
        const copyEmailBtn = document.getElementById('copyEmailBtn');
        const emailTextEl = document.getElementById('contactEmailText');
        if (copyEmailBtn && emailTextEl) {
            copyEmailBtn.addEventListener('click', async () => {
                const email = emailTextEl.textContent.trim();
                try {
                    await navigator.clipboard.writeText(email);
                    copyEmailBtn.textContent = 'COPIED';
                    showToast(`Copied ${email} to clipboard.`);
                    setTimeout(() => {
                        copyEmailBtn.textContent = 'COPY';
                    }, 2000);
                } catch {
                    showToast(`Email: ${email}`);
                }
            });
        }

        // Contact Modal
        const modal = document.getElementById('contactModal');
        const openBtn = document.getElementById('openContactModalBtn');
        const closeBtn = document.getElementById('closeContactModal');
        const backdrop = document.getElementById('contactModalBackdrop');
        const form = document.getElementById('contactForm');
        const formStatus = document.getElementById('formStatus');

        const toggleModal = (open) => {
            if (!modal) return;
            modal.classList.toggle('is-open', open);
            modal.setAttribute('aria-hidden', String(!open));
            document.body.classList.toggle('modal-open', open);
            if (open) {
                const firstInput = document.getElementById('userName');
                if (firstInput) setTimeout(() => firstInput.focus(), 120);
            }
        };

        if (openBtn) openBtn.addEventListener('click', () => toggleModal(true));
        if (closeBtn) closeBtn.addEventListener('click', () => toggleModal(false));
        if (backdrop) backdrop.addEventListener('click', () => toggleModal(false));

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && modal && modal.classList.contains('is-open')) {
                toggleModal(false);
            }
        });

        if (form && formStatus) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                const name = document.getElementById('userName').value.trim();
                const email = document.getElementById('userEmail').value.trim();
                const subject = document.getElementById('userSubject').value.trim();
                const message = document.getElementById('userMessage').value.trim();

                if (!name || !email || !message) {
                    formStatus.className = 'c-form-status is-error';
                    formStatus.textContent = 'Please complete Name, Email, and Message.';
                    return;
                }

                const now = new Date();
                saveInquiryToLocalPortal({
                    id: `inq_${Date.now()}`,
                    name,
                    email,
                    subject: subject || 'Portfolio Inquiry',
                    message,
                    createdAt: now.toISOString(),
                    formattedDate: now.toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                    })
                });

                formStatus.className = 'c-form-status is-success';
                formStatus.textContent = `Message saved for Vadla Bharath Chary. Thank you, ${name}.`;
                form.reset();
                showToast('Message recorded locally in the portfolio portal.');
            });
        }
    }

    /* ======================================================================
       Bootstrap Application
       ====================================================================== */
    function boot() {
        initCustomCursor();
        initNavigation();
        initHero3DBackground();
        initHeroDynamics();
        initScrollChoreography();
        initContactAndPlaceholders();
        initCinematicIntro(animateHeroEntrance);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', boot);
    } else {
        boot();
    }
})();
