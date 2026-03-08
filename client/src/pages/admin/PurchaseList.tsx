import { useState } from 'react';
import { useGetProductsQuery } from '../../redux/api/productApiSlice';
import { useCreatePurchaseMutation, useGetPurchasesQuery } from '../../redux/api/purchaseApiSlice'; // Need to create purchaseApiSlice
import { toast } from 'react-hot-toast';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Loader2, PlusCircle, History, Package } from 'lucide-react';

const PurchaseList = () => {
    const [showAdd, setShowAdd] = useState(false);
    const [productId, setProductId] = useState('');
    const [quantity, setQuantity] = useState(0);
    const [price, setPrice] = useState(0);
    const [supplier, setSupplier] = useState('');
    const [invoice, setInvoice] = useState('');

    const { data: productsData } = useGetProductsQuery({});
    const { data: purchasesResponse, isLoading, refetch } = useGetPurchasesQuery({});
    const [createPurchase, { isLoading: loadingCreate }] = useCreatePurchaseMutation();

    const purchases = purchasesResponse?.data;

    const submitHandler = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await createPurchase({
                product: productId,
                quantity,
                purchasePrice: price,
                supplier,
                invoiceNumber: invoice,
                invoiceFile: 'https://placeholder.com/invoice.pdf' // Simulated upload
            }).unwrap();
            toast.success('Stock updated successfully');
            setShowAdd(false);
            refetch();
        } catch (err: any) {
            toast.error(err?.data?.error || err.error);
        }
    };

    return (
        <div className='p-6 space-y-8'>
            <div className='flex justify-between items-center'>
                <h1 className='text-3xl font-bold'>Purchase Management</h1>
                <Button
                    onClick={() => setShowAdd(!showAdd)}
                    className={showAdd ? 'bg-red-500 hover:bg-red-600' : 'bg-[#E6CC00] hover:bg-[#d4bd00] text-black'}
                >
                    {showAdd ? 'Cancel' : <><PlusCircle className='mr-2 h-4 w-4' /> New Inward Entry</>}
                </Button>
            </div>

            {showAdd && (
                <Card className='shadow-lg border-t-4 border-t-[#E6CC00] animate-in fade-in slide-in-from-top-4'>
                    <CardHeader>
                        <CardTitle className="text-xl flex items-center space-x-2">
                            <Package className='text-[#E6CC00]' />
                            <span>Record New Purchase</span>
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={submitHandler} className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'>
                            <div className='space-y-2'>
                                <Label>Select Product</Label>
                                <select
                                    value={productId}
                                    onChange={(e) => setProductId(e.target.value)}
                                    required
                                    className="w-full flex h-10 rounded-md border border-input px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-[#E6CC00]"
                                >
                                    <option value="">Choose Product</option>
                                    {productsData?.data?.map((p: any) => (
                                        <option key={p._id} value={p._id}>{p.name}</option>
                                    ))}
                                </select>
                            </div>
                            <div className='space-y-2'>
                                <Label>Quantity</Label>
                                <Input type='number' value={quantity} onChange={(e) => setQuantity(Number(e.target.value))} required />
                            </div>
                            <div className='space-y-2'>
                                <Label>Purchase Price (per unit)</Label>
                                <Input type='number' value={price} onChange={(e) => setPrice(Number(e.target.value))} required />
                            </div>
                            <div className='space-y-2'>
                                <Label>Supplier Name</Label>
                                <Input value={supplier} onChange={(e) => setSupplier(e.target.value)} required />
                            </div>
                            <div className='space-y-2'>
                                <Label>Invoice Number</Label>
                                <Input value={invoice} onChange={(e) => setInvoice(e.target.value)} required />
                            </div>
                            <div className='flex items-end'>
                                <Button type='submit' className='w-full bg-black text-white hover:bg-gray-800 font-bold h-10' disabled={loadingCreate}>
                                    {loadingCreate && <Loader2 className='mr-2 animate-spin' />} Update Stock
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            )}

            <div className='bg-white rounded-xl shadow-sm border overflow-hidden'>
                <div className='p-4 bg-slate-50 border-b flex items-center space-x-2'>
                    <History className='text-gray-400' size={18} />
                    <h2 className='font-bold'>Purchase History</h2>
                </div>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>DATE</TableHead>
                            <TableHead>PRODUCT</TableHead>
                            <TableHead>QTY</TableHead>
                            <TableHead>SUPPLIER</TableHead>
                            <TableHead>INV #</TableHead>
                            <TableHead className='text-right'>COST</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {isLoading ? (
                            <TableRow><TableCell colSpan={6} className='text-center py-10'><Loader2 className='animate-spin mx-auto' /></TableCell></TableRow>
                        ) : (
                            purchases?.map((p: any) => (
                                <TableRow key={p._id}>
                                    <TableCell className='text-sm text-gray-500'>{new Date(p.purchaseDate).toLocaleDateString()}</TableCell>
                                    <TableCell className='font-medium'>{p.product?.name}</TableCell>
                                    <TableCell className='font-bold text-[#E6CC00]'>+{p.quantity}</TableCell>
                                    <TableCell>{p.supplier}</TableCell>
                                    <TableCell className='font-mono text-xs'>{p.invoiceNumber}</TableCell>
                                    <TableCell className='text-right'>₹{p.purchasePrice * p.quantity}</TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>
        </div>
    );
};

export default PurchaseList;
