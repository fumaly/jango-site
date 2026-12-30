export interface TextTypeProps {
  text: string;
  className?: string;
  typingSpeed?: number;
  cursorCharacter?: string;
  startOnVisible?: boolean;
  threshold?: number;
}

/**
 * Port of the marketing `TextType` typewriter. The full text renders on the
 * server (readable without JavaScript); once visible, the controller retypes
 * it character by character with a blinking cursor.
 */
export function TextType({
  text,
  className = '',
  typingSpeed = 50,
  cursorCharacter = '|',
  startOnVisible = false,
  threshold = 0.5,
}: TextTypeProps) {
  return (
    <span
      data-anim="type"
      data-text={text}
      data-speed={String(typingSpeed)}
      data-visible={startOnVisible ? '1' : '0'}
      data-threshold={String(threshold)}
      class={`inline-block whitespace-pre-wrap tracking-tight ${className}`}
    >
      <span class="ttype-text inline">{text}</span>
      <span class="typing-cursor ml-1 inline-block" aria-hidden="true">
        {cursorCharacter}
      </span>
    </span>
  );
}
