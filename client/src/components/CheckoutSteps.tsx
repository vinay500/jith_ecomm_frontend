import { Link } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';

interface CheckoutStepsProps {
    step1?: boolean;
    step2?: boolean;
    step3?: boolean;
    step4?: boolean;
}

const CheckoutSteps = ({ step1, step2, step3, step4 }: CheckoutStepsProps) => {
    return (
        <div className='flex justify-center items-center mb-10 space-x-4 md:space-x-8'>
            <StepLink to='/login' label='Sign In' active={step1} />
            <div className={`h-[2px] w-8 md:w-16 ${step2 ? 'bg-[#E6CC00]' : 'bg-gray-200'}`} />
            <StepLink to='/shipping' label='Shipping' active={step2} />
            <div className={`h-[2px] w-8 md:w-16 ${step3 ? 'bg-[#E6CC00]' : 'bg-gray-200'}`} />
            <StepLink to='/payment' label='Payment' active={step3} />
            <div className={`h-[2px] w-8 md:w-16 ${step4 ? 'bg-[#E6CC00]' : 'bg-gray-200'}`} />
            <StepLink to='/placeorder' label='Order' active={step4} />
        </div>
    );
};

const StepLink = ({ to, label, active }: { to: string; label: string; active?: boolean }) => (
    <div className='flex flex-col items-center'>
        {active ? (
            <Link to={to} className='flex flex-col items-center'>
                <div className='w-8 h-8 rounded-full bg-[#E6CC00] flex items-center justify-center text-black mb-1'>
                    <CheckCircle2 size={18} />
                </div>
                <span className='text-xs md:text-sm font-bold text-[#E6CC00]'>{label}</span>
            </Link>
        ) : (
            <div className='flex flex-col items-center opacity-40 cursor-not-allowed'>
                <div className='w-8 h-8 rounded-full bg-gray-300 flex items-center justify-center text-gray-500 mb-1'>
                    <div className='w-3 h-3 rounded-full bg-gray-400' />
                </div>
                <span className='text-xs md:text-sm font-medium text-gray-500'>{label}</span>
            </div>
        )}
    </div>
);

export default CheckoutSteps;
