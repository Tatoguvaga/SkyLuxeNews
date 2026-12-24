'use strict';
// Cada entrada añade una tarjeta en el orden del catálogo.
const games = [
  {
    title: 'MAYDAY 2.0',
    description: 'Decide cómo responder a una emergencia en vuelo.',
    image: 'assets/0.webp',
    href: 'mayday.html',
    icon: 'M12 3 2 21H22Z M12 9V14 M12 17V17.3',
    action: 'Jugar ahora'
  },
  {
    title: 'Quiz de cabina',
    description: 'Interpreta los instrumentos en 300 retos y seis modos de juego.',
    image: 'assets/1.webp',
    href: 'quiz/index.html',
    icon: 'M3 17a10 10 0 1 1 18 0 M5 13h2 M12 6v2 M17 13h2 M12 16l4-6 M9 19h6',
    action: 'Empezar quiz'
  }
];
const menu = document.getElementById('toggle');
menu.onclick = () => menu.setAttribute('aria-expanded',document.getElementById('links').classList.toggle('open'));
document.getElementById('catalog').innerHTML = games.map(game => `
  <a class="card" href="${game.href}">
    <span class="heading">
      <svg aria-hidden="true" viewBox="0 0 24 24"><path d="${game.icon}"/></svg>
      <span><strong>${game.title}</strong>${game.description}</span>
    </span>
    <img class="art" src="${game.image}" alt="">
    <span class="open">${game.action}</span>
  </a>`).join('');
