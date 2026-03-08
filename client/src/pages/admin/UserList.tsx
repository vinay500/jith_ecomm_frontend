import { useGetUsersQuery, useDeleteUserMutation } from '../../redux/api/authApiSlice';
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Loader2, Trash2, Shield, User, Mail, Smartphone } from 'lucide-react';
import { Badge } from "@/components/ui/badge";
import { toast } from 'react-hot-toast';

const UserList = () => {
    const { data: usersResponse, isLoading, error, refetch } = useGetUsersQuery({});
    const [deleteUser, { isLoading: isDeleting }] = useDeleteUserMutation();

    const users = usersResponse?.data;

    const deleteHandler = async (id: string) => {
        if (window.confirm('Are you sure you want to delete this user?')) {
            try {
                await deleteUser(id).unwrap();
                refetch();
                toast.success('User deleted');
            } catch (err: any) {
                toast.error(err?.data?.error || err.error);
            }
        }
    };

    if (isLoading) return <div className="flex justify-center py-20"><Loader2 className="animate-spin text-[#E6CC00]" size={48} /></div>;

    return (
        <div className='container mx-auto py-12 px-4'>
            <div className='flex items-center justify-between mb-8 text-[#E6CC00]'>
                <div className='flex items-center space-x-4'>
                    <div className='p-3 bg-yellow-50 rounded-2xl'>
                        <Shield size={32} />
                    </div>
                    <div>
                        <h1 className='text-3xl font-black text-black'>User Management</h1>
                        <p className='text-gray-500 font-medium'>Manage system users and their roles</p>
                    </div>
                </div>
            </div>

            <div className='bg-white rounded-[32px] shadow-xl border overflow-hidden'>
                <Table>
                    <TableHeader className='bg-slate-50'>
                        <TableRow>
                            <TableHead className='font-black'>ID</TableHead>
                            <TableHead className='font-black'>NAME</TableHead>
                            <TableHead className='font-black'>EMAIL</TableHead>
                            <TableHead className='font-black'>MOBILE</TableHead>
                            <TableHead className='font-black'>ROLE</TableHead>
                            <TableHead className='font-black text-center'>ACTIONS</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {users?.map((user: any) => (
                            <TableRow key={user._id} className='hover:bg-slate-50/50 transition-colors'>
                                <TableCell className='font-mono text-[10px] text-gray-400'>{user._id}</TableCell>
                                <TableCell>
                                    <div className='flex items-center gap-2'>
                                        <div className='w-8 h-8 bg-slate-100 rounded-full flex items-center justify-center'>
                                            <User size={14} className='text-gray-500' />
                                        </div>
                                        <span className='font-bold'>{user.name}</span>
                                    </div>
                                </TableCell>
                                <TableCell>
                                    <div className='flex items-center gap-2 text-gray-500'>
                                        <Mail size={14} />
                                        <span className='text-sm'>{user.email}</span>
                                    </div>
                                </TableCell>
                                <TableCell>
                                    <div className='flex items-center gap-2 text-gray-500'>
                                        <Smartphone size={14} />
                                        <span className='text-sm'>{user.mobile || 'N/A'}</span>
                                    </div>
                                </TableCell>
                                <TableCell>
                                    <Badge variant={user.role === 'admin' ? 'default' : 'outline'} className={user.role === 'admin' ? 'bg-[#E6CC00] text-black border-none' : 'capitalize'}>
                                        {user.role}
                                    </Badge>
                                </TableCell>
                                <TableCell className='text-center'>
                                    <Button
                                        variant='ghost'
                                        size='icon'
                                        onClick={() => deleteHandler(user._id)}
                                        disabled={user.role === 'admin' || isDeleting}
                                        className='text-red-400 hover:text-red-600 hover:bg-red-50 rounded-xl'
                                    >
                                        <Trash2 size={18} />
                                    </Button>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>
        </div>
    );
};

export default UserList;
