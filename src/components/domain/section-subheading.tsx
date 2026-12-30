import { TextType } from '../animations/text-type';
import { childrenToText } from '../../lib/children';

export function SectionSubheading({
  children,
  typingSpeed,
}: {
  children: unknown;
  typingSpeed?: number;
}) {
  const text = childrenToText(children);
  const speed = typingSpeed ?? (text.length > 0 ? 1000 / text.length : 100);
  return (
    <h4 class="font-mono text-xs uppercase tracking-widest opacity-70 mb-4 font-light">
      <TextType
        text={`{ ${text} }`}
        typingSpeed={Math.max(speed, 18)}
        cursorCharacter="_"
        startOnVisible
      />
    </h4>
  );
}
