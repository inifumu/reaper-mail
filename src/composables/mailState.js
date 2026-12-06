export function createRequestGate() {
  let version = 0;
  return {
    next() {
      version += 1;
      return version;
    },
    invalidate() {
      version += 1;
    },
    isCurrent(token) {
      return token === version;
    },
  };
}

export function shouldAutoSync({ address, detailOpen, modalOpen }) {
  return Boolean(address) && !detailOpen && !modalOpen;
}
