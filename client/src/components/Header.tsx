import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../redux/store';
import { useLogoutMutation } from '../redux/api/authApiSlice';
import { logout as localLogout } from '../redux/slices/authSlice';
import { toast } from 'react-hot-toast';
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import { ShoppingCart, User, LogOut, LayoutDashboard, Truck, Package, Settings, Search, Loader2 } from 'lucide-react';
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { useGetProductsQuery } from '../redux/api/productApiSlice';

const Header = () => {
    const [keyword, setKeyword] = useState('');
    const [showSuggestions, setShowSuggestions] = useState(false);

    const { data: productsResponse, isLoading: isLoadingSearch } = useGetProductsQuery({
        keyword,
        limit: 5
    }, {
        skip: keyword.length < 2
    });

    const suggestions = productsResponse?.data || [];
    const { userInfo } = useSelector((state: RootState) => state.auth);
    const { cartItems } = useSelector((state: RootState) => state.cart);
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const [logoutApiCall] = useLogoutMutation();

    const logoutHandler = async () => {
        try {
            await logoutApiCall({}).unwrap();
            dispatch(localLogout());
            toast.success('Logged out successfully');
            navigate('/login');
        } catch (err: any) {
            toast.error(err?.data?.error || 'Logout failed');
        }
    };

    return (
        <header className="sticky top-0 z-50 w-full bg-white border-b border-gray-100 shadow-sm">
            <div className="container mx-auto px-4 h-20 flex items-center justify-between gap-4">
                {/* Logo */}
                <Link to="/" className="flex items-center space-x-2 hover:opacity-80 transition-all shrink-0">
                    <div className="w-10 h-10 bg-[#E6CC00] rounded-xl flex items-center justify-center text-black font-black text-2xl shadow-sm">NC</div>
                    <span className="text-xl font-bold tracking-tight hidden sm:inline-block">
                        Tech<span className="text-[#E6CC00]">vastra</span>
                    </span>
                </Link>

                {/* Search Bar */}
                <div className="hidden md:flex flex-1 max-w-xl relative group">
                    <form
                        onSubmit={(e) => { e.preventDefault(); navigate(`/?keyword=${keyword}`); setShowSuggestions(false); }}
                        className='w-full'
                    >
                        <Input
                            placeholder="Search for earphones, massagers and more..."
                            className="w-full bg-slate-50 border-none focus-visible:ring-[#E6CC00] pr-10 h-10 rounded-xl"
                            value={keyword}
                            onChange={(e) => { setKeyword(e.target.value); setShowSuggestions(true); }}
                            onFocus={() => setShowSuggestions(true)}
                            onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                        />
                        <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    </form>

                    {/* Autocomplete Suggestions */}
                    {showSuggestions && keyword.length >= 2 && (
                        <div className='absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200'>
                            {isLoadingSearch ? (
                                <div className='p-4 flex items-center justify-center'><Loader2 className='animate-spin text-[#E6CC00]' size={20} /></div>
                            ) : suggestions.length > 0 ? (
                                <div className='py-2'>
                                    {suggestions.map((p: any) => (
                                        <div
                                            key={p._id}
                                            onClick={() => navigate(`/product/${p._id}`)}
                                            className='px-4 py-3 hover:bg-slate-50 cursor-pointer flex items-center gap-3 transition-colors'
                                        >
                                            <img src={p.thumbnail} alt={p.name} className='w-10 h-10 object-cover rounded-lg' />
                                            <div className='flex-1 overflow-hidden'>
                                                <p className='text-sm font-bold truncate'>{p.name}</p>
                                                <p className='text-[10px] text-gray-400 font-bold uppercase'>{p.category}</p>
                                            </div>
                                            <span className='text-sm font-black text-[#E6CC00]'>₹{p.sellingPrice}</span>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className='p-4 text-center text-sm text-gray-400 font-medium'>No products found matching "{keyword}"</div>
                            )}
                        </div>
                    )}
                </div>

                {/* Icons & User Menu */}
                <div className="flex items-center space-x-2 md:space-x-6">
                    <Link to="/cart" className="relative p-2 hover:bg-slate-50 rounded-full transition-all group">
                        <ShoppingCart className="text-gray-700 group-hover:text-[#E6CC00] transition-colors" size={24} />
                        {cartItems.length > 0 && (
                            <Badge className="absolute -top-1 -right-1 bg-[#E6CC00] text-black border-2 border-white text-[10px] w-5 h-5 flex items-center justify-center p-0 font-bold">
                                {cartItems.reduce((acc, item) => acc + item.qty, 0)}
                            </Badge>
                        )}
                    </Link>

                    {userInfo ? (
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="ghost" className="flex items-center space-x-2 p-1 hover:bg-slate-50 rounded-lg">
                                    <div className="w-8 h-8 rounded-full bg-[#E6CC00]/10 flex items-center justify-center text-[#E6CC00]">
                                        <User size={20} />
                                    </div>
                                    <span className="hidden sm:inline-block font-medium text-sm">{userInfo.name}</span>
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-56 mt-2 rounded-2xl border-none shadow-2xl p-2">
                                <DropdownMenuLabel className="font-black text-xs uppercase tracking-widest text-gray-400 px-3 py-2">Account</DropdownMenuLabel>
                                <DropdownMenuItem onClick={() => navigate('/profile')} className="cursor-pointer rounded-xl hover:bg-slate-50 font-bold py-3">
                                    <Settings className="mr-3 h-4 w-4 text-[#E6CC00]" /> Edit Profile
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => navigate('/myorders')} className="cursor-pointer rounded-xl hover:bg-slate-50 font-bold py-3">
                                    <Package className="mr-3 h-4 w-4 text-[#E6CC00]" /> My Orders
                                </DropdownMenuItem>

                                {/* Admin Links */}
                                {userInfo.role === 'admin' && (
                                    <>
                                        <DropdownMenuSeparator className='bg-slate-100' />
                                        <DropdownMenuLabel className="font-black text-xs uppercase tracking-widest text-gray-400 px-3 py-2">Admin Panel</DropdownMenuLabel>
                                        <DropdownMenuItem onClick={() => navigate('/admin/dashboard')} className="cursor-pointer rounded-xl hover:bg-slate-50 font-bold py-3">
                                            <LayoutDashboard className="mr-3 h-4 w-4 text-[#E6CC00]" /> Dashboard
                                        </DropdownMenuItem>
                                        <DropdownMenuItem onClick={() => navigate('/admin/productlist')} className="cursor-pointer rounded-xl hover:bg-slate-50 font-bold py-3">
                                            <Package className="mr-3 h-4 w-4 text-[#E6CC00]" /> All Products
                                        </DropdownMenuItem>
                                        <DropdownMenuItem onClick={() => navigate('/admin/userlist')} className="cursor-pointer rounded-xl hover:bg-slate-50 font-bold py-3">
                                            <User className="mr-3 h-4 w-4 text-[#E6CC00]" /> Manage Users
                                        </DropdownMenuItem>
                                        <DropdownMenuItem onClick={() => navigate('/admin/purchaselist')} className="cursor-pointer rounded-xl hover:bg-slate-50 font-bold py-3">
                                            <Truck className="mr-3 h-4 w-4 text-[#E6CC00]" /> Inward Stock
                                        </DropdownMenuItem>
                                    </>
                                )}

                                {/* Delivery Links */}
                                {userInfo.role === 'delivery' && (
                                    <>
                                        <DropdownMenuSeparator />
                                        <DropdownMenuItem onClick={() => navigate('/delivery/dashboard')} className="cursor-pointer font-medium text-[#E6CC00]">
                                            <Truck className="mr-2 h-4 w-4" /> Delivery Dashboard
                                        </DropdownMenuItem>
                                    </>
                                )}

                                <DropdownMenuSeparator />
                                <DropdownMenuItem onClick={logoutHandler} className="cursor-pointer text-red-600 focus:text-red-600">
                                    <LogOut className="mr-2 h-4 w-4" /> Log Out
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    ) : (
                        <Link to="/login">
                            <Button className="bg-[#E6CC00] hover:bg-[#d4bd00] text-black font-semibold h-10 px-6 rounded-lg shadow-sm">
                                Login
                            </Button>
                        </Link>
                    )}
                </div>
            </div>
        </header>
    );
};

export default Header;
