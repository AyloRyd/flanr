/** The flag emoji of a country from its ISO 3166-1 alpha-2 code; empty for anything else. */
export function flagEmoji(countryCode: string): string {
  if (!/^[A-Za-z]{2}$/.test(countryCode)) return '';
  const regionalIndicatorA = 0x1f1e6;
  return String.fromCodePoint(
    ...[...countryCode.toUpperCase()].map(
      (letter) => regionalIndicatorA + letter.charCodeAt(0) - 65,
    ),
  );
}
