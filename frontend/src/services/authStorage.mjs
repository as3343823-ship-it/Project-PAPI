const MAX_SECURE_VALUE_BYTES = 1500;

function utf8Length(character) {
  const codePoint = character.codePointAt(0) ?? 0;
  if (codePoint <= 0x7f) return 1;
  if (codePoint <= 0x7ff) return 2;
  if (codePoint <= 0xffff) return 3;
  return 4;
}

function splitValue(value) {
  const parts = [];
  let part = '';
  let bytes = 0;
  for (const character of value) {
    const size = utf8Length(character);
    if (part && bytes + size > MAX_SECURE_VALUE_BYTES) {
      parts.push(part);
      part = '';
      bytes = 0;
    }
    part += character;
    bytes += size;
  }
  if (part || parts.length === 0) parts.push(part);
  return parts;
}

function readManifest(value) {
  try {
    const manifest = JSON.parse(value);
    if (
      typeof manifest?.id === 'string' &&
      Number.isInteger(manifest.count) &&
      manifest.count > 0 &&
      manifest.count <= 100
    ) {
      return manifest;
    }
  } catch {
    // An invalid manifest is treated as an unavailable session value.
  }
  return null;
}

export function createAuthStorage(platform, secureStore, asyncStorage) {
  if (platform === 'web') return asyncStorage;

  async function getManifest(key) {
    return readManifest(await secureStore.getItemAsync(`${key}.__manifest`));
  }

  async function readSecureValue(key) {
    const manifest = await getManifest(key);
    if (!manifest) return secureStore.getItemAsync(key);
    const parts = await Promise.all(
      Array.from({ length: manifest.count }, (_, index) =>
        secureStore.getItemAsync(`${key}.__${manifest.id}.${index}`),
      ),
    );
    if (parts.some((part) => part === null)) return null;
    return parts.join('');
  }

  async function removeOldChunks(key, manifest) {
    if (!manifest) return;
    await Promise.all(
      Array.from({ length: manifest.count }, (_, index) =>
        secureStore.deleteItemAsync(`${key}.__${manifest.id}.${index}`),
      ),
    );
  }

  async function setSecureValue(key, value) {
    const previousManifest = await getManifest(key);
    const parts = splitValue(value);
    if (parts.length === 1) {
      await secureStore.setItemAsync(key, value);
      await secureStore.deleteItemAsync(`${key}.__manifest`);
      await removeOldChunks(key, previousManifest);
      return;
    }

    const id = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
    await Promise.all(
      parts.map((part, index) =>
        secureStore.setItemAsync(`${key}.__${id}.${index}`, part),
      ),
    );
    await secureStore.setItemAsync(`${key}.__manifest`, JSON.stringify({ id, count: parts.length }));
    await secureStore.deleteItemAsync(key);
    await removeOldChunks(key, previousManifest);
  }

  return {
    async getItem(key) {
      const secureValue = await readSecureValue(key);
      if (secureValue !== null) return secureValue;
      const legacyValue = await asyncStorage.getItem(key);
      if (legacyValue === null) return null;
      await setSecureValue(key, legacyValue);
      await asyncStorage.removeItem(key);
      return legacyValue;
    },
    async setItem(key, value) {
      await setSecureValue(key, value);
      await asyncStorage.removeItem(key);
    },
    async removeItem(key) {
      const manifest = await getManifest(key);
      await Promise.all([
        secureStore.deleteItemAsync(key),
        secureStore.deleteItemAsync(`${key}.__manifest`),
        removeOldChunks(key, manifest),
        asyncStorage.removeItem(key),
      ]);
    },
  };
}
