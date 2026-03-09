import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { saveShippingAddress } from '../redux/slices/cartSlice';
import { RootState } from '../redux/store';
import CheckoutSteps from '../components/CheckoutSteps';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MapPin } from 'lucide-react';

const Shipping = () => {
    const cart = useSelector((state: RootState) => state.cart);
    const { shippingAddress } = cart;

    const [address, setAddress] = useState(shippingAddress.address || '');
    const [city, setCity] = useState(shippingAddress.city || '');
    const [postalCode, setPostalCode] = useState(shippingAddress.postalCode || '');
    const [country, setCountry] = useState(shippingAddress.country || 'India');
    const [mobile, setMobile] = useState(shippingAddress.mobile || '');

    const dispatch = useDispatch();
    const navigate = useNavigate();

    const submitHandler = (e: React.FormEvent) => {
        e.preventDefault();
        dispatch(saveShippingAddress({ address, city, postalCode, country, mobile }));
        navigate('/payment');
    };

    return (
        <div className='container mx-auto py-12 px-4'>
            <CheckoutSteps step1 step2 />
            <div className='max-w-2xl mx-auto'>
                <Card className="shadow-lg border-t-4 border-t-[#E6CC00]">
                    <CardHeader className='flex flex-row items-center space-x-2'>
                        <MapPin className='text-[#E6CC00]' />
                        <CardTitle className="text-2xl font-bold">Shipping Address</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={submitHandler} className='space-y-6'>
                            <div className='space-y-2'>
                                <Label htmlFor='address'>Address</Label>
                                <Input
                                    id='address'
                                    placeholder='Enter street address'
                                    value={address}
                                    required
                                    onChange={(e) => setAddress(e.target.value)}
                                    className="focus-visible:ring-[#E6CC00]"
                                />
                            </div>

                            <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                                <div className='space-y-2'>
                                    <Label htmlFor='city'>City</Label>
                                    <Input
                                        id='city'
                                        placeholder='Enter city'
                                        value={city}
                                        required
                                        onChange={(e) => setCity(e.target.value)}
                                        className="focus-visible:ring-[#E6CC00]"
                                    />
                                </div>
                                <div className='space-y-2'>
                                    <Label htmlFor='postalCode'>Postal Code</Label>
                                    <Input
                                        id='postalCode'
                                        placeholder='Enter postal code'
                                        value={postalCode}
                                        required
                                        onChange={(e) => setPostalCode(e.target.value)}
                                        className="focus-visible:ring-[#E6CC00]"
                                    />
                                </div>
                            </div>

                            <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                                <div className='space-y-2'>
                                    <Label htmlFor='mobile'>Mobile Number</Label>
                                    <Input
                                        id='mobile'
                                        placeholder='10-digit mobile number'
                                        value={mobile}
                                        required
                                        onChange={(e) => setMobile(e.target.value)}
                                        className="focus-visible:ring-[#E6CC00]"
                                    />
                                </div>
                                <div className='space-y-2'>
                                    <Label htmlFor='country'>Country</Label>
                                    <Input
                                        id='country'
                                        placeholder='Enter country'
                                        value={country}
                                        required
                                        onChange={(e) => setCountry(e.target.value)}
                                        className="focus-visible:ring-[#E6CC00]"
                                    />
                                </div>
                            </div>

                            <Button
                                type='submit'
                                className='w-full bg-[#E6CC00] hover:bg-[#d4bd00] text-black font-bold py-6 text-lg mt-4'
                            >
                                Continue to Payment
                            </Button>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
};

export default Shipping;
