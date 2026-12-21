import { mkdir, writeFile } from "node:fs/promises";
import { deflateSync } from "node:zlib";

const crcTable = Array.from({ length: 256 }, (_, value) => {
  let crc = value;
  for (let bit = 0; bit < 8; bit += 1) crc = crc & 1 ? 0xedb88320 ^ (crc >>> 1) : crc >>> 1;
  return crc >>> 0;
});
const crc32 = (buffer) => {
  let crc = 0xffffffff;
  for (const byte of buffer) crc = crcTable[(crc ^ byte) & 255] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
};
const chunk = (type, data) => {
  const name = Buffer.from(type);
  const body = Buffer.concat([name, data]);
  const size = Buffer.alloc(4); size.writeUInt32BE(data.length);
  const checksum = Buffer.alloc(4); checksum.writeUInt32BE(crc32(body));
  return Buffer.concat([size, body, checksum]);
};

function makePng(size) {
  const pixels = Buffer.alloc(size * size * 4);
  const scale = size / 512;
  const paint = (x, y, color) => pixels.set(color, (y * size + x) * 4);
  for (let y = 0; y < size; y += 1) for (let x = 0; x < size; x += 1) {
    const px = (x + 0.5) / scale;
    const py = (y + 0.5) / scale;
    const dx = Math.max(64 - px, 0, px - 448);
    const dy = Math.max(64 - py, 0, py - 448);
    const inside = dx * dx + dy * dy <= 88 * 88 || (px >= 152 && px <= 360 && py >= 64 && py <= 448);
    let color = inside ? [49, 46, 129, 255] : [247, 245, 239, 255];
    const left = px >= 132 && px <= 204 && py >= 146 && py <= 366;
    const right = px >= 308 && px <= 380 && py >= 146 && py <= 366;
    const diagonal = px >= 170 + (py - 146) * 0.62 && px <= 242 + (py - 146) * 0.62 && py >= 146 && py <= 366;
    if (left || right || diagonal) color = [255, 255, 255, 255];
    if (px >= 312 && px <= 382 && py >= 368 && py <= 392) color = [224, 137, 75, 255];
    paint(x, y, color);
  }
  const rows = Buffer.alloc(size * (size * 4 + 1));
  for (let y = 0; y < size; y += 1) pixels.copy(rows, y * (size * 4 + 1) + 1, y * size * 4, (y + 1) * size * 4);
  const header = Buffer.alloc(13);
  header.writeUInt32BE(size, 0); header.writeUInt32BE(size, 4); header[8] = 8; header[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", header), chunk("IDAT", deflateSync(rows)), chunk("IEND", Buffer.alloc(0))]);
}

const directory = new URL("../public/icons/", import.meta.url);
await mkdir(directory, { recursive: true });
for (const size of [192, 512]) await writeFile(new URL(`app-${size}.png`, directory), makePng(size));
console.log("Generated 192px and 512px install icons.");
