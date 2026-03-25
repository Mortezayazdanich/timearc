import ClockFace from '@/components/ClockFace/ClockFace';
import TimerControls from '@/components/TimerControls/TimerControls';
import ProjectPicker from '@/components/ProjectPicker/ProjectPicker';
import styles from './HomePage.module.css';

export default function HomePage() {
  return (
    <div className={styles.wrap}>
      <ClockFace />
      <TimerControls />
      <ProjectPicker />
    </div>
  );
}
