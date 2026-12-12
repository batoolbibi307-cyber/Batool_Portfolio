(function () {
    'use strict';

    var body = document.body;
    var main = document.getElementById('main');
    if (!body || !main) return;

    var homePage = !body.classList.contains('is-section-page');
    var homeMarkup = homePage ? main.innerHTML : null;
    var pageFiles = {
        'about.html': 'about',
        'education.html': 'education',
        'skills.html': 'skills',
        'achievements.html': 'achievements',
        'contact.html': 'contact',
        'workshops.html': 'workshops'
    };
    var activeRequest = 0;
    var closeTimer = null;

    function addCloseControl(article) {
        var old = article.querySelector('.modal-close');
        if (old) old.remove();

        var close = document.createElement('a');
        close.className = 'popup-close';
        close.href = 'index.html';
        close.setAttribute('aria-label', 'Close section');
        close.setAttribute('title', 'Close');
        close.innerHTML = '<span aria-hidden="true">&times;</span>';
        article.appendChild(close);
    }

    function markCurrentNavigation(file) {
        var links = document.querySelectorAll('#header nav a');
        links.forEach(function (link) {
            var target = link.getAttribute('href');
            if (target && target.split('?')[0].split('#')[0] === file) {
                link.setAttribute('aria-current', 'page');
            } else {
                link.removeAttribute('aria-current');
            }
        });
    }

    function showArticle(article, file, updateAddress) {
        if (!article) return;

        if (closeTimer) {
            window.clearTimeout(closeTimer);
            closeTimer = null;
        }

        article.classList.add('page-card');
        addCloseControl(article);
        main.innerHTML = '';
        main.appendChild(article);

        body.classList.add('is-modal-open');
        body.classList.remove('is-modal-visible');
        markCurrentNavigation(file);

        if (updateAddress) {
            window.history.pushState({ portfolioSection: file }, '', file);
        }

        window.requestAnimationFrame(function () {
            window.requestAnimationFrame(function () {
                body.classList.add('is-modal-visible');
            });
        });
    }

    function openSection(file, updateAddress) {
        if (!pageFiles[file]) return Promise.resolve(false);

        var requestId = ++activeRequest;
        return window.fetch(file, { cache: 'no-cache' })
            .then(function (response) {
                if (!response.ok) throw new Error('Could not load ' + file);
                return response.text();
            })
            .then(function (source) {
                if (requestId !== activeRequest) return false;
                var parsed = new DOMParser().parseFromString(source, 'text/html');
                var article = parsed.querySelector('#main article');
                if (!article) throw new Error('Section content is missing from ' + file);
                article.removeAttribute('id');
                showArticle(article, file, updateAddress);
                return true;
            })
            .catch(function () {
                if (requestId === activeRequest) window.location.href = file;
                return false;
            });
    }

    function closeSection(updateAddress) {
        if (!body.classList.contains('is-modal-open')) return;

        if (!homePage) {
            window.location.href = 'index.html';
            return;
        }

        activeRequest++;
        body.classList.remove('is-modal-visible');

        if (updateAddress) {
            window.history.pushState({ portfolioHome: true }, '', 'index.html');
        }

        closeTimer = window.setTimeout(function () {
            body.classList.remove('is-modal-open');
            main.innerHTML = homeMarkup;
            markCurrentNavigation('');
            closeTimer = null;
        }, 360);
    }

    document.addEventListener('click', function (event) {
        var close = event.target.closest('.popup-close, .modal-close');
        if (close) {
            event.preventDefault();
            closeSection(true);
            return;
        }

        var navLink = event.target.closest('#header nav a');
        if (navLink) {
            var href = navLink.getAttribute('href');
            if (href && pageFiles[href]) {
                event.preventDefault();
                openSection(href, true);
                return;
            }
        }

        if (event.target === main && body.classList.contains('is-modal-open')) {
            closeSection(true);
        }
    });

    document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape' && body.classList.contains('is-modal-open')) {
            closeSection(true);
        }
    });

    window.addEventListener('popstate', function () {
        var current = window.location.pathname.split('/').pop() || 'index.html';
        if (pageFiles[current]) {
            openSection(current, false);
        } else if (homePage && body.classList.contains('is-modal-open')) {
            closeSection(false);
        } else if (!homePage) {
            window.location.href = 'index.html';
        }
    });

    if (!homePage) {
        var initialArticle = main.querySelector('article');
        if (initialArticle) {
            showArticle(initialArticle, window.location.pathname.split('/').pop(), false);
        }
    }

    window.requestAnimationFrame(function () {
        body.classList.remove('is-preload');
    });
})();