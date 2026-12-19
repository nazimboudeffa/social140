// Estimations par enregistrement, avec une approximation des index MongoDB.
const BYTES_PER_MESSAGE = 500;
const BYTES_PER_PROFILE = 1024;
const BYTES_PER_LIKE = 150;

export function estimateDbSize(counts: { profiles: number; messages: number; likes: number }) {
  const profiles = counts.profiles * BYTES_PER_PROFILE;
  const messages = counts.messages * BYTES_PER_MESSAGE;
  const likes = counts.likes * BYTES_PER_LIKE;
  return { profiles, messages, likes, total: profiles + messages + likes };
}

export function formatSize(bytes: number): string {
  if (bytes < 1024) return `${Math.round(bytes)} o`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} Ko`;
  if (bytes < 1024 * 1024 * 1024) {
    const mo = bytes / (1024 * 1024);
    return `${mo < 10 ? mo.toFixed(1).replace(".", ",") : Math.round(mo)} Mo`;
  }
  const go = bytes / (1024 * 1024 * 1024);
  return `${go < 10 ? go.toFixed(1).replace(".", ",") : Math.round(go)} Go`;
}
