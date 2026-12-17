/**
 * This javascript file comes from Astro Accelerator
 * Edits will be overwritten if you change the file locally
 *
 * @format
 */

/**
 * Returns the configured widths, de-duplicated and sorted smallest first.
 * @param {Record<string, number>} size
 * @returns {number[]}
 */
export function getWidths(size) {
    return [...new Set(Object.values(size))].sort((a, b) => a - b);
}

/**
 * Returns the variants that exist for an image of the given native width.
 * Images are never upscaled, and a width is skipped when it would produce the
 * same image as a smaller width (so no duplicate files or srcset descriptors).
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
