const strip = document.querySelector('#filmstrip');

strip.addEventListener('wheel', event => {
  // Keep native horizontal and diagonal trackpad scrolling.
  if (event.ctrlKey || event.deltaX !== 0 || !event.deltaY || !event.cancelable) return;
  if (window.matchMedia('(max-width: 760px)').matches) return;
  const atStart = strip.scrollLeft <= 1;
  const atEnd = strip.scrollLeft + strip.clientWidth >= strip.scrollWidth - 1;
  if ((event.deltaY < 0 && atStart) || (event.deltaY > 0 && atEnd)) return;
  event.preventDefault();
  const scale = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? strip.clientWidth : 1;
  strip.scrollLeft += event.deltaY * scale;
}, {passive: false});

const dialog = document.querySelector('#lightbox');
const viewerImage = document.querySelector('#viewer-image');
const photoPrev = document.querySelector('#photo-prev');
const photoNext = document.querySelector('#photo-next');
const photos = [...strip.querySelectorAll('a[data-photo]')];
let photoIndex = 0;
let opener;
function showPhoto() {
  const link = photos[photoIndex];
  viewerImage.src = link.href;
  viewerImage.alt = link.querySelector('img').alt;
  photoPrev.disabled = photoNext.disabled = photos.length < 2;
}
function stepPhoto(direction) {
  photoIndex = (photoIndex + direction + photos.length) % photos.length;
  showPhoto();
}
strip.addEventListener('click', event => {
  const link = event.target.closest('a[data-photo]');
  if (!link || typeof dialog.showModal !== 'function' || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  opener = link;
  photoIndex = photos.indexOf(link);
  showPhoto();
  dialog.showModal();
});
document.querySelector('.close-viewer').addEventListener('click', () => dialog.close());
photoPrev.addEventListener('click', () => stepPhoto(-1));
photoNext.addEventListener('click', () => stepPhoto(1));
dialog.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    stepPhoto(event.key === 'ArrowLeft' ? -1 : 1);
  }
});
dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
dialog.addEventListener('close', () => { viewerImage.removeAttribute('src'); if (opener) opener.focus({preventScroll: true}); });
