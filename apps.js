/* The page finds new apps by itself: every public repository of `user` with GitHub Pages on.
   Use this file only to fix the order, to change how an app looks, to hide one,
   or to add one that lives on another site. */
window.HUB = {
  user: 'AlexisStrife',
  hide: ['apps'], // repositories that never get a tile
  apps: [
    { repo: 'riftbinder', name: 'Riftbinder', about: 'Riftbound cards, prices and collections', icon: '../riftbinder/icons/icon-512.png', color: '#10201f' },
    { repo: 'sound-studio', name: 'Sound Studio', about: 'The music inside your PS1 games', icon: '../sound-studio/icons/icon-512.png', color: '#d8d7dc' },
    { repo: 'ps1-player', name: 'PS1 player', about: 'Play your PS1 games in the browser', icon: 'icons/ps1-player.png', color: '#2b2d42' },
    // On another site: { url: 'https://example.com/', name: 'Name', about: 'What it does', color: '#c8274a' },
  ],
};
