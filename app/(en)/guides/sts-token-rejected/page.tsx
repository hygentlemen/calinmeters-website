import { CalinVideo } from '@/components/guides/CalinVideo';
import { ElectricityWatchPage, watchMetadata } from '@/components/guides/ElectricityWatchPage';

export const metadata = watchMetadata('rejected');

export default function RejectedTokenPage() {
  return (
    <ElectricityWatchPage id="rejected">
      <CalinVideo id="rejected" watchPage />
    </ElectricityWatchPage>
  );
}
