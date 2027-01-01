import { View } from 'react-native';
import { SvgXml } from 'react-native-svg';
import type { OccurrenceStatus } from '../domain/models';
import { statusSvg } from '../theme/habitStatus';

export function ResultIcon({
  status,
  optional = false,
  task = false,
  overdue = false,
}: {
  status: OccurrenceStatus;
  optional?: boolean;
  task?: boolean;
  overdue?: boolean;
}) {
  return (
    <View
      testID={
        optional && status === 'pending' ? 'suggested-priority' : 'result-icon'
      }
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <SvgXml
        xml={statusSvg(status, { optional, task, overdue })}
        width={27}
        height={27}
      />
    </View>
  );
}
