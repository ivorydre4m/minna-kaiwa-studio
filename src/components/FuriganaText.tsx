import React from 'react';

/**
 * Strips inline furigana readings like 日本(にほん) or 勉強（べんきょう）
 * before sending Japanese text to TTS so words are not spoken twice.
 */
export function stripFurigana(text: string): string {
  if (!text) return '';
  return text.replace(
    /([0-9０-９]*[\u4E00-\u9FFF\u3400-\u4DBF々ヶ]+)[(（]([ぁ-んァ-ンー]+)[)）]/g,
    '$1'
  );
}

interface FuriganaTextProps {
  text: string;
  showFurigana?: boolean;
  className?: string;
}

/**
 * Parses Japanese text containing inline furigana annotations like:
 *   日本語(にほんご)を勉強(べんきょう)します
 * and renders authentic HTML <ruby>日本<rt>にほん</rt></ruby> furigana.
 */
export const FuriganaText: React.FC<FuriganaTextProps> = ({
  text,
  showFurigana = true,
  className = '',
}) => {
  if (!text) return null;

  const regex = /([0-9０-９]*[\u4E00-\u9FFF\u3400-\u4DBF々ヶ]+)[(（]([ぁ-んァ-ンー]+)[)）]/g;
  const nodes: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let key = 0;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(<React.Fragment key={key++}>{text.slice(lastIndex, match.index)}</React.Fragment>);
    }
    const kanji = match[1];
    const reading = match[2];

    if (showFurigana) {
      nodes.push(
        <ruby key={key++} className="ruby-align">
          {kanji}
          <rp>(</rp>
          <rt className="text-[0.62em] font-normal text-[#C83E37] select-none leading-none">
            {reading}
          </rt>
          <rp>)</rp>
        </ruby>
      );
    } else {
      nodes.push(<React.Fragment key={key++}>{kanji}</React.Fragment>);
    }

    lastIndex = regex.lastIndex;
  }

  if (lastIndex < text.length) {
    nodes.push(<React.Fragment key={key++}>{text.slice(lastIndex)}</React.Fragment>);
  }

  return <span className={`font-jp leading-[1.9] ${className}`}>{nodes}</span>;
};
