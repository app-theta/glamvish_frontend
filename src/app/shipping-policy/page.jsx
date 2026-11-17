import PolicyPage, { policyMetadata } from '@/components/common/PolicyPage';

export const revalidate = 300;

export const generateMetadata = () => policyMetadata('shipping_policy');

export default function ShippingPolicyPage() {
  return <PolicyPage field="shipping_policy" />;
}
