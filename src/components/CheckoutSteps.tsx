import { Link } from 'react-router-dom';
import { Check } from 'lucide-react';

interface CheckoutStepsProps {
  currentStep: 1 | 2 | 3 | 4;
}

const steps = [
  { num: 1, label: 'Login', path: '/login' },
  { num: 2, label: 'Shipping', path: '/shipping' },
  { num: 3, label: 'Payment', path: '/payment' },
  { num: 4, label: 'Place Order', path: '/placeorder' },
];

const CheckoutSteps = ({ currentStep }: CheckoutStepsProps) => (
  <div className="flex items-center justify-center gap-2 md:gap-4 mb-8">
    {steps.map((step, i) => (
      <div key={step.num} className="flex items-center gap-2 md:gap-4">
        <div className="flex flex-col items-center">
          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-colors ${
            step.num < currentStep
              ? 'bg-brand text-primary-foreground'
              : step.num === currentStep
              ? 'bg-brand text-primary-foreground ring-4 ring-brand/20'
              : 'bg-muted text-muted-foreground'
          }`}>
            {step.num < currentStep ? <Check className="h-4 w-4" /> : step.num}
          </div>
          {step.num <= currentStep ? (
            <Link to={step.path} className="text-[10px] md:text-xs font-semibold mt-1 text-brand">{step.label}</Link>
          ) : (
            <span className="text-[10px] md:text-xs mt-1 text-muted-foreground">{step.label}</span>
          )}
        </div>
        {i < steps.length - 1 && (
          <div className={`h-0.5 w-6 md:w-12 ${step.num < currentStep ? 'bg-brand' : 'bg-muted'}`} />
        )}
      </div>
    ))}
  </div>
);

export default CheckoutSteps;
