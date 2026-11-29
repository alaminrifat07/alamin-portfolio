(() => {
            const skillDialog = document.querySelector('#skillDialog');
            const closeSkillDialog = skillDialog?.querySelector('.skill-dialog__close');
            const skillDetails = {
                marketing: {
                    category: 'MARKETING',
                    points: [
                        'Understand the business goal and the audience before choosing a strategy.',
                        'Plan focused campaigns and clear creative or content for each channel.',
                        'Review performance and use the results to improve the next step.'
                    ]
                },
                web: {
                    category: 'WEB DEVELOPMENT',
                    points: [
                        'Plan and build a clear, responsive experience for desktop and mobile.',
                        'Use maintainable code and suitable tools for the project requirements.',
                        'Check functionality, accessibility and performance before delivery.'
                    ]
                },
                ai: {
                    category: 'AI & EMERGING TECH',
                    points: [
                        'Choose practical tools and workflows for the task at hand.',
                        'Connect the solution to existing processes or web applications where useful.',
                        'Review the output for quality, reliability and responsible use.'
                    ]
                }
            };

            document.querySelectorAll('.read-more').forEach((link) => {
                link.addEventListener('click', (event) => {
                    event.preventDefault();
                    const card = link.closest('.skill-card');
                    if (!card || !skillDialog?.showModal) return;

                    const title = card.querySelector('h3')?.textContent.trim() || 'Skill';
                    const description = Array.from(card.querySelectorAll('p'))
                        .map((paragraph) => paragraph.textContent.trim())
                        .filter(Boolean);
                    const section = card.closest('.tab-content');
                    const type = section?.classList.contains('web-content') ? 'web'
                        : section?.classList.contains('ai-content') ? 'ai' : 'marketing';
                    const details = skillDetails[type];
                    const stack = card.querySelector('.web-description')?.textContent.trim();

                    skillDialog.querySelector('#skillDialogCategory').textContent = details.category;
                    skillDialog.querySelector('#skillDialogTitle').textContent = title;
                    skillDialog.querySelector('#skillDialogDescription').textContent = description.join(' ');

                    const points = [...details.points];
                    if (stack) points.unshift(`Tools and technologies: ${stack}.`);
                    const list = skillDialog.querySelector('#skillDialogPoints');
                    list.replaceChildren(...points.map((point) => {
                        const item = document.createElement('li');
                        item.textContent = point;
                        return item;
                    }));

                    skillDialog.showModal();
                });
            });

            closeSkillDialog?.addEventListener('click', () => skillDialog.close());
            skillDialog?.addEventListener('click', (event) => {
                if (event.target === skillDialog) skillDialog.close();
            });

            // Reviews carousel: move by one full page and keep controls in sync.
            const reviewCarousel = document.querySelector('.review-carousel');
            const reviewTrack = reviewCarousel?.querySelector('.review-track');
            const reviewPages = reviewTrack ? Array.from(reviewTrack.querySelectorAll('.review-page')) : [];
            const reviewDots = Array.from(document.querySelectorAll('.review-dot'));
            const reviewPrev = document.querySelector('#reviewPrev');
            const reviewNext = document.querySelector('#reviewNext');

            if (reviewTrack && reviewPages.length) {
                let reviewPageIndex = 0;

                const showReviewPage = (index) => {
                    reviewPageIndex = (index + reviewPages.length) % reviewPages.length;
                    // Measure the page position: percentage transforms use the
                    // track's width, which can change with grid content sizing.
                    const pageOffset = reviewPages[reviewPageIndex].offsetLeft - reviewPages[0].offsetLeft;
                    reviewTrack.style.transform = `translateX(-${pageOffset}px)`;
                    reviewDots.forEach((dot, dotIndex) => {
                        const active = dotIndex === reviewPageIndex;
                        dot.classList.toggle('active', active);
                        dot.setAttribute('aria-current', active ? 'page' : 'false');
                    });
                };

                reviewPrev?.addEventListener('click', () => showReviewPage(reviewPageIndex - 1));
                reviewNext?.addEventListener('click', () => showReviewPage(reviewPageIndex + 1));
                reviewDots.forEach((dot) => {
                    dot.addEventListener('click', () => {
                        const page = Number(dot.dataset.page);
                        if (Number.isInteger(page)) showReviewPage(page);
                    });
                });
                showReviewPage(0);
            }

            const heroRole = document.querySelector('#heroRole');
            const roles = ['Full-Stack Developer', 'Digital Marketer', 'UI/UX Designer'];
            const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

            if (heroRole && !reduceMotion) {
                let roleIndex = 0;
                let characterIndex = roles[roleIndex].length;
                let deleting = true;

                const typeRole = () => {
                    const currentRole = roles[roleIndex];
                    characterIndex += deleting ? -1 : 1;
                    heroRole.textContent = currentRole.slice(0, characterIndex);

                    let delay = deleting ? 48 : 92;
                    if (!deleting && characterIndex === currentRole.length) {
                        deleting = true;
                        delay = 1700;
                    } else if (deleting && characterIndex === 0) {
                        deleting = false;
                        roleIndex = (roleIndex + 1) % roles.length;
                        delay = 300;
                    }

                    window.setTimeout(typeRole, delay);
                };

                window.setTimeout(typeRole, 1700);
            }

            const sectionTextTargets = Array.from(document.querySelectorAll('section')).flatMap((section) => {
                const textElements = Array.from(section.querySelectorAll('h1, h2, h3, h4, h5, p'));
                textElements.forEach((item, index) => {
                    item.classList.add('text-slide-in');
                    item.style.setProperty('--text-slide-delay', `${Math.min(index * 90, 540)}ms`);
                });
                return textElements;
            });

            const revealTargets = Array.from(new Set([
                ...document.querySelectorAll(
                '.hero-titel, .hero-image, .stats-box, .about-heading, .about-main, .about-highlights, .skills-heading, .tab-menu, .skill-card, .skills-footer, .project-heading, .project-card, .project-footer, .review-heading, .review-card, .contact-info, .contact-form-wrapper, .category-heading, .category-card, .category-footer'
                ),
                ...sectionTextTargets
            ]));
            if (reduceMotion || !('IntersectionObserver' in window)) {
                revealTargets.forEach((item) => item.classList.add('is-visible'));
            } else {
                revealTargets.forEach((item, index) => {
                    item.classList.add('scroll-reveal');
                    if (item.matches('.skill-card, .project-card, .review-card, .stats-box, .category-card')) {
                        item.style.setProperty('--reveal-delay', `${(index % 4) * 75}ms`);
                    }
                });

                const observer = new IntersectionObserver((entries, currentObserver) => {
                    entries.forEach((entry) => {
                        if (entry.isIntersecting) {
                            entry.target.classList.add('is-visible');
                            currentObserver.unobserve(entry.target);
                        }
                    });
                }, { threshold: 0.12, rootMargin: '0px 0px -35px 0px' });

                revealTargets.forEach((item) => observer.observe(item));
            }
        })();
