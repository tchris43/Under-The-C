// @ts-check
// Tags the page with its copy (public or beta) before it is drawn, so each copy shows its own home page with no
// flicker: the public home is a landing for one game; the beta home shows every game. A plain script, not a
// module, because modules run only after the page is drawn. Must match channelOf() in channel.js
// (tests/unit/plays.test.js checks they agree).
document.documentElement.dataset.channel = /\/beta\//.test(location.pathname) ? 'beta' : 'stable';
