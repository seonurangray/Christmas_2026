const SEGMENTS = ['1111110', '0110000', '1101101', '1111001', '0110011', '1011011', '1011111', '1110000', '1111111', '1111011'];

export function getClockDisplay(date = new Date()) {
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return { label: `${hours}:${minutes}`, digits: [...hours, ...minutes].map(digit => SEGMENTS[Number(digit)]) };
}

export function getAsciiClockRows(label) {
  const patterns = {
    '0': ['###', '# #', '# #', '# #', '###'],
    '1': ['  #', '  #', '  #', '  #', '  #'],
    '2': ['###', '  #', '###', '#  ', '###'],
    '3': ['###', '  #', '###', '  #', '###'],
    '4': ['# #', '# #', '###', '  #', '  #'],
    '5': ['###', '#  ', '###', '  #', '###'],
    '6': ['###', '#  ', '###', '# #', '###'],
    '7': ['###', '  #', '  #', '  #', '  #'],
    '8': ['###', '# #', '###', '# #', '###'],
    '9': ['###', '# #', '###', '  #', '###'],
    ':': [' ', '#', ' ', '#', ' '],
  };
  return Array.from({ length: 5 }, (_, row) => [...label].map(char => patterns[char][row]).join(' '));
}
