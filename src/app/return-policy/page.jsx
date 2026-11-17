import PolicyPage, { policyMetadata } from '@/components/common/PolicyPage';

export const revalidate = 300;

export const generateMetadata = () => policyMetadata('return_policy');

export default function ReturnPolicyPage() {
  return <PolicyPage field="return_policy" />;
}
