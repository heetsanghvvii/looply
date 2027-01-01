import zlib from 'zlib';

// Table for CRC32 calculation
const crcTable = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) {
    if (c & 1) {
      c = 0xedb88320 ^ (c >>> 1);
    } else {
      c = c >>> 1;
    }
  }
  crcTable[n] = c;
}

function crc32(buf: Buffer): number {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    crc = crcTable[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function createChunk(type: string, data: Buffer): Buffer {
  const typeBuf = Buffer.from(type, 'ascii');
  const lengthBuf = Buffer.alloc(4);
  lengthBuf.writeUInt32BE(data.length, 0);

  const crcTarget = Buffer.concat([typeBuf, data]);
  const crcVal = crc32(crcTarget);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crcVal, 0);

  return Buffer.concat([lengthBuf, typeBuf, data, crcBuf]);
}

/**
 * Creates a valid, standard PNG image buffer with RGBA color fill
 */
export function createPng(
  width: number,
  height: number,
  r: number,
  g: number,
  b: number,
  a: number = 255,
  drawStripe: boolean = false
): Buffer {
  const signature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

  // IHDR chunk
  const ihdrData = Buffer.alloc(13);
  ihdrData.writeUInt32BE(width, 0);
  ihdrData.writeUInt32BE(height, 4);
  ihdrData[8] = 8; // 8 bits per channel
  ihdrData[9] = 6; // RGBA color type
  ihdrData[10] = 0; // deflate
  ihdrData[11] = 0; // standard filter
  ihdrData[12] = 0; // no interlace

  const ihdrChunk = createChunk('IHDR', ihdrData);

  // Raw image scanlines: each row starts with filter byte 0
  const rowSize = 1 + width * 4;
  const rawData = Buffer.alloc(height * rowSize);

  for (let y = 0; y < height; y++) {
    const rowOffset = y * rowSize;
    rawData[rowOffset] = 0; // Filter byte 0 (None)

    for (let x = 0; x < width; x++) {
      const pxOffset = rowOffset + 1 + x * 4;

      // Draw subtle electric lime border / stripe if requested
      if (drawStripe && (y < 4 || (x >= width - 6 && y < 60))) {
        rawData[pxOffset] = 212; // R (#D4FF00)
        rawData[pxOffset + 1] = 255; // G
        rawData[pxOffset + 2] = 0; // B
        rawData[pxOffset + 3] = 255;
      } else {
        rawData[pxOffset] = r;
        rawData[pxOffset + 1] = g;
        rawData[pxOffset + 2] = b;
        rawData[pxOffset + 3] = a;
      }
    }
  }

  // Compress IDAT with zlib
  const compressedData = zlib.deflateSync(rawData);
  const idatChunk = createChunk('IDAT', compressedData);

  // IEND chunk
  const iendChunk = createChunk('IEND', Buffer.alloc(0));

  return Buffer.concat([signature, ihdrChunk, idatChunk, iendChunk]);
}

/**
 * Standard PassKit image asset collection
 */
export function generateDefaultPassImages(accentHex: string = '#D4FF00'): Record<string, Buffer> {
  // Electric lime accent
  const limeR = 212;
  const limeG = 255;
  const limeB = 0;

  // Dark charcoal brand background
  const darkR = 20;
  const darkG = 21;
  const darkB = 24;

  return {
    'icon.png': createPng(29, 29, limeR, limeG, limeB, 255),
    'icon@2x.png': createPng(58, 58, limeR, limeG, limeB, 255),
    'logo.png': createPng(160, 50, darkR, darkG, darkB, 255, true),
    'logo@2x.png': createPng(320, 100, darkR, darkG, darkB, 255, true),
    'strip.png': createPng(375, 123, darkR, darkG, darkB, 255, true),
    'strip@2x.png': createPng(750, 246, darkR, darkG, darkB, 255, true),
  };
}
