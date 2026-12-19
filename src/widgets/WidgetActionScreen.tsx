import { Redirect } from 'expo-router';
// Retired checklist links from older launcher views only open the app.
export function WidgetActionScreen() {
  return <Redirect href="/" />;
}
