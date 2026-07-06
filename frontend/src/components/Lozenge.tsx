export type LozengeAppearance = 'default' | 'success' | 'inprogress' | 'warning' | 'removed' | 'discovery';

function inferAppearance(value: string): LozengeAppearance {
  const v = value.toLowerCase();
  if (['open', 'active', 'hired', 'passed', 'hire', 'stronghire'].includes(v)) return 'success';
  if (['screening', 'technicalinterview', 'scheduled', 'applied'].includes(v)) return 'inprogress';
  if (['paused', 'needsdiscussion', 'leanhire'].includes(v)) return 'warning';
  if (['closed', 'rejected', 'archived', 'withdrawn', 'cancelled', 'failed', 'nohire', 'leannohire', 'noshow'].includes(v)) return 'removed';
  if (['new', 'offer', 'finalinterview'].includes(v)) return 'discovery';
  return 'default';
}

export function Lozenge({ children, appearance }: { children: string | number; appearance?: LozengeAppearance }) {
  const value = String(children);
  const finalAppearance = appearance ?? inferAppearance(value);
  return <span className={`rf-lozenge rf-lozenge-${finalAppearance}`}>{value}</span>;
}
export const StatusLozenge = Lozenge;
