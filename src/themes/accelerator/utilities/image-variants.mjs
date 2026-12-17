/**
 * This javascript file comes from Astro Accelerator
 * Edits will be overwritten if you change the file locally
 *
 * @format
 */

/**
 * Returns the widths in use: the smallest configured width (list thumbnails)
 * and the largest (everywhere else). Any other configured widths are ignored.
 * @param {Record<string, number>} size
 * @returns {number[]}
 */
export function getWidths(size) {
    const all = Object.values(size);
    return [...new Set([Math.min(...all), Math.max(...all)])];
}

/**
 * Returns the variants that exist for an image of the given native width.
 * Images are never upscaled, and a width is skipped when it would produce the
 * same image as a smaller width (so no duplicate files).
 *
 * @param {Record<string, number>} size
 * @param {number} [nativeWidth] - unknown widths produce every variant
 * @returns {{ folder: number, width: number }[]} folder is the output folder, width is the actual pixel width
 */
export function getVariants(size, nativeWidth = Infinity) {
    const variants = [];
    let previous = 0;

    for (const folder of getWidths(size)) {
        if (nativeWidth <= previous) {
            break;
        }

        variants.push({ folder, width: Math.min(folder, nativeWidth) });
        previous = folder;
    }

    return variants;
}
