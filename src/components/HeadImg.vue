<template>
  <div class="head-portrait">
    <img :src="imgUrl" alt="avatar" />
  </div>
</template>

<script>
import { USER_HEAD_IMG_URL } from '@/store/mutation-types'

export default {
  name: 'HeadImg',
  props: {
    imgUrl: {
      type: String,
      default: USER_HEAD_IMG_URL,
    },
  },
}
</script>

<style lang="scss" scoped>
img {
  --s: 75px;
  --b: 3px;
  --c: #255b98;
  --cb: #a34c4c;
  --_g: content-box no-repeat center / calc(100% / var(--f)) 100%;
  --_o: calc((1 / var(--f) - 1) * var(--s) / 2 - var(--b));
  --f: 1;
  --mh: calc(1px - var(--_o)) / calc(100% / var(--f) - 2 * var(--b) - 2px);
  width: var(--s);
  aspect-ratio: 1;
  padding-top: calc(var(--s) / 5);
  cursor: pointer;
  border-radius: 0 0 999px 999px;
  outline: var(--b) solid var(--c);
  outline-offset: var(--_o);
  background: radial-gradient(
      circle closest-side,
      var(--cb) calc(99% - var(--b)),
      var(--c) calc(100% - var(--b)),
      var(--c) 99%,
      transparent 100%
    )
    var(--_g);
  -webkit-mask: linear-gradient(#000 0 0) no-repeat center var(--mh) 50%,
    radial-gradient(circle closest-side, #000 99%, #0000) var(--_g);
  transform: scale(var(--f));
  transition: 0.45s;
}

img:hover {
  --f: 1.4;
}
</style>
