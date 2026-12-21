import { ElectricityWatchPage, watchMetadata } from '@/components/guides/ElectricityWatchPage';

export const metadata = watchMetadata('topup');

export default function Ca168TopUpPage() {
  return <ElectricityWatchPage id="topup" />;
}
