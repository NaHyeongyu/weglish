import { SegmentedControl as BaseSegmentedControl } from '../../../shared/ui';

export type DailyWordView = 'today' | 'review';

type SegmentedControlProps = {
  activeView: DailyWordView;
  onChange: (view: DailyWordView) => void;
};

const options: Array<{ label: string; value: DailyWordView }> = [
  { label: 'Today', value: 'today' },
  { label: 'Review', value: 'review' },
];

export function SegmentedControl({
  activeView,
  onChange,
}: SegmentedControlProps) {
  return (
    <BaseSegmentedControl
      onChange={onChange}
      options={options}
      value={activeView}
    />
  );
}
