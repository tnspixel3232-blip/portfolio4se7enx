import type { Shot } from '../../data/projects';
import { Figure } from '../ui';

export default function Gallery({
  shots,
  layout = 'mixed',
}: {
  shots: Shot[];
  layout?: 'mixed' | 'half' | 'full' | 'feature';
}) {
  return (
    <div className="gallery">
      {shots.map((shot, index) => {
        let className = '';
        if (layout === 'mixed') {
          if (shot.wide || index === 0) className = 'is-wide';
          else if (index === 1) className = 'is-third';
          else if (index === 2) className = 'is-third';
          else if (index === 3) className = 'is-third';
        }
        if (layout === 'half') className = '';
        if (layout === 'full') className = 'is-wide';
        if (layout === 'feature') className = index === 0 ? 'is-wide' : '';
        return <Figure key={shot.src} shot={shot} shots={shots} index={index} className={className} />;
      })}
    </div>
  );
}
