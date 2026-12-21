
import { lookup } from 'node:dns/promises';
import { isIP } from 'node:net';
import ipaddr from 'ipaddr.js';

const BLOCKED_HOST_SUFFIXES = [
  '.localhost',
  '.local',
  '.internal',
  '.home.arpa',
  '.test',
  '.example',
  '.invalid',
];

const isBlockedHostname = (hostname) => {
  const normalized = hostname.toLowerCase().replace(/\.$/, '');

  return (
    normalized === 'localhost' ||
    !normalized.includes('.') ||
    BLOCKED_HOST_SUFFIXES.some((suffix) => normalized.endsWith(suffix))
  );
};

const assertPublicIp = (address) => {
  let parsed;

  try {
    parsed = ipaddr.parse(address);
  } catch {
    throw new Error('The website resolves to an invalid IP address');
  }

  if (parsed.kind() === 'ipv6' && parsed.isIPv4MappedAddress()) {
    parsed = parsed.toIPv4Address();
  }

  if (parsed.range() !== 'unicast') {
    throw new Error('This website resolves to a restricted IP address');
  }
};

/**
 * Resolves a hostname and rejects it if ANY returned address
 * is not globally routable.
 *
 * The returned records can be used by the HTTP agent to pin
 * the connection to a validated address.
 */
export const resolvePublicAddresses = async (hostname) => {
  const ipVersion = isIP(hostname);

  if (ipVersion) {
    assertPublicIp(hostname);

    return [{
      address: hostname,
      family: ipVersion,
    }];
  }

  let records;

  try {
    records = await lookup(hostname, {
      all: true,
      verbatim: true,
    });
  } catch {
    throw new Error('The website hostname could not be resolved');
  }

  if (!records.length) {
    throw new Error('The website hostname has no IP addresses');
  }

  for (const record of records) {
    assertPublicIp(record.address);
  }

  return records;
};

export const validatePublicUrl = async (input) => {
  if (typeof input !== 'string' || !input.trim()) {
    throw new Error('A website URL is required');
  }

  let parsedUrl;

  try {
    parsedUrl = new URL(input.trim());
  } catch {
    throw new Error('Please enter a valid website URL');
  }

  if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
    throw new Error('Only HTTP and HTTPS websites are supported');
  }

  if (parsedUrl.username || parsedUrl.password) {
    throw new Error('URLs containing credentials are not allowed');
  }

  if (
    parsedUrl.port &&
    !(
      (parsedUrl.protocol === 'http:' && parsedUrl.port === '80') ||
      (parsedUrl.protocol === 'https:' && parsedUrl.port === '443')
    )
  ) {
    throw new Error('Only standard HTTP and HTTPS ports are supported');
  }

  const hostname = parsedUrl.hostname
    .replace(/^\[|\]$/g, '')
    .toLowerCase();

  if (!hostname || hostname.length > 253) {
    throw new Error('Invalid website hostname');
  }

  if (isBlockedHostname(hostname)) {
    throw new Error('Local and internal hostnames are not allowed');
  }

  await resolvePublicAddresses(hostname);

  parsedUrl.hash = '';

  return {
    url: parsedUrl.toString(),
    hostname,
  };
};
