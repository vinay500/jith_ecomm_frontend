import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useProfileMutation } from '../../redux/api/authApiSlice';
import { setCredentials } from '../../redux/slices/authSlice';
import { RootState } from '../../redux/store';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { User, Mail, Smartphone, Lock, Loader2, Save } from 'lucide-react';
import { toast } from 'react-hot-toast';

const Profile = () => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [mobile, setMobile] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    const { userInfo } = useSelector((state: RootState) => state.auth);
    const [updateProfile, { isLoading: isUpdating }] = useProfileMutation();
    const dispatch = useDispatch();

    useEffect(() => {
        if (userInfo) {
            setName(userInfo.name);
            setEmail(userInfo.email);
            setMobile(userInfo.mobile || '');
        }
    }, [userInfo]);

    const submitHandler = async (e: React.FormEvent) => {
        e.preventDefault();
        if (password !== confirmPassword) {
            toast.error('Passwords do not match');
            return;
        }

        try {
            const res = await updateProfile({
                name,
                email,
                mobile,
                password,
            }).unwrap();
            dispatch(setCredentials({ ...res.user, token: userInfo.token }));
            toast.success('Profile updated successfully');
            setPassword('');
            setConfirmPassword('');
        } catch (err: any) {
            toast.error(err?.data?.error || err.error);
        }
    };

    return (
        <div className='container mx-auto py-12 px-4'>
            <div className='max-w-2xl mx-auto'>
                <div className='flex items-center space-x-4 mb-8 text-[#E6CC00]'>
                    <div className='p-3 bg-yellow-50 rounded-2xl'>
                        <User size={32} />
                    </div>
                    <div>
                        <h1 className='text-3xl font-black text-black'>My Profile</h1>
                        <p className='text-gray-500 font-medium'>Update your personal information and security settings</p>
                    </div>
                </div>

                <Card className='border-none shadow-2xl rounded-[32px] overflow-hidden'>
                    <div className='bg-black text-white p-6'>
                        <h2 className='text-xl font-black tracking-wider uppercase'>Settings</h2>
                    </div>
                    <CardContent className='p-8'>
                        <form onSubmit={submitHandler} className='space-y-6'>
                            <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
                                <div className='space-y-2'>
                                    <Label className='font-bold flex items-center gap-2'><User size={14} /> Full Name</Label>
                                    <Input
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        className='rounded-xl bg-slate-50 border-none focus-visible:ring-[#E6CC00]'
                                    />
                                </div>
                                <div className='space-y-2'>
                                    <Label className='font-bold flex items-center gap-2'><Mail size={14} /> Email Address</Label>
                                    <Input
                                        type='email'
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        className='rounded-xl bg-slate-50 border-none focus-visible:ring-[#E6CC00]'
                                    />
                                </div>
                                <div className='space-y-2'>
                                    <Label className='font-bold flex items-center gap-2'><Smartphone size={14} /> Mobile Number</Label>
                                    <Input
                                        value={mobile}
                                        onChange={(e) => setMobile(e.target.value)}
                                        className='rounded-xl bg-slate-50 border-none focus-visible:ring-[#E6CC00]'
                                    />
                                </div>
                            </div>

                            <div className='pt-4 border-t border-slate-100'>
                                <h3 className='text-sm font-black text-gray-400 uppercase tracking-widest mb-4 flex items-center gap-2'>
                                    <Lock size={14} /> Security (Leave blank to keep current)
                                </h3>
                                <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
                                    <div className='space-y-2'>
                                        <Label className='font-bold'>New Password</Label>
                                        <Input
                                            type='password'
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                            className='rounded-xl bg-slate-50 border-none focus-visible:ring-[#E6CC00]'
                                        />
                                    </div>
                                    <div className='space-y-2'>
                                        <Label className='font-bold'>Confirm Password</Label>
                                        <Input
                                            type='password'
                                            value={confirmPassword}
                                            onChange={(e) => setConfirmPassword(e.target.value)}
                                            className='rounded-xl bg-slate-50 border-none focus-visible:ring-[#E6CC00]'
                                        />
                                    </div>
                                </div>
                            </div>

                            <Button
                                type='submit'
                                disabled={isUpdating}
                                className='w-full h-14 bg-[#E6CC00] text-black font-black text-lg rounded-xl hover:bg-[#d4bd00] shadow-xl shadow-yellow-100 transition-all active:scale-95'
                            >
                                {isUpdating ? <Loader2 className='animate-spin mr-2' /> : <Save className='mr-2' size={20} />}
                                UPDATE PROFILE
                            </Button>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
};

export default Profile;
