/**
 * Indica se a NUI está rodando num navegador comum (dev), e não no CEF do FiveM.
 * Dentro do CEF existe `window.invokeNative`; no navegador, não.
 * @returns {boolean}
 */
export default function isBrowser() {
  return typeof window !== "undefined" && !window.invokeNative;
}
