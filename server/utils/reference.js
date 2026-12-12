import crypto from "node:crypto";

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function newReference() {
  let ref = "RD-";
  for (const byte of crypto.randomBytes(10)) {
    ref += ALPHABET[byte % ALPHABET.length];
  }
  return ref;
}