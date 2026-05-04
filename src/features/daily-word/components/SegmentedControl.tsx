import { SegmentedControl as BaseSegmentedControl } from '../../../shared/ui';

export type DailyWordView = 'today' | 'review' | 'myPage';

type SegmentedControlProps = {
  activeView: DailyWordView;
  onChange: (view: DailyWordView) => void;
};

const options: Array<{ label: string; value: DailyWordView }> = [
  { label: '투데이', value: 'today' },
  { label: '리뷰', value: 'review' },
  { label: '마이페이지', value: 'myPage' },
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
