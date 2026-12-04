import { Alert, Linking } from 'react-native';

export type CambridgeDictionaryEdition = 'english-turkish' | 'english';

const toCambridgeSlug = (rawWord: string): string =>
  rawWord
    .trim()
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-');

export const getCambridgeDictionaryUrl = (
  word: string,
  edition: CambridgeDictionaryEdition = 'english-turkish'
): string => {
  const clean = word.trim();
  if (!clean) {
    return edition === 'english-turkish'
      ? 'https://dictionary.cambridge.org/dictionary/english-turkish/'
      : 'https://dictionary.cambridge.org/dictionary/english/';
  }

  const slug = toCambridgeSlug(clean);
  if (!clean.includes(' ') && slug.length > 0) {
    return `https://dictionary.cambridge.org/dictionary/${edition}/${encodeURIComponent(
      slug
    )}`;
  }

  return `https://dictionary.cambridge.org/search/${edition}/direct/?q=${encodeURIComponent(
    clean
  )}`;
};

export const openCambridgeDictionary = async (
  word: string,
  edition: CambridgeDictionaryEdition = 'english-turkish'
): Promise<void> => {
  const url = getCambridgeDictionaryUrl(word, edition);
  try {
    const supported = await Linking.canOpenURL(url);
    if (supported) {
      await Linking.openURL(url);
    } else {
      Alert.alert(
        'Bağlantı Açılamadı',
        `Cambridge Dictionary bağlantısı açılamadı: ${url}`
      );
    }
  } catch {
    Alert.alert(
      'Bağlantı Hatası',
      'Cambridge Dictionary sayfası açılırken bir sorun oluştu.'
    );
  }
};
