const SRGB_PRIMARIES = {
  rXYZ: [0.4361, 0.2225, 0.0139],
  gXYZ: [0.3851, 0.7169, 0.0971],
  bXYZ: [0.1431, 0.0606, 0.7141],
};
const SRGB_CURVES = ['rTRC', 'gTRC', 'bTRC'];
const CURVE_SAMPLES = [0.02, 0.1, 0.25, 0.5, 0.75, 0.9];
const TOLERANCE = 0.005;

export function isSrgbProfile(profile) {
  const tags = readTags(profile);
  const hasSrgbPrimaries = Object.entries(SRGB_PRIMARIES).every(
    ([name, expected]) => tags[name] && expected.every((value, axis) => isNear(fixed(tags[name], 8 + axis * 4), value)),
  );
  const hasSrgbCurves = SRGB_CURVES.every(
    (name) => tags[name] && CURVE_SAMPLES.every((input) => isNear(curveAt(tags[name], input), srgbToLinear(input))),
  );
  return hasSrgbPrimaries && hasSrgbCurves;
}

function readTags(profile) {
  return Object.fromEntries(
    Array.from({ length: profile.readUInt32BE(128) }, (_, index) => {
      const entry = 132 + index * 12;
      const offset = profile.readUInt32BE(entry + 4);
      const name = profile.toString('latin1', entry, entry + 4);
      return [name, profile.subarray(offset, offset + profile.readUInt32BE(entry + 8))];
    }),
  );
}

function curveAt(tag, input) {
  return tag.toString('latin1', 0, 4) === 'para' ? parametricCurveAt(tag, input) : tableCurveAt(tag, input);
}

function parametricCurveAt(tag, input) {
  const parameterCount = (tag.length - 12) >> 2;
  const [gamma, a = 1, b = 0, c = 0, d = 0] = Array.from({ length: parameterCount }, (_, index) =>
    fixed(tag, 12 + index * 4),
  );
  return input >= d ? (a * input + b) ** gamma : c * input;
}

function tableCurveAt(tag, input) {
  const length = tag.readUInt32BE(8);
  if (length === 0) return input;
  if (length === 1) return input ** (tag.readUInt16BE(12) / 256);
  return tag.readUInt16BE(12 + Math.round(input * (length - 1)) * 2) / 65535;
}

const srgbToLinear = (value) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
const fixed = (buffer, offset) => buffer.readInt32BE(offset) / 65536;
const isNear = (value, expected) => Math.abs(value - expected) <= TOLERANCE;
