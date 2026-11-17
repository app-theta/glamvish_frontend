import PolicyPage, { policyMetadata } from '@/components/common/PolicyPage';

export const revalidate = 300;

export const generateMetadata = () => policyMetadata('refund_policy');

export default function RefundPolicyPage() {
  return <PolicyPage field="refund_policy" />;
}
