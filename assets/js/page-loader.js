/*
 * Loads the editable standalone section HTML into the original Dimension
 * article containers. The original main.js remains responsible for all
 * popup transitions, background effects, close controls and hash navigation.
 */
(function () {
    'use strict';

    var sourceByArticle = {
        intro: 'about.html',
        education: 'education.html',
        skills: 'skills.html',
        achievements: 'achievements.html',
        contact: 'contact.html',
        workshops: 'workshops.html'
    };

    var latestRequest = {};

    document.addEventListener('click', function (event) {
        var link = event.target.closest('#header nav a[href^="#"]');
        if (!link) return;

        var articleId = link.getAttribute('href').slice(1);
        var sourceFile = sourceByArticle[articleId];
        var targetArticle = document.getElementById(articleId);

        if (!sourceFile || !targetArticle) return;

        var requestToken = {};
        latestRequest[articleId] = requestToken;

        window.fetch(sourceFile, { cache: 'no-cache' })
            .then(function (response) {
                if (!response.ok) throw new Error('Unable to load ' + sourceFile);
                return response.text();
            })
            .then(function (markup) {
                if (latestRequest[articleId] !== requestToken) return;

                var parsed = new DOMParser().parseFromString(markup, 'text/html');
                var sourceArticle = parsed.querySelector('#page-content');

                if (!sourceArticle) return;

                sourceArticle.querySelectorAll('.modal-close, .popup-close, .page-back, .close').forEach(function (node) {
                    node.remove();
                });

                // Keep the original Dimension close button and its click handler.
                var originalClose = targetArticle.querySelector('.close');
                targetArticle.innerHTML = sourceArticle.innerHTML;

                if (originalClose) targetArticle.appendChild(originalClose);
            })
            .catch(function () {
                // The original index content remains as a safe fallback.
            });
    });
})();
