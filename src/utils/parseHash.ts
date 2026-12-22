import { useRoute } from 'vue-router';

// Parses hash from current route and returns an object with key-value pairs like query parameters
export default function parseHash() {
  const route = useRoute();
  const hashContent = route.hash.slice(1).split('&');
  const result: Record<string, string> = {};
  hashContent.forEach((item) => {
    const [key, value] = item.split('=');
    if (key && value) result[key] = value;
  });
  return result;
}
