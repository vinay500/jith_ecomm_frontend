import { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useGetProductDetailsQuery, useUpdateProductMutation, useUploadImageMutation } from '../../redux/api/productApiSlice';
import { toast } from 'react-hot-toast';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Loader2, ArrowLeft, Save, Upload } from 'lucide-react';

const ProductEdit = () => {
    const { id: productId } = useParams();
    const navigate = useNavigate();

    const [name, setName] = useState('');
    const [sellingPrice, setSellingPrice] = useState(0);
    const [mrp, setMrp] = useState(0);
    const [thumbnail, setThumbnail] = useState('');
    const [category, setCategory] = useState('');
    const [description, setDescription] = useState('');

    const { data: productResponse, isLoading, error } = useGetProductDetailsQuery(productId);
    const [updateProduct, { isLoading: loadingUpdate }] = useUpdateProductMutation();
    const [uploadImage, { isLoading: loadingUpload }] = useUploadImageMutation();

    const uploadFileHandler = async (e: any) => {
        const formData = new FormData();
        formData.append('image', e.target.files[0]);
        try {
            const res = await uploadImage(formData).unwrap();
            setThumbnail(res.image);
            toast.success('Image uploaded');
        } catch (err: any) {
            toast.error(err?.data?.error || err.error);
        }
    };

    useEffect(() => {
        if (productResponse?.data) {
            const product = productResponse.data;
            setName(product.name);
            setSellingPrice(product.sellingPrice);
            setMrp(product.mrp);
            setThumbnail(product.thumbnail);
            setCategory(product.category);
            setDescription(product.description);
        }
    }, [productResponse]);

    const submitHandler = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await updateProduct({
                id: productId,
                name,
                sellingPrice,
                mrp,
                thumbnail,
                category,
                description,
            }).unwrap();
            toast.success('Product updated');
            navigate('/admin/productlist');
        } catch (err: any) {
            toast.error(err?.data?.error || err.error);
        }
    };

    if (isLoading) return <div className="flex justify-center py-20"><Loader2 className="animate-spin text-[#E6CC00]" size={48} /></div>;

    return (
        <div className='p-6 max-w-4xl mx-auto'>
            <Link to='/admin/productlist' className='flex items-center text-sm text-gray-500 hover:text-[#E6CC00] mb-6 transition-colors'>
                <ArrowLeft size={16} className='mr-1' /> Back to Products
            </Link>

            <Card className="shadow-lg border-t-4 border-t-[#E6CC00]">
                <CardHeader>
                    <CardTitle className="text-2xl font-bold">Edit Product</CardTitle>
                </CardHeader>
                <form onSubmit={submitHandler}>
                    <CardContent className='space-y-6'>
                        <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
                            <div className='space-y-2'>
                                <Label htmlFor='name'>Product Name</Label>
                                <Input id='name' value={name} onChange={(e) => setName(e.target.value)} required className="focus-visible:ring-[#E6CC00]" />
                            </div>
                            <div className='space-y-2'>
                                <Label htmlFor='category'>Category</Label>
                                <select
                                    id='category'
                                    value={category}
                                    onChange={(e) => setCategory(e.target.value)}
                                    required
                                    className="w-full flex h-10 rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6CC00] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    <option value="">Select Category</option>
                                    <option value="earphones">Earphones</option>
                                    <option value="massagers">Massagers</option>
                                </select>
                            </div>
                        </div>

                        <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
                            <div className='space-y-2'>
                                <Label htmlFor='mrp'>MRP (Original Price)</Label>
                                <Input type='number' id='mrp' value={mrp} onChange={(e) => setMrp(Number(e.target.value))} required className="focus-visible:ring-[#E6CC00]" />
                            </div>
                            <div className='space-y-2'>
                                <Label htmlFor='sellingPrice'>Selling Price</Label>
                                <Input type='number' id='sellingPrice' value={sellingPrice} onChange={(e) => setSellingPrice(Number(e.target.value))} required className="focus-visible:ring-[#E6CC00]" />
                            </div>
                        </div>

                        <div className='space-y-2'>
                            <Label htmlFor='thumbnail'>Product Thumbnail</Label>
                            <div className='flex gap-2'>
                                <Input id='thumbnail' value={thumbnail} onChange={(e) => setThumbnail(e.target.value)} placeholder="URL or upload file" required className="focus-visible:ring-[#E6CC00]" />
                                <div className='relative'>
                                    <Input type='file' className='absolute inset-0 opacity-0 cursor-pointer' onChange={uploadFileHandler} />
                                    <Button type='button' variant='outline' className='flex gap-2' disabled={loadingUpload}>
                                        {loadingUpload ? <Loader2 className='animate-spin' size={16} /> : <Upload size={16} />}
                                        {loadingUpload ? 'Uploading...' : 'Upload'}
                                    </Button>
                                </div>
                            </div>
                        </div>

                        <div className='space-y-2'>
                            <Label htmlFor='description'>Description</Label>
                            <Textarea id='description' value={description} onChange={(e) => setDescription(e.target.value)} rows={5} className="focus-visible:ring-[#E6CC00]" />
                        </div>
                    </CardContent>
                    <CardFooter>
                        <Button
                            type='submit'
                            className='w-full bg-[#E6CC00] hover:bg-[#d4bd00] text-black font-bold py-6 text-lg'
                            disabled={loadingUpdate}
                        >
                            {loadingUpdate && <Loader2 className="mr-2 h-5 w-5 animate-spin" />}
                            <Save className='mr-2 h-5 w-5' /> Save Changes
                        </Button>
                    </CardFooter>
                </form>
            </Card>
        </div>
    );
};

export default ProductEdit;
