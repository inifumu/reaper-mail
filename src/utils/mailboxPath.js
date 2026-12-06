export function parseMailboxPath(pathname) {
  let decoded = "";
  try {
    decoded = decodeURIComponent(pathname.replace(/^\//, ""));
  } catch {
    return null;
  }
  const separator = decoded.lastIndexOf("@");
  if (separator <= 0 || separator === decoded.length - 1) return null;
  const username = decoded.slice(0, separator);
  const domain = decoded.slice(separator + 1);
  if (!/^[a-z0-9._-]+$/i.test(username) || !/^[a-z0-9.-]+$/i.test(domain)) {
    return null;
  }
  return { username, domain, address: `${username}@${domain}` };
}

export function mailboxPath(address) {
  return `/${encodeURIComponent(address)}`;
}
