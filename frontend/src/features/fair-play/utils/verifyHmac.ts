import { hmac } from '@noble/hashes/hmac.js';
import { sha3_256 } from '@noble/hashes/sha3.js';
import { bytesToHex, hexToBytes, utf8ToBytes } from '@noble/hashes/utils.js';

export interface HmacVerificationResult {
  calculatedHmac: string | null;
  isValidHexKey: boolean;
  isMatch: boolean;
}

export function computeHmacSha3_256(
  secretKeyHex: string,
  message: string,
): string {
  const cleanHex = secretKeyHex.trim();
  const keyBytes = hexToBytes(cleanHex);
  const msgBytes = utf8ToBytes(message);
  return bytesToHex(hmac(sha3_256, keyBytes, msgBytes)).toUpperCase();
}

export function verifyHmacSha3_256(
  secretKeyHex: string,
  computerMove: string,
  expectedHmac: string,
): HmacVerificationResult {
  try {
    const calculatedHmac = computeHmacSha3_256(secretKeyHex, computerMove);
    const isMatch =
      calculatedHmac.toUpperCase() === expectedHmac.trim().toUpperCase();

    return {
      calculatedHmac,
      isValidHexKey: true,
      isMatch,
    };
  } catch {
    return {
      calculatedHmac: null,
      isValidHexKey: false,
      isMatch: false,
    };
  }
}