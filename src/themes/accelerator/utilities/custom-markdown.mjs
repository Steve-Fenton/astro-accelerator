/**
 * This javascript file comes from Astro Accelerator
 * Edits will be overwritten if you change the file locally
 *
 * @format
 */

import { SITE } from '/src/config';
import { size } from '/src/data/image-size.mjs';
import { supportedImageExtensions } from '/src/data/images.mjs';
import { getVariants } from './image-variants.mjs';
import { h } from 'hastscript';
import { visit } from 'unist-util-visit';
import { fromSelector } from 'hast-util-from-selector';
import path from 'path';
import fs from 'fs';

/* Based on https://github.com/remarkjs/remark-directive
* Examples:

## Inline

This is an inline :abbr[I18n]{ title="Internationalization" } element

## Images

:img{ src="/img/frankenstein.png" alt="Book cover" loading="lazy" }

## Block

:::div{.note}
This is a custom div element with the class `note`
:::

## Combinations
:::figure
:img{ src="/img/frankenstein.png" alt="Book cover" loading="lazy" }
::figcaption[The modern hardback edition of Frankenstein]
:::

*/

const workingDirectory = process.cwd();

export function getDestination(uri, s) {
    const fromRegEx = new RegExp('^' + SITE.subfolder + '/img/');
    const replacement = SITE.subfolder + '/i/' + s.toString() + '/';
    return uri.replace(fromRegEx, replacement);
}

/**
 * Resolves an image to one of its generated AVIF variants.
 * Use 'smallest' for list thumbnails and 'largest' (the default) everywhere else.
 * The smallest and largest widths come from src/data/image-size.mjs.
 *
 * @param {string} src - the image address, for example /img/example.png
 * @param {string} [className]
 * @param {'smallest' | 'largest'} [use]
 */
export function getImageInfo(src, className, use = 'largest') {
    const info = {};
    const ext = path.parse(src).ext.toLowerCase();
    info.class = [className, 'resp-img'].filter(Boolean).join(' ');
    info.metadata = null;
    info.src = src;

    // Only images in the source folder have generated variants
    const fromRegEx = new RegExp('^' + SITE.subfolder + '/img/');
    if (!supportedImageExtensions.includes(ext) || !fromRegEx.test(src)) {
        return info;
    }

    try {
        const metaAddress = path.join(workingDirectory, 'public', src + '.json');

        if (fs.existsSync(metaAddress)) {
            info.metadata = JSON.parse(fs.readFileSync(metaAddress));
        }
    } catch (e) {
        console.warn(e);
    }

    const avif = src.replace(/\.(jpg|jpeg|png|webp)$/i, '.avif');
    const variants = getVariants(size, info.metadata?.width);
    const variant =
        use === 'smallest' ? variants[0] : variants[variants.length - 1];

    info.src = getDestination(avif, variant.folder);

    return info;
}

/** @type {import('unified').Plugin<[], import('mdast').Root>} */
export function attributeMarkdown() {
    return (tree) => {
        visit(tree, (node) => {
            if (
                [
                    'textDirective',
                    'leafDirective',
                    'containerDirective',
                ].includes(node.type)
            ) {
                const data = node.data || (node.data = {});
                const hast = h(node.name, node.attributes);

                if (hast.tagName === 'img' && hast.properties.src) {
                    // Lazy by default
                    // Use loading="eager" for images near the top of the page
                    hast.properties.loading ??= 'lazy';
                    hast.properties.decoding ??= 'async';
                }

                if (hast.properties.src) {
                    // Process the image
                    const original = hast.properties.src;
                    const info = getImageInfo(original, hast.properties.class);

                    // Keep the source image address (used to enlarge figures)
                    if (hast.tagName === 'img' && info.src !== original) {
                        hast.properties.dataOriginal = original;
                    }

                    hast.properties.src = info.src;
                    hast.properties.class = info.class;

                    if (info.metadata) {
                        hast.properties.width = info.metadata.width;
                        hast.properties.height = info.metadata.height;
                    }
                }

                data.hName = hast.tagName;
                data.hProperties = hast.properties;
            }
        });
    };
}

/** @type {import('unified').Plugin<[], import('mdast').Root>} */
export function wrapTables() {
    return (tree) => {
        visit(tree, (node, i, parent) => {
            if (node.type == 'table') {
                // Create the wrapping element
                const wrap = fromSelector('div');
                const data = wrap.data || (wrap.data = {});
                const props = data.hProperties || (data.hProperties = {});
                props.className = 'table-wrap';

                // Add the table to the wrapper
                wrap.children = [node];

                // Replace the table with the wrapper
                parent.children[i] = wrap;
            }
        });
    };
}
