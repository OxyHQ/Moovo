import { View } from 'react-native';
import { Link } from 'expo-router';
import { Text } from '@oxy.so/bloom/typography';
import { Logo } from '@moovo/app-shell/components/Logo';
import i18n from '@/lib/i18n';
import { MENTION_LABEL, MENTION_URL, OXY_URL } from '@/lib/seo/ecosystem';

export function Footer() {
  return (
    <View className="mt-8 gap-3 border-t border-border px-6 py-8">
      <View className="flex-row items-center gap-2">
        <Logo size={20} />
        <Text variant="body-semibold">Moovo</Text>
      </View>
      <View className="flex-row flex-wrap gap-x-4 gap-y-1">
        <Link href={MENTION_URL} asChild>
          <Text variant="caption-1-regular" className="text-muted-foreground underline">
            {MENTION_LABEL}
          </Text>
        </Link>
        <Link href={OXY_URL} asChild>
          <Text variant="caption-1-regular" className="text-muted-foreground underline">
            {i18n.t('footer.builtByOxy')}
          </Text>
        </Link>
      </View>
      <Text variant="caption-1-regular" className="text-muted-foreground">
        © {new Date().getFullYear()} Moovo
      </Text>
    </View>
  );
}
