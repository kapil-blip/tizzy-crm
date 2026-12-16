declare module '*.svg' {
  import React from 'react';
  import { SvgProps } from 'react-native-svg';

  const content: React.FC<SvgProps>;
  export default content;
}

// declare module 'react-native-razorpay' {
//   const RazorpayCheckout: {
//     open: (options: Record<string, unknown>) => Promise<{
//       razorpay_payment_id: string;
//       razorpay_order_id: string;
//       razorpay_signature: string;
//     }>;
//   };
//   export default RazorpayCheckout;
// }
