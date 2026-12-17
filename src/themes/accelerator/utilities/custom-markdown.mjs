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
 * Builds the src, srcset, and sizes for a responsive image.
 * The sizes value is prefixed with "auto", which browsers use for lazy-loaded
 * images (measuring the real layout width). For eager images, and browsers
 * without support, the explicit sizes value is used instead.
 */
export function getImageInfo(src, className, sizes) {
    const info = {};
    const ext = path.parse(src).ext.toLowerCase();
    info.class = [className, 'resp-img'].filter(Boolean).join(' ');
    info.metadata = null;
    info.src = src;
    info.srcset = null;
    info.sizes = null;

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

    info.srcset = variants
        .map((v) => `${getDestination(avif, v.folder)} ${v.width}w`)
        .join(', ');
    info.src = getDestination(avif, variants[variants.length - 1].folder);
    info.sizes = sizes ? `auto, ${sizes}` : null;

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
                    // Lazy by default, which also enables sizes="auto"
                    // Use loading="eager" for images near the top of the page
                    hast.properties.loading ??= 'lazy';
                    hast.properties.decoding ??= 'async';
                }

                if (hast.properties.src) {
                    // Process the image
                    const info = getImageInfo(
                        hast.properties.src,
                        hast.properties.class,
                        SITE.images.contentSize
                    );

                    hast.properties.src = info.src;
                    hast.properties.srcset = info.srcset;
                    hast.properties.sizes = info.sizes;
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
