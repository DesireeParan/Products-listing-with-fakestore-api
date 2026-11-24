import type { Directive } from 'vue';

/**
 * v-fade-in for <img>: the image's container shows a shimmering skeleton until the photo has
 * loaded, then the photo fades in. Styles (.img-fade, .sk-host) live in App.vue.
 *
 * It checks `complete` as well as listening for `load`, so a cached image is shown at once,
 * and it starts over when the image's src changes.
 */
function setup(img: HTMLImageElement) {
  const host = img.parentElement;
  img.classList.add('img-fade');
  host?.classList.add('sk-host');
  img.classList.remove('is-loaded');
  host?.classList.remove('is-ready');
  img.dataset.fadeSrc = img.src;

  const show = () => {
    img.classList.add('is-loaded');
    host?.classList.add('is-ready');
  };
  if (img.complete && img.src) show();
  else {
    img.addEventListener('load', show, { once: true });
    img.addEventListener('error', show, { once: true });
  }
}

export const vFadeIn: Directive<HTMLImageElement> = {
  mounted: setup,
  updated(img) {
    if (img.dataset.fadeSrc !== img.src) setup(img);
  },
};
