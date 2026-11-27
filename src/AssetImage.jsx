const dimensions = {
  chillies: [1800, 2700], crunch: [1800, 2700], dumplings: [1800, 2700],
  'fried-rice': [1800, 1040], frying: [1800, 2250], 'garlic-noodles': [1800, 2700],
  garlic: [1800, 1200], 'glass-jar': [1200, 1500], 'green-chillies': [1800, 1200],
  'jar-fill': [1200, 1800], 'noodle-lift': [1800, 3199], 'noodle-night': [1800, 2700],
  sesame: [1800, 1200],
};

export function AssetImage({ src, ...props }) {
  const name = src.split('/').at(-1).replace(/\.[^.]+$/, '');
  const [width, height] = dimensions[name] ?? [800, 800];
  return <img src={src} width={width} height={height} {...props} />;
}
