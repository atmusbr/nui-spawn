/**
 * Formatadores numéricos com instâncias `Intl.NumberFormat` reusadas.
 * Construir um `Intl.NumberFormat` é caro; em listas/grids que formatam por
 * célula a cada render isso pesa no CEF. Reusar a instância dá saída idêntica.
 */
const numberFormatter = new Intl.NumberFormat("pt-BR");

export const formatNumber = (value) => numberFormatter.format(value);
