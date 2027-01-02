import { View } from 'react-native';
import { SvgXml } from 'react-native-svg';
import type { OccurrenceStatus } from '../domain/models';
import { statusSvg, statusIconSize } from '../theme/habitStatus';
import { colors } from '../theme';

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
        optional && !task && status === 'pending'
          ? 'suggested-priority'
          : task && overdue && status === 'pending'
            ? 'overdue-task-status'
            : 'result-icon'
      }
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <SvgXml
        xml={statusSvg(status, {
          optional,
          task,
          overdue,
          background: colors.panel,
        })}
        width={statusIconSize(27)}
        height={statusIconSize(27)}
      />
    </View>
  );
}
