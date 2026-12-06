import { lookup } from 'node:dns/promises';
import { isIP } from 'node:net';

export function isPublicSshAddress(address: string): boolean {
  if (isIP(address) === 4) {
    const [a, b, c] = address.split('.').map(Number);
    return !(a === 0 || a === 10 || a === 127 || a >= 224 || (a === 100 && b >= 64 && b <= 127) || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && (b === 168 || (b === 0 && (c === 0 || c === 2)))) || (a === 198 && (b === 18 || b === 19 || (b === 51 && c === 100))) || (a === 203 && b === 0 && c === 113));
  }
  if (isIP(address) !== 6) return false;
  const lower = address.toLowerCase();
  // Accept global unicast only; reject mapped, local and transition addresses.
  const first = parseInt(lower.split(':')[0], 16);
  return first >= 0x2000 && first <= 0x3fff && first !== 0x2002 && !/^2001:(?:0{0,4}|0?db8):/.test(lower);
}
export async function resolveSshTarget(host: string, resolver: (host: string, options: { all: true; verbatim: true }) => Promise<{ address: string; family: number }[]> = lookup): Promise<string> {
  const records = await resolver(host, { all: true, verbatim: true });
  if (!records.length || records.some(record => !isPublicSshAddress(record.address))) throw new Error('terminal.sshHostDenied');
  // Pass a vetted IP, rather than the original hostname, to prevent DNS rebinding.
  return (records.find(record => record.family === 4) || records[0]).address;
}
