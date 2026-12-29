for (let i = 0; i < 80; i++) {
  const drop = document.createElement('div');
  drop.className = 'drop';

  const duration = 5 + Math.random() * 3;   // 5 to 8  seconds

  drop.style.left = Math.random() * 100 + 'vw';
  drop.style.animationDuration = duration + 's';
  drop.style.animationDelay = -Math.random() * duration + 's';
  drop.style.opacity = 0.2 + Math.random() * 0.6;

  document.body.appendChild(drop);
}