/**
 * This javascript file comes from Astro Accelerator
 * Edits will be overwritten if you change the file locally
 *
 * @format
 */

import fs from 'fs';
import path from 'path';
import sharp from 'sharp';
import { getVariants } from './image-variants.mjs';

const avifOptions = {
    quality: 50,
    effort: 4,
    chromaSubsampling: '4:4:4',
};

const workingDirectory = process.cwd();

const imageSize = await import(
    'file://' + path.join(workingDirectory, 'src/data/image-size.mjs')
);
const imageModule = await import(
    'file://' + path.join(workingDirectory, 'src/data/images.mjs')
);
const size = imageSize.size;
const imagePaths = imageModule.imagePaths;
const supportedImageExtensions = imageModule.supportedImageExtensions;

const imagePath = path.join('public', imagePaths.src);
const outputPath = path.join('public', imagePaths.dest);
const imageDirectory = path.join(workingDirectory, imagePath);

const filesToProcess = [];

/** Output path of a variant, without its extension */
function getDestinationFilePathless(source, s) {
    const destination = path.join(
        workingDirectory,
        outputPath,
        s.toString(),
        source
    );
    const parsed = path.parse(destination);
    return path.join(parsed.dir, parsed.name);
}

function needsProcessing(sourcePath, metaPath) {
    if (!fs.existsSync(metaPath)) {
        return true;
    }

    const jsonData = JSON.parse(fs.readFileSync(metaPath, 'utf8'));
    const date90DaysAgo = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000);

    if (!jsonData.updated || new Date(jsonData.updated) < date90DaysAgo) {
        return true;
    }

    // Re-process when the configured widths change and a variant is missing
    return getVariants(size, jsonData.width).some(
        (variant) =>
            !fs.existsSync(
                getDestinationFilePathless(sourcePath, variant.folder) + '.avif'
            )
    );
}

async function recurseFiles(directory) {
    const f = await fs.promises.readdir(path.join(imageDirectory, directory), {
        withFileTypes: true,
    });

    for (const file of f) {
        if (file.isDirectory()) {
            await recurseFiles(path.join(directory, file.name));
            continue;
        }

        const ext = path.parse(file.name).ext.toLowerCase();

        if (!supportedImageExtensions.includes(ext)) {
            continue;
        }

        const sourcePath = path.join(directory, file.name);
        const metaPath = path.join(imageDirectory, sourcePath + '.json');

        if (needsProcessing(sourcePath, metaPath)) {
            console.log('Processing:', metaPath);
            filesToProcess.push(sourcePath);
        }
    }
}

await recurseFiles('');

for (const filePath of filesToProcess) {
    const source = path.join(imageDirectory, filePath);
    const info = await sharp(source).metadata();

    // Create resized AVIF images (never upscaled, no duplicate widths)
    for (const variant of getVariants(size, info.width)) {
        const resizeDestination = getDestinationFilePathless(
            filePath,
            variant.folder
        );
        await fs.promises.mkdir(path.dirname(resizeDestination), {
            recursive: true,
        });

        await sharp(source)
            .resize(variant.width, null, { withoutEnlargement: true })
            .avif(avifOptions)
            .toFile(resizeDestination + '.avif');
    }

    // Written last, so an interrupted run is picked up again next time
    const metadata = {
        width: info.width,
        height: info.height,
        sizeInBytes: info.size,
        updated: new Date().toISOString(),
    };

    await fs.promises.writeFile(source + '.json', JSON.stringify(metadata));
}
