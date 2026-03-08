import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { savePaymentMethod } from '../redux/slices/cartSlice';
import { RootState } from '../redux/store';
import CheckoutSteps from '../components/CheckoutSteps';
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CreditCard, Wallet } from 'lucide-react';

const Payment = () => {
    const navigate = useNavigate();
    const cart = useSelector((state: RootState) => state.cart);
    const { shippingAddress } = cart;

    useEffect(() => {
        if (!shippingAddress.address) {
            navigate('/shipping');
        }
    }, [navigate, shippingAddress]);

    const [paymentMethod, setPaymentMethod] = useState('Razorpay');

    const dispatch = useDispatch();

    const submitHandler = (e: React.FormEvent) => {
        e.preventDefault();
        dispatch(savePaymentMethod(paymentMethod));
        navigate('/placeorder');
    };

    return (
        <div className='container mx-auto py-12 px-4'>
            <CheckoutSteps step1 step2 step3 />
            <div className='max-w-xl mx-auto'>
                <Card className="shadow-lg border-t-4 border-t-[#E6CC00]">
                    <CardHeader>
                        <CardTitle className="text-2xl font-bold">Payment Method</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={submitHandler} className='space-y-8'>
                            <RadioGroup
                                defaultValue={paymentMethod}
                                onValueChange={(value) => setPaymentMethod(value)}
                                className="space-y-4"
                            >
                                <div className={`flex items-center space-x-3 space-y-0 p-4 rounded-lg border-2 transition-all cursor-pointer ${paymentMethod === 'Razorpay' ? 'border-[#E6CC00] bg-yellow-50/50' : 'border-gray-100 hover:border-gray-200'}`}>
                                    <RadioGroupItem value="Razorpay" id="Razorpay" className="text-[#E6CC00]" />
                                    <Label htmlFor="Razorpay" className="flex items-center space-x-3 cursor-pointer w-full text-lg font-medium">
                                        <Wallet className="text-[#E6CC00]" size={24} />
                                        <span>Razorpay (Online Payment)</span>
                                    </Label>
                                </div>

                                <div className={`flex items-center space-x-3 space-y-0 p-4 rounded-lg border-2 transition-all cursor-pointer ${paymentMethod === 'COD' ? 'border-[#E6CC00] bg-yellow-50/50' : 'border-gray-100 hover:border-gray-200'}`}>
                                    <RadioGroupItem value="COD" id="COD" className="text-[#E6CC00]" />
                                    <Label htmlFor="COD" className="flex items-center space-x-3 cursor-pointer w-full text-lg font-medium">
                                        <CreditCard className="text-[#E6CC00]" size={24} />
                                        <span>Cash on Delivery (COD)</span>
                                    </Label>
                                </div>
                            </RadioGroup>

                            <Button
                                type='submit'
                                className='w-full bg-[#E6CC00] hover:bg-[#d4bd00] text-black font-bold py-6 text-lg'
                            >
                                Continue to Order Review
                            </Button>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
};

export default Payment;
