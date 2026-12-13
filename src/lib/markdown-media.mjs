export default function mediaPaths(base) {
  const prefix = base.replace(/\/$/, '');
  function visit(node) {
    const property = node.tagName === 'img' ? 'src' : node.tagName === 'a' ? 'href' : undefined;
    if (property && typeof node.properties?.[property] === 'string' && node.properties[property].startsWith('/media/')) {
      node.properties[property] = prefix + node.properties[property];
    }
    if (node.tagName === 'img' && node.properties) {
      node.properties.loading = 'lazy';
      node.properties.decoding = 'async';
    }
    node.children?.forEach(visit);
  }
  return visit;
}
