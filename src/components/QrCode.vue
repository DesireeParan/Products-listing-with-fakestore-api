<!--
  A QR code rendered to a canvas.

  Draws whatever `value` holds, so the caller owns the URL. Rendering is async
  and the component may be torn down mid-draw, hence the `current` guard.
-->
<template>
  <figure class="qr">
    <canvas ref="canvas" class="qr__canvas" :aria-label="label" role="img" />
    <figcaption v-if="$slots.default" class="qr__caption"><slot /></figcaption>
  </figure>
</template>

<script setup lang="ts">
import { onMounted, ref, watch } from 'vue';
import QRCode from 'qrcode';

const props = withDefaults(
  defineProps<{ value: string; size?: number; label?: string }>(),
  { size: 148, label: 'QR code' },
);

const canvas = ref<HTMLCanvasElement | null>(null);

/** Bumped on every draw: a slower earlier render must not paint over a newer one. */
let current = 0;

async function draw() {
  const el = canvas.value;
  if (!el || !props.value) return;
  const token = ++current;
  try {
    const out = await QRCode.toCanvas(el, props.value, {
      width: props.size,
      margin: 1,
      // Read against the page, not the brand: plain black on white scans best.
      color: { dark: '#1b1b21ff', light: '#ffffffff' },
      errorCorrectionLevel: 'M',
    });
    if (token !== current) return;
    return out;
  } catch {
    /* An unencodable value just leaves the canvas blank rather than breaking the page. */
  }
}

onMounted(draw);
watch(() => [props.value, props.size], draw);
</script>

<style scoped>
.qr {
  flex: none;
  display: grid;
  justify-items: center;
  gap: 8px;
  margin: 0;
}
.qr__canvas {
  display: block;
  flex: none;
  padding: 8px;
  border: 1px solid var(--line);
  border-radius: 14px;
  background: #fff;
}
.qr__caption {
  max-width: 190px;
  color: var(--ink-soft);
  font-size: 0.78rem;
  font-weight: 600;
  line-height: 1.45;
  text-align: center;
}
</style>
