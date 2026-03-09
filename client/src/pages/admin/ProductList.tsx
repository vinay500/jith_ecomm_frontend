import { useGetProductsQuery, useDeleteProductMutation, useCreateProductMutation } from '../../redux/api/productApiSlice';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Loader2, Plus, Edit, Trash2, Tag } from 'lucide-react';
import { Badge } from "@/components/ui/badge";

const ProductList = () => {
    const { data: productsData, isLoading, error, refetch } = useGetProductsQuery({});
    const [deleteProduct, { isLoading: loadingDelete }] = useDeleteProductMutation();
    const [createProduct, { isLoading: loadingCreate }] = useCreateProductMutation();

    const products = productsData?.data;
    const navigate = useNavigate();

    const deleteHandler = async (id: string) => {
        if (window.confirm('Are you sure you want to delete this product?')) {
            try {
                await deleteProduct(id).unwrap();
                toast.success('Product deleted');
                refetch();
            } catch (err: any) {
                toast.error(err?.data?.error || err.error);
            }
        }
    };

    const createProductHandler = async () => {
        if (window.confirm('Are you sure you want to create a sample product?')) {
            try {
                await createProduct({
                    name: 'Sample Name',
                    thumbnail: 'https://images.unsplash.com/photo-1590658268037-6bf12f032f55?w=400&q=80',
                    images: ['https://images.unsplash.com/photo-1590658268037-6bf12f032f55?w=800&q=80'],
                    category: 'earphones',
                    description: 'Sample description',
                    mrp: 1000,
                    sellingPrice: 500,
                    stock: 0,
                }).unwrap();
                toast.success('Product drafted');
                refetch();
            } catch (err: any) {
                toast.error(err?.data?.error || err.error);
            }
        }
    };

    if (isLoading) return <div className="flex justify-center py-20"><Loader2 className="animate-spin text-[#E6CC00]" size={48} /></div>;

    return (
        <div className='p-6 space-y-6'>
            <div className='flex justify-between items-center'>
                <h1 className='text-3xl font-bold'>Manage Products</h1>
                <Button onClick={createProductHandler} className='bg-[#E6CC00] hover:bg-[#d4bd00] text-black font-semibold'>
                    <Plus className='mr-2 h-4 w-4' /> Create Product
                </Button>
            </div>

            <div className='bg-white rounded-xl shadow-sm border overflow-hidden'>
                <Table>
                    <TableHeader className='bg-slate-50'>
                        <TableRow>
                            <TableHead className='font-bold'>ID</TableHead>
                            <TableHead className='font-bold'>NAME</TableHead>
                            <TableHead className='font-bold'>CATEGORY</TableHead>
                            <TableHead className='font-bold'>STOCK</TableHead>
                            <TableHead className='font-bold text-right'>PRICE</TableHead>
                            <TableHead className='font-bold text-center'>ACTIONS</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {products?.map((product: any) => (
                            <TableRow key={product._id} className='hover:bg-slate-50/50'>
                                <TableCell className='font-mono text-xs text-gray-400'>{product._id.substring(0, 10)}...</TableCell>
                                <TableCell className='font-medium'>{product.name}</TableCell>
                                <TableCell>
                                    <Badge variant="outline" className='capitalize'>
                                        <Tag size={12} className='mr-1' /> {product.category}
                                    </Badge>
                                </TableCell>
                                <TableCell>
                                    <span className={`font-bold ${product.stock < 10 ? 'text-red-500' : 'text-green-600'}`}>
                                        {product.stock}
                                    </span>
                                </TableCell>
                                <TableCell className='text-right font-bold'>₹{product.sellingPrice}</TableCell>
                                <TableCell>
                                    <div className='flex justify-center space-x-2'>
                                        <Button variant='ghost' size='icon' onClick={() => navigate(`/admin/product/${product._id}/edit`)}>
                                            <Edit className='h-4 w-4 text-blue-600' />
                                        </Button>
                                        <Button variant='ghost' size='icon' onClick={() => deleteHandler(product._id)} disabled={loadingDelete}>
                                            <Trash2 className='h-4 w-4 text-red-600' />
                                        </Button>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>
        </div>
    );
};

export default ProductList;
