// Turns filled Shorts slots into click-to-play vertical YouTube embeds.
document.querySelectorAll('.short[data-youtube-id]').forEach((slot) => {
  const id = (slot.dataset.youtubeId || '').trim();
  if (!/^[\w-]{11}$/.test(id)) return;
  const title = slot.dataset.title || 'The Zanoni Brief';
  slot.classList.add('is-live');
  slot.innerHTML = '';
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'short-play';
  btn.setAttribute('aria-label', 'Play: ' + title);
  btn.style.backgroundImage = `url(https://i.ytimg.com/vi/${id}/oardefault.jpg), url(https://i.ytimg.com/vi/${id}/hqdefault.jpg)`;
  btn.innerHTML = '<span class="play big" aria-hidden="true"></span>';
  btn.addEventListener('click', () => {
    const f = document.createElement('iframe');
    f.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&playsinline=1&rel=0`;
    f.title = title;
    f.allow = 'autoplay; encrypted-media; picture-in-picture';
    f.allowFullscreen = true;
    slot.replaceChildren(f);
  });
  slot.appendChild(btn);
});
