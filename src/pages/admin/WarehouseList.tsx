import { useState, useEffect } from 'react';
import { Warehouse, Loader2, Plus, Edit2, Trash2, MapPin, Phone } from 'lucide-react';
import { toast } from 'sonner';
import api from '../../services/api';

interface WarehouseRecord {
    id: number;
    name: string;
    location: string;
    phone: string;
    address_line1: string;
    city: string;
    state: string;
    pincode: string;
    country: string;
}

const WarehouseList = () => {
    const [warehouses, setWarehouses] = useState<WarehouseRecord[]>([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingWarehouse, setEditingWarehouse] = useState<WarehouseRecord | null>(null);
    const [formData, setFormData] = useState({
        name: '',
        location: '',
        phone: '',
        address_line1: '',
        city: '',
        state: '',
        pincode: '',
        country: 'India'
    });

    const fetchWarehouses = async () => {
        setLoading(true);
        try {
            const res = await api.get('/warehouses');
            if (res.data.success) {
                setWarehouses(res.data.data);
            }
        } catch (err) {
            console.error('Failed to load warehouses', err);
            toast.error('Failed to load warehouses');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchWarehouses(); }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            if (editingWarehouse) {
                await api.put(`/warehouses/${editingWarehouse.id}`, formData);
                toast.success('Warehouse updated successfully');
            } else {
                await api.post('/warehouses', formData);
                toast.success('Warehouse created successfully');
            }
            setIsModalOpen(false);
            setEditingWarehouse(null);
            setFormData({ name: '', location: '', phone: '', address_line1: '', city: '', state: '', pincode: '', country: 'India' });
            fetchWarehouses();
        } catch (err) {
            toast.error('Operation failed');
        }
    };

    const handleEdit = (w: WarehouseRecord) => {
        setEditingWarehouse(w);
        setFormData({
            name: w.name,
            location: w.location,
            phone: w.phone || '',
            address_line1: w.address_line1 || '',
            city: w.city || '',
            state: w.state || '',
            pincode: w.pincode || '',
            country: w.country || 'India'
        });
        setIsModalOpen(true);
    };

    const handleDelete = async (id: number) => {
        if (!window.confirm('Are you sure you want to delete this warehouse?')) return;
        try {
            await api.delete(`/warehouses/${id}`);
            toast.success('Warehouse deleted');
            fetchWarehouses();
        } catch (err) {
            toast.error('Delete failed');
        }
    };

    return (
        <div className="p-4 md:p-6 lg:p-8 max-w-[1200px]">
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-xl bg-brand/10 flex items-center justify-center">
                        <Warehouse className="h-5 w-5 text-brand" />
                    </div>
                    <div>
                        <h1 className="font-display text-xl md:text-2xl font-bold">Warehouses</h1>
                        <p className="text-xs text-muted-foreground">{warehouses.length} locations registered</p>
                    </div>
                </div>
                <button
                    onClick={() => { setEditingWarehouse(null); setFormData({ name: '', location: '', phone: '', address_line1: '', city: '', state: '', pincode: '', country: 'India' }); setIsModalOpen(true); }}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-brand text-primary-foreground text-sm font-semibold hover:bg-brand-dark transition-all shadow-brand/20 shadow-lg"
                >
                    <Plus className="h-4 w-4" /> Add Warehouse
                </button>
            </div>

            {loading ? (
                <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-brand" /></div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {warehouses.map(w => (
                        <div key={w.id} className="bg-card rounded-xl border border-border shadow-card p-5 hover:shadow-card-hover transition-all group">
                            <div className="flex justify-between items-start mb-4">
                                <div>
                                    <h3 className="font-bold text-lg">{w.name}</h3>
                                    <p className="text-xs text-brand font-medium uppercase tracking-wider">{w.location}</p>
                                </div>
                                <div className="flex gap-2">
                                    <button onClick={() => handleEdit(w)} className="p-2 rounded-lg bg-muted text-muted-foreground hover:bg-brand/10 hover:text-brand transition-colors">
                                        <Edit2 className="h-4 w-4" />
                                    </button>
                                    <button onClick={() => handleDelete(w.id)} className="p-2 rounded-lg bg-muted text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors">
                                        <Trash2 className="h-4 w-4" />
                                    </button>
                                </div>
                            </div>

                            <div className="space-y-2 text-sm text-muted-foreground">
                                <div className="flex items-start gap-2">
                                    <MapPin className="h-4 w-4 mt-0.5 shrink-0" />
                                    <p>{w.address_line1}, {w.city}, {w.state} - {w.pincode}</p>
                                </div>
                                {w.phone && (
                                    <div className="flex items-center gap-2">
                                        <Phone className="h-4 w-4 shrink-0" />
                                        <p>{w.phone}</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                    {warehouses.length === 0 && (
                        <div className="col-span-full py-20 text-center border-2 border-dashed border-border rounded-2xl">
                            <Warehouse className="h-10 w-10 mx-auto text-muted-foreground/20 mb-3" />
                            <p className="text-muted-foreground">No warehouses configured yet.</p>
                        </div>
                    )}
                </div>
            )}

            {/* Simple Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                    <div className="bg-card w-full max-w-md rounded-2xl border border-border shadow-2xl p-6 overflow-hidden animate-in fade-in zoom-in duration-200">
                        <h2 className="text-xl font-bold mb-4">{editingWarehouse ? 'Edit Warehouse' : 'Add New Warehouse'}</h2>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="col-span-2">
                                    <label className="block text-xs font-bold mb-1 uppercase text-muted-foreground">Facility Name (Delhivery ID)</label>
                                    <input required value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })}
                                        className="w-full px-3 py-2 rounded-lg border border-border bg-background focus:outline-none focus:border-brand"
                                        placeholder="e.g. Main Hub" />
                                </div>
                                <div className="col-span-2">
                                    <label className="block text-xs font-bold mb-1 uppercase text-muted-foreground">Display Location</label>
                                    <input required value={formData.location} onChange={e => setFormData({ ...formData, location: e.target.value })}
                                        className="w-full px-3 py-2 rounded-lg border border-border bg-background focus:outline-none focus:border-brand"
                                        placeholder="e.g. Hyderabad" />
                                </div>
                                <div className="col-span-2">
                                    <label className="block text-xs font-bold mb-1 uppercase text-muted-foreground">Address Line 1</label>
                                    <input required value={formData.address_line1} onChange={e => setFormData({ ...formData, address_line1: e.target.value })}
                                        className="w-full px-3 py-2 rounded-lg border border-border bg-background focus:outline-none focus:border-brand" />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold mb-1 uppercase text-muted-foreground">City</label>
                                    <input required value={formData.city} onChange={e => setFormData({ ...formData, city: e.target.value })}
                                        className="w-full px-3 py-2 rounded-lg border border-border bg-background focus:outline-none focus:border-brand" />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold mb-1 uppercase text-muted-foreground">State</label>
                                    <input required value={formData.state} onChange={e => setFormData({ ...formData, state: e.target.value })}
                                        className="w-full px-3 py-2 rounded-lg border border-border bg-background focus:outline-none focus:border-brand" />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold mb-1 uppercase text-muted-foreground">Pincode</label>
                                    <input required value={formData.pincode} onChange={e => setFormData({ ...formData, pincode: e.target.value })}
                                        className="w-full px-3 py-2 rounded-lg border border-border bg-background focus:outline-none focus:border-brand" />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold mb-1 uppercase text-muted-foreground">Phone</label>
                                    <input value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })}
                                        className="w-full px-3 py-2 rounded-lg border border-border bg-background focus:outline-none focus:border-brand" />
                                </div>
                            </div>
                            <div className="flex gap-3 pt-2">
                                <button type="button" onClick={() => setIsModalOpen(false)}
                                    className="flex-1 px-4 py-2 rounded-xl border border-border text-sm font-semibold hover:bg-muted transition-colors">
                                    Cancel
                                </button>
                                <button type="submit"
                                    className="flex-1 px-4 py-2 rounded-xl bg-brand text-primary-foreground text-sm font-semibold hover:bg-brand-dark transition-colors shadow-lg shadow-brand/20">
                                    {editingWarehouse ? 'Save Changes' : 'Add Warehouse'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default WarehouseList;
