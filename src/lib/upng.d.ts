declare module 'upng-js' {
  const UPNG: {
    /** cnum 0 = lossless, otherwise the number of palette colours to quantize to */
    encode(imgs: ArrayBuffer[], w: number, h: number, cnum: number, dels?: number[]): ArrayBuffer;
    decode(buf: ArrayBuffer): { width: number; height: number; depth: number; ctype: number };
    toRGBA8(img: unknown): ArrayBuffer[];
  };
  export default UPNG;
}
